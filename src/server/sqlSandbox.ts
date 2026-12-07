import { getDatasetById, SqlDatasetDefinition } from '../domain/sqlDatasets';
import { compareSqlResults } from '../domain/sqlComparison';
import { SqlDb, SqlStatement, openNodeSqlite } from './sqlDb';

/** Fabrique d'une base SQLite vide en mémoire (node:sqlite en local, sql.js en mode cloud). */
export type InMemorySqlDbFactory = () => SqlDb;

const defaultInMemoryFactory: InMemorySqlDbFactory = () => openNodeSqlite(':memory:');

export interface SqlSandboxParams {
  datasetId: 'ecommerce' | 'streaming_events' | 'hr_payroll' | 'banking_fraud' | 'none';
  userQuery: string;
  expectedQuery?: string;
  orderDependent?: boolean;
  maxRows?: number;
}

export interface QueryPlanNode {
  id: number;
  parent: number;
  notused: number;
  detail: string;
}

export interface SqlSandboxResult {
  success: boolean;
  error?: string;
  columns: string[];
  rows: Array<Record<string, unknown>>;
  totalRowCount: number;
  truncated: boolean;
  executionTimeMs: number;
  queryPlan?: QueryPlanNode[];
  comparison?: {
    passed: boolean;
    diffSummary: string;
  };
}

function sanitizeSql(sql: string): string {
  const trimmed = sql.trim();
  // Suppression des points-virgules finaux superflus
  return trimmed.replace(/;+\s*$/, '');
}

/**
 * Retire les commentaires SQL (bloc et fin de ligne) en préservant les chaînes littérales,
 * afin qu'un commentaire inséré entre deux mots-clés ne contourne pas le filtre (D-30).
 */
export function stripSqlComments(sql: string): string {
  let out = '';
  let i = 0;
  let quote: string | null = null;
  while (i < sql.length) {
    const c = sql[i];
    const next = sql[i + 1];
    if (quote) {
      if (c === quote) {
        if (next === quote) {
          i += 2;
          continue;
        }
        out += c;
        quote = null;
      } else if (quote !== "'") {
        out += c;
      }
      i++;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      quote = c;
      out += c;
      i++;
      continue;
    }
    if (c === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') i++;
      out += ' ';
      continue;
    }
    if (c === '/' && next === '*') {
      const end = sql.indexOf('*/', i + 2);
      i = end < 0 ? sql.length : end + 2;
      out += ' ';
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/**
 * Instructions interdites dans le bac à sable (D-29, D-30) : elles permettraient d'ouvrir un autre
 * fichier de base (dont la vraie base de l'appli), d'écrire via VACUUM ou de charger du code natif.
 */
const FORBIDDEN_SQL = /\b(ATTACH|DETACH|VACUUM|LOAD_EXTENSION)\b/i;

export function isForbiddenSandboxSql(sql: string): boolean {
  return FORBIDDEN_SQL.test(stripSqlComments(sql));
}

export const MAX_SANDBOX_SCAN_ROWS = 100_000;
const ROW_LIMIT_MESSAGE = 'Requête interrompue : plus de 100 000 lignes (récursion sans fin ?)';

class SandboxRowLimitError extends Error {
  constructor() {
    super(ROW_LIMIT_MESSAGE);
    this.name = 'SandboxRowLimitError';
  }
}

function collectRowsBounded(stmt: SqlStatement): Array<Record<string, unknown>> {
  if (typeof stmt.iterate === 'function') {
    const rows: Array<Record<string, unknown>> = [];
    for (const row of stmt.iterate()) {
      rows.push(row as Record<string, unknown>);
      if (rows.length > MAX_SANDBOX_SCAN_ROWS) {
        throw new SandboxRowLimitError();
      }
    }
    return rows;
  }
  return stmt.all() as unknown as Array<Record<string, unknown>>;
}

function initInMemoryDb(openDb: InMemorySqlDbFactory, dataset?: SqlDatasetDefinition): SqlDb {
  const db = openDb();
  if (dataset) {
    db.exec(dataset.schemaSql);
    db.exec(dataset.seedSql);
  }
  return db;
}

export function executeSqlSandbox(
  params: SqlSandboxParams,
  openDb: InMemorySqlDbFactory = defaultInMemoryFactory
): SqlSandboxResult {
  const startTime = performance.now();
  const maxRows = params.maxRows ?? 200;
  const cleanUserQuery = sanitizeSql(params.userQuery);

  if (isForbiddenSandboxSql(cleanUserQuery) || (params.expectedQuery && isForbiddenSandboxSql(params.expectedQuery))) {
    return {
      success: false,
      error: 'Instruction interdite dans le bac à sable SQL (ATTACH, DETACH, VACUUM, load_extension).',
      columns: [],
      rows: [],
      totalRowCount: 0,
      truncated: false,
      executionTimeMs: 0,
    };
  }

  if (!cleanUserQuery) {
    return {
      success: false,
      error: 'La requete SQL fournie est vide.',
      columns: [],
      rows: [],
      totalRowCount: 0,
      truncated: false,
      executionTimeMs: 0,
    };
  }

  const dataset = params.datasetId !== 'none' ? getDatasetById(params.datasetId) : undefined;
  if (params.datasetId !== 'none' && !dataset) {
    return {
      success: false,
      error: `Jeu de donnees introuvable : ${params.datasetId}`,
      columns: [],
      rows: [],
      totalRowCount: 0,
      truncated: false,
      executionTimeMs: 0,
    };
  }

  let userDb: SqlDb | null = null;
  try {
    userDb = initInMemoryDb(openDb, dataset);

    // Extraction du plan d'execution (EXPLAIN QUERY PLAN) si requete de selection
    let queryPlan: QueryPlanNode[] | undefined;
    const isSelectLike = /^\s*(WITH|SELECT|VALUES)\b/i.test(cleanUserQuery);

    if (isSelectLike) {
      try {
        const planStmt = userDb.prepare(`EXPLAIN QUERY PLAN ${cleanUserQuery}`);
        queryPlan = planStmt.all() as unknown as QueryPlanNode[];
      } catch {
        // En cas d'erreur de syntaxe, l'execution ci-dessous remontera le message precis
      }
    }

    // Execution de la requete utilisateur
    const stmt = userDb.prepare(cleanUserQuery);
    const allRows = collectRowsBounded(stmt);
    const endTime = performance.now();
    const executionTimeMs = Math.round((endTime - startTime) * 100) / 100;

    const totalRowCount = allRows.length;
    const truncated = totalRowCount > maxRows;
    const rows = truncated ? allRows.slice(0, maxRows) : allRows;

    // Extraction des colonnes
    let columns: string[] = [];
    if (allRows.length > 0) {
      columns = Object.keys(allRows[0]);
    } else {
      // Requete valide mais 0 resultat, on extrait les colonnes du premier objet si possible
      columns = [];
    }

    // Comparaison avec la requete attendue si fournie
    let comparison: { passed: boolean; diffSummary: string } | undefined;
    if (params.expectedQuery && params.expectedQuery.trim()) {
      let expectedDb: SqlDb | null = null;
      try {
        expectedDb = initInMemoryDb(openDb, dataset);
        const cleanExpected = sanitizeSql(params.expectedQuery);
        const expStmt = expectedDb.prepare(cleanExpected);
        const expRows = expStmt.all() as unknown as Array<Record<string, unknown>>;
        const expCols = expRows.length > 0 ? Object.keys(expRows[0]) : [];

        comparison = compareSqlResults(
          columns,
          allRows,
          expCols,
          expRows,
          params.orderDependent ?? false
        );
      } catch (expErr) {
        comparison = {
          passed: false,
          diffSummary: `Erreur d'execution de la requete de reference : ${expErr instanceof Error ? expErr.message : String(expErr)}`,
        };
      } finally {
        if (expectedDb) {
          expectedDb.close?.();
        }
      }
    }

    return {
      success: true,
      columns,
      rows,
      totalRowCount,
      truncated,
      executionTimeMs,
      queryPlan,
      comparison,
    };
  } catch (err) {
    const endTime = performance.now();
    const executionTimeMs = Math.round((endTime - startTime) * 100) / 100;
    const msg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      error: err instanceof SandboxRowLimitError ? msg : `Erreur SQL : ${msg}`,
      columns: [],
      rows: [],
      totalRowCount: 0,
      truncated: false,
      executionTimeMs,
    };
  } finally {
    if (userDb) {
      userDb.close?.();
    }
  }
}

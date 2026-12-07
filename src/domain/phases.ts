import { CertCode } from './types';

/**
 * Découpage du parcours en phases (D-27 : remise à zéro le lundi 7 décembre 2026, 26 semaines jusqu'au 6 juin 2027).
 * Examens : CLF-C02 le vendredi 22/01/2027 (S7), dbt le vendredi 26/02/2027 (S12), Docker DCA ensuite
 * (date dans data/planning_hebdo.json). La certification DEA-C01 est mise de côté : ses contenus restent
 * dans l'application mais elle n'a plus de phase ni de date d'examen.
 * Chaque nouvelle préparation démarre le week-end qui suit l'examen précédent, d'où les semaines partagées S7 et S12.
 */
export interface CertPhase {
  code: CertCode;
  fromWeek: number;
  toWeek: number;
  examWeek: number;
  /** Libellé court affiché dans l'interface, par exemple « S1 à S7 ». */
  label: string;
}

/** Certifications planifiées (la DEA-C01 est mise de côté). */
export type ActiveCertCode = 'CLF-C02' | 'DBT' | 'DCA';
export const ACTIVE_CERTS: ActiveCertCode[] = ['CLF-C02', 'DBT', 'DCA'];
export const PARKED_CERTS: CertCode[] = ['DEA-C01'];

export function isParkedCert(code: CertCode | string | undefined | null): boolean {
  return code === 'DEA-C01';
}

export const CERT_PHASES: Record<ActiveCertCode, CertPhase> = {
  'CLF-C02': { code: 'CLF-C02', fromWeek: 1, toWeek: 7, examWeek: 7, label: 'S1 à S7' },
  DBT: { code: 'DBT', fromWeek: 7, toWeek: 12, examWeek: 12, label: 'S7 à S12' },
  DCA: { code: 'DCA', fromWeek: 13, toWeek: 19, examWeek: 19, label: 'S13 à S19' },
};

/** Nombre de semaines du parcours (S1 = 7 décembre 2026, S26 = 31 mai au 6 juin 2027). */
export const TOTAL_WEEKS = 26;
/** Dernière semaine du contrat Devoteam (fin le vendredi 2 avril 2027) : Udemy gratuit jusque-là. */
export const CONTRACT_END_WEEK = 17;
export const CONTRACT_END_ISO = '2027-04-02';
/** Semaines école Liora (4 au 15 janvier, 1er au 12 février 2027). */
export const SCHOOL_WEEKS = [5, 6, 9, 10];

/** Phase « formations » : Udemy (LLM, Docker, n8n, cahier des charges, Data Science) après l'examen dbt. */
export const FORMATIONS_PHASE = { fromWeek: 12, toWeek: TOTAL_WEEKS, label: 'S12 à S26' };

/** Semaines de réserve en fin de parcours (rattrapage). */
export const RESERVE_PHASE = { fromWeek: 23, toWeek: TOTAL_WEEKS, label: 'S23 à S26' };

/** Dates d'examen par défaut (réglages), alignées sur le planning. DEA-C01 : mise de côté, sans date. */
export const DEFAULT_EXAM_DATES: Record<CertCode, string> = {
  'CLF-C02': '2027-01-22',
  DBT: '2027-02-26',
  DCA: '2027-04-16',
  'DEA-C01': '',
};

/** Certification dont la préparation occupe la semaine (la semaine d'examen reste à l'examen en cours). */
export function certForWeek(week: number): ActiveCertCode | null {
  if (week <= CERT_PHASES['CLF-C02'].examWeek) return 'CLF-C02';
  if (week <= CERT_PHASES.DBT.examWeek) return 'DBT';
  if (week <= CERT_PHASES.DCA.examWeek) return 'DCA';
  return null;
}

/** Ajoute des jours à une date ISO (AAAA-MM-JJ) sans dépendre du fuseau horaire. */
export function addDaysIso(dateIso: string, days: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days)).toISOString().slice(0, 10);
}

/** Date au format « 22 janvier 2027 ». */
export function formatLongFrDate(dateIso: string): string {
  const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const [y, m, d] = dateIso.split('-').map(Number);
  return `${d} ${months[(m || 1) - 1]} ${y}`;
}

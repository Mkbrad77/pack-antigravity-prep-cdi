/**
 * Résultat d'exécution d'un exercice Python, commun au bac à sable local (python du PC)
 * et à l'exécution dans le navigateur (Pyodide, mode cloud).
 * D-33 : les contrats prévus en Phase 2 pour DuckDB-WASM et un pont de Web Workers, jamais
 * utilisés, ont été retirés.
 */
export interface PythonExecutionResult {
  requestId: string;
  success: boolean;
  stdout: string;
  stderr: string;
  executionTimeMs: number;
  passedAssertions?: number;
  totalAssertions?: number;
  error?: string;
}

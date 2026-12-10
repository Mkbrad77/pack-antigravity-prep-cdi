import { CertCode, CourseKey } from './types';

/**
 * Découpage du parcours en phases (D-34 : nouveau départ le vendredi 11 décembre 2026 ; la semaine 1 reste
 * celle du lundi 7 décembre pour garder la même numérotation, seuls vendredi, samedi et dimanche y sont travaillés).
 * 26 semaines jusqu'au 6 juin 2027, veille de l'arrivée chez Wavestone (7 juin 2027).
 * Examens : CLF-C02 le vendredi 22/01/2027 (S7), Docker DCA le vendredi 16/04/2027 (S19).
 * Mises de côté : DEA-C01 (D-27) et dbt Analytics Engineering (D-34). Leurs contenus restent dans l'application
 * mais elles n'ont plus de phase ni de date d'examen.
 */
export interface CertPhase {
  code: CertCode;
  fromWeek: number;
  toWeek: number;
  examWeek: number;
  /** Libellé court affiché dans l'interface, par exemple « S1 à S7 ». */
  label: string;
}

/** Certifications planifiées (DEA-C01 et dbt sont mises de côté). */
export type ActiveCertCode = 'CLF-C02' | 'DCA';
export const ACTIVE_CERTS: ActiveCertCode[] = ['CLF-C02', 'DCA'];
export const PARKED_CERTS: CertCode[] = ['DEA-C01', 'DBT'];

export function isParkedCert(code: CertCode | string | undefined | null): boolean {
  return code === 'DEA-C01' || code === 'DBT';
}

export const CERT_PHASES: Record<ActiveCertCode, CertPhase> = {
  'CLF-C02': { code: 'CLF-C02', fromWeek: 1, toWeek: 7, examWeek: 7, label: 'S1 à S7' },
  DCA: { code: 'DCA', fromWeek: 14, toWeek: 19, examWeek: 19, label: 'S14 à S19' },
};

/** Nombre de semaines du parcours (S1 = 7 décembre 2026, S26 = 31 mai au 6 juin 2027). */
export const TOTAL_WEEKS = 26;
/** Dernière semaine du contrat Devoteam (fin le vendredi 2 avril 2027) : Udemy gratuit jusque-là. */
export const CONTRACT_END_WEEK = 17;
export const CONTRACT_END_ISO = '2027-04-02';
/** Semaines école Liora (4 au 15 janvier, 1er au 12 février 2027). */
export const SCHOOL_WEEKS = [5, 6, 9, 10];

/** Phase « formations » (D-34) : IA générative et agentique, Bedrock, Docker, puis cours après le contrat. */
export const FORMATIONS_PHASE = { fromWeek: 5, toWeek: TOTAL_WEEKS, label: 'S5 à S26' };

/** Phase « avant Wavestone » (D-34) : projet vitrine et cours de consulting. */
export const WAVESTONE_PHASE = { fromWeek: 23, toWeek: TOTAL_WEEKS, label: 'S23 à S26' };

/** Semaines de marge : fin du contrat (S17) et dernière semaine (S26), en partie libres pour rattraper. */
export const RESERVE_PHASE = { fromWeek: 26, toWeek: TOTAL_WEEKS, label: 'S26' };
export const MARGIN_WEEKS = [17, 26];

/**
 * Cours à racheter sur un compte Udemy personnel après le 2 avril (D-34). Le mode avance les remonte
 * en priorité tant que l'accès Udemy Devoteam est ouvert.
 */
export const BUY_AFTER_CONTRACT_COURSES: CourseKey[] = ['consulting', 'presentation', 'cahier', 'datascience'];

/** Plafond du bouton « Avancer » (D-34) : 15 h, ou le budget de la semaine s'il est plus élevé. */
export const ADVANCE_WEEK_CAP_MIN = 900;
/** Quantité remontée par clic sur « Avancer » (D-34) : environ 2 h, ou une seule tâche plus longue si elle tient sous le plafond. */
export const ADVANCE_STEP_MIN = 120;

/** Dates d'examen par défaut (réglages), alignées sur le planning. DEA-C01 et dbt : mises de côté, sans date. */
export const DEFAULT_EXAM_DATES: Record<CertCode, string> = {
  'CLF-C02': '2027-01-22',
  DBT: '',
  DCA: '2027-04-16',
  'DEA-C01': '',
};

/** Certification dont la préparation occupe la semaine (la semaine d'examen reste à l'examen en cours). */
export function certForWeek(week: number): ActiveCertCode | null {
  if (week <= CERT_PHASES['CLF-C02'].examWeek) return 'CLF-C02';
  if (week >= CERT_PHASES.DCA.fromWeek && week <= CERT_PHASES.DCA.examWeek) return 'DCA';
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

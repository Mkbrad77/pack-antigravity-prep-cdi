import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import prepaJson from '../../content/entretiens/prepa_ia.json';
import pythonExercises from '../../content/entretiens/python_exercises.json';
import {
  cardText,
  collectWeakPoints,
  getPrepaDueCards,
  isDayStarted,
  PrepaIaContent,
  PrepaProgressMap,
  reviewPrepaCard,
} from '../../src/domain/prepaIa';
import { validateBackupPayload } from '../../src/domain/backupValidator';
import { LocalSqliteStore } from '../../src/server/db';

const prepa = prepaJson as unknown as PrepaIaContent;

describe('D-28 : Prépa IA intégrée au planning entretiens (2 h par semaine)', () => {
  it('reprend tout le contenu de la Prépa IA : 75 fiches, 323 cartes, 146 QCM, 39 oraux, 13 cas, 3 projets, 7 blocs de discours', () => {
    expect(prepa.days).toHaveLength(13);
    expect(prepa.fiches).toHaveLength(75);
    expect(prepa.cards).toHaveLength(323);
    expect(prepa.qcm).toHaveLength(146);
    expect(prepa.oral).toHaveLength(39);
    expect(prepa.cases).toHaveLength(13);
    expect(prepa.projects.map((p) => p.id)).toEqual(['aurix', 'bef', 'zama']);
    expect(prepa.speech).toHaveLength(7);
  });

  it("ne mentionne plus aucune entreprise ni aucun interlocuteur d'une candidature précise", () => {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'content/entretiens/prepa_ia.json'), 'utf-8');
    expect(raw).not.toMatch(/onepoint|maxime|wajdi|hackerrank|sandro/i);
    expect(prepa.cards.some((c) => c.f.startsWith('Test '))).toBe(false);
    expect(prepa.speech[6].t).toBe('Pourquoi cette entreprise');
  });

  it('garde les cartes modifiées par Auren et ses champs de projets déjà remplis', () => {
    const c40 = prepa.cards.find((c) => c.id === 'c4_0')!;
    expect(c40.b).toContain("On multiplie chaque entrée (x) par son importance (W)");
    expect(prepa.cards.find((c) => c.id === 'c4_27')!.f).toContain('alignement temporel');
    expect(prepa.projects.find((p) => p.id === 'aurix')!.values.modele).toContain('Mistral 7B');
    expect(Object.keys(prepa.projects.find((p) => p.id === 'bef')!.values)).toHaveLength(6);
  });

  it('a retiré 3 cours et 21 exercices Python peu utiles en entretien', () => {
    const dir = path.resolve(process.cwd(), 'content/entretiens/courses/python');
    for (const f of ['05_concurrence_gil_asyncio_multiprocessing', '06_memoire_gc_slots_profilage', '09_packaging_clean_architecture_patterns']) {
      expect(fs.existsSync(path.join(dir, `${f}.md`))).toBe(false);
    }
    const ids = (pythonExercises as Array<{ id: string }>).map((e) => e.id);
    expect(ids).toHaveLength(49);
    for (const gone of ['py-004', 'py-030', 'py-049', 'py-058', 'py-067']) expect(ids).not.toContain(gone);
    for (const kept of ['py-047', 'py-061', 'py-064', 'py-066', 'py-069']) expect(ids).toContain(kept);
  });
});

describe('D-28 : logique de la Prépa IA', () => {
  it('ne propose les nouvelles cartes que des jours commencés, puis suit les cartes en SM-2', () => {
    const progress: PrepaProgressMap = {};
    expect(getPrepaDueCards(prepa, progress, '2026-12-07').fresh).toHaveLength(0);
    progress.f1_0 = { read: true };
    expect(isDayStarted(prepa, progress, 1)).toBe(true);
    const { fresh } = getPrepaDueCards(prepa, progress, '2026-12-07');
    expect(fresh.length).toBe(8);
    expect(fresh.every((c) => c.day === 1)).toBe(true);
    const s1 = reviewPrepaCard(undefined, 4, '2026-12-07');
    expect(s1.due_date).toBe('2026-12-08');
    const s2 = reviewPrepaCard(s1, 4, '2026-12-08');
    expect(s2.due_date).toBe('2026-12-14');
    const lapsed = reviewPrepaCard(reviewPrepaCard(s2, 0, '2026-12-14'), 0, '2026-12-15');
    expect(lapsed.lapses).toBe(2);
    progress.c1_0 = { srs: lapsed };
    expect(getPrepaDueCards(prepa, progress, '2026-12-16').due.map((c) => c.id)).toEqual(['c1_0']);
    expect(collectWeakPoints(prepa, progress).cards.map((c) => c.id)).toEqual(['c1_0']);
  });

  it('affiche la version modifiée d’une carte quand elle existe', () => {
    const card = prepa.cards[0];
    expect(cardText(card, {}).f).toBe(card.f);
    expect(cardText(card, { [card.id]: { edit: { f: 'Ma question', b: '' } } })).toEqual({ f: 'Ma question', b: card.b });
  });

  it('enregistre la progression en base et la garde dans les sauvegardes', () => {
    const store = new LocalSqliteStore(':memory:');
    store.savePrepaIaProgress('f1_0', { read: true });
    store.savePrepaIaProgress('proj:aurix', { values: { tache: 'x' } });
    expect(store.getPrepaIaProgress()).toEqual({ f1_0: { read: true }, 'proj:aurix': { values: { tache: 'x' } } });
    const backup = store.exportBackup();
    expect(validateBackupPayload(backup).valid).toBe(true);
    store.savePrepaIaProgress('f1_0', null);
    expect(store.getPrepaIaProgress()).toEqual({ 'proj:aurix': { values: { tache: 'x' } } });
    store.importBackup(backup);
    expect(store.getPrepaIaProgress().f1_0).toEqual({ read: true });
    expect(validateBackupPayload({ ...backup, data: { ...backup.data, prepa_ia_progress: [] } }).valid).toBe(false);
  });
});

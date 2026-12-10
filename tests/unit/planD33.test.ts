import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import questionsJson from '../../content/entretiens/interview_questions.json';
import exercisesJson from '../../content/entretiens/python_exercises.json';
import manifestJson from '../../content/entretiens/courses/manifest.json';
import { InterviewQuestionItem } from '../../src/domain/types';
import {
  selectSimulatorQuestions,
  SIMULATOR_CASE_STUDY,
  SIMULATOR_ROLE_SUMMARY,
} from '../../src/domain/interviewSimulator';
import { ALL_COMPETENCIES, competencyPracticeTarget } from '../../src/domain/competencies';

const questions = questionsJson as unknown as InterviewQuestionItem[];
const exercises = exercisesJson as Array<{ id: string; category: string }>;
const read = (p: string) => fs.readFileSync(path.resolve(process.cwd(), p), 'utf-8');

/** Générateur pseudo-aléatoire reproductible pour les tests. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

describe('D-33 : simulateur d’entretien', () => {
  it('tire les questions au niveau choisi', () => {
    for (const [level, key] of [
      ['Junior', 'junior'],
      ['Intermédiaire', 'intermediaire'],
      ['Senior', 'senior'],
    ] as const) {
      const { questions: picked, completedWith } = selectSimulatorQuestions(questions, 'DE', level, 10, seeded(1));
      expect(picked).toHaveLength(10);
      expect(completedWith).toEqual([]);
      expect(picked.every((q) => q.seniority === key && (q.role === 'DE' || q.role === 'COMMON'))).toBe(true);
    }
  });

  it('complète avec le niveau voisin quand il manque des questions, sans doublon', () => {
    const fewSenior = questions.filter((q) => q.role === 'DE' && (q.seniority !== 'senior' || q.id.endsWith('1')));
    const seniorCount = fewSenior.filter((q) => q.seniority === 'senior').length;
    const { questions: picked, completedWith } = selectSimulatorQuestions(fewSenior, 'DE', 'Senior', seniorCount + 5, seeded(2));
    expect(picked).toHaveLength(seniorCount + 5);
    expect(new Set(picked.map((q) => q.id)).size).toBe(picked.length);
    expect(completedWith).toEqual(['Intermédiaire']);
  });

  it('inclut les questions ML Engineer et Data Science dans le parcours AI Engineer', () => {
    const { questions: picked } = selectSimulatorQuestions(questions, 'AIE', 'Junior', 200, seeded(3));
    const roles = new Set(picked.map((q) => q.role));
    expect(roles.has('MLE')).toBe(true);
    expect(roles.has('DS')).toBe(true);
    expect(roles.has('DE')).toBe(false);
  });

  it("propose une étude de cas Data Engineer Snowflake + dbt, sans Spark, Lakehouse ni logs IoT", () => {
    expect(SIMULATOR_CASE_STUDY.DE).toMatch(/Snowflake/);
    expect(SIMULATOR_CASE_STUDY.DE).toMatch(/dbt/);
    for (const text of [SIMULATOR_CASE_STUDY.DE, SIMULATOR_ROLE_SUMMARY.DE, read('src/components/InterviewSimulatorView.tsx')]) {
      expect(text).not.toMatch(/Spark|Lakehouse|IoT/);
    }
  });
});

describe('D-33 : matrice de compétences', () => {
  it('garde 20 compétences dont 4 marquées hors planning (Spark, streaming, concurrence, et dbt depuis D-34)', () => {
    expect(ALL_COMPETENCIES).toHaveLength(20);
    expect(ALL_COMPETENCIES.filter((c) => c.outOfPlan).map((c) => c.id).sort()).toEqual(
      ['de_dbt', 'de_streaming', 'python_concurrency', 'python_distributed'].sort()
    );
  });

  it("chaque bouton « S'entraîner » mène à un endroit qui existe", () => {
    const pythonCategories = new Set(exercises.map((e) => e.category));
    const courseCategories = new Set(Object.keys((manifestJson as { categories: Record<string, unknown> }).categories));
    for (const c of ALL_COMPETENCIES) {
      const t = competencyPracticeTarget(c, exercises);
      expect(t.tab, c.id).toBe('interviews');
      if (c.practice.kind === 'python') {
        expect(pythonCategories.has(c.practice.category), c.id).toBe(true);
        expect(t.interviewExerciseIds!.length, c.id).toBeGreaterThan(0);
      }
      if (c.practice.kind === 'course') expect(courseCategories.has(c.practice.category), c.id).toBe(true);
      if (c.practice.kind === 'prepa') expect(t.interviewSubTab).toBe('prepa');
    }
  });

  it('affiche les libellés avec leurs accents', () => {
    const src = read('src/components/CompetencyMatrixView.tsx') + read('src/domain/competencies.ts');
    expect(src).not.toMatch(/Derniere|validees|A demarrer|reussites|avoidance/);
  });
});

describe('D-33 : documentation et code mort', () => {
  it('a mis à jour le guide, l’architecture et le déploiement', () => {
    const guide = read('docs/GUIDE_UTILISATEUR.md');
    expect(guide).not.toMatch(/600 min|Pitch STAR|29 fiches|2 novembre 2026|leçons 1 à 120/);
    const archi = read('docs/ARCHITECTURE.md');
    expect(archi).not.toMatch(/standalone\.ts|DuckDB/);
    expect(archi).toMatch(/v14_docker_dca_exam_date/);
    expect(fs.existsSync(path.resolve(process.cwd(), 'docs/archive/ARCHITECTURE_PHASE2_2026-10.md'))).toBe(true);
    const cloud = read('docs/DEPLOIEMENT_CLOUD.md');
    expect(cloud).not.toMatch(/5 exercices à threads|tests unitaires \(54\)/);
  });

  it("a retiré le pont de Web Workers jamais utilisé et rangé les scripts ponctuels", () => {
    expect(fs.existsSync(path.resolve(process.cwd(), 'src/workers/sandboxBridge.ts'))).toBe(false);
    const pkg = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
    for (const cmd of Object.values(pkg.scripts)) {
      for (const m of cmd.matchAll(/scripts\/[\w./-]+/g)) {
        expect(fs.existsSync(path.resolve(process.cwd(), m[0])), m[0]).toBe(true);
      }
    }
    const kept = fs.readdirSync(path.resolve(process.cwd(), 'scripts')).filter((f) => f !== 'archive').sort();
    expect(kept).toEqual(['build_content_bundle.mjs', 'fix_rollup_wdac.cjs', 'upload_audios_r2.ts', 'validate_certification_content.js']);
    const gi = read('.gitignore');
    expect(gi.match(/storage\/\*\.sqlite-wal/g)).toHaveLength(1);
  });
});

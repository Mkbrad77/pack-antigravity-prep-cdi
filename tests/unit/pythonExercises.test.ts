import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { executePythonCode } from '../../src/server/pythonSandbox';

interface PythonExerciseRecord {
  id: string;
  title: string;
  testCode: string;
  solutionCode: string;
}

const jsonPath = path.resolve(process.cwd(), 'content', 'entretiens', 'python_exercises.json');
const exercises: PythonExerciseRecord[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

/**
 * Une mauvaise solution par exercice renforcé (D-31) : chacune doit être rejetée par le testCode.
 */
const BAD_SOLUTIONS: Record<string, string> = {
  'py-012': `def top_http_errors(status_codes):
    return [(404, 3), (500, 2), (403, 1)]`,
  'py-017': `def flatten_positive_even(matrix):
    return [val for row in matrix for val in row if val >= 0 and val % 2 == 0]`,
  'py-019': `def clean_tokenize(text):
    return text.lower().split()`,
  'py-025': `def stream_pipeline(numbers, limit_count):
    return [1, 9, 25, 49]`,
  'py-027': `def paginate_all_items(fetch_page):
    cursor = None
    out = []
    first = True
    while first or cursor is not None:
        first = False
        r = fetch_page(cursor)
        out.extend(r.get('items', []))
        cursor = r.get('next_cursor')
    return iter(out)`,
  'py-031': `import time
class TimerContext:
    def __init__(self):
        self.elapsed_sec = 0.0
    def __enter__(self):
        self.start = time.perf_counter()
        return self
    def __exit__(self, exc_type, exc_val, exc_tb):
        self.elapsed_sec = time.perf_counter() - self.start
        return True`,
  'py-035': `import time
EXECUTION_TIMES = {}
def timed(func):
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        func(*args, **kwargs)
        EXECUTION_TIMES[func.__name__] = time.perf_counter() - start
        return None
    return wrapper`,
  'py-044': `def merge_chronological_streams(stream_a, stream_b):
    return [{'ts': 1}, {'ts': 2}, {'ts': 3}, {'ts': 4}, {'ts': 5}]`,
  'py-045': `import math
def detect_outliers_zscore(values, threshold=2.5):
    mu = sum(values) / len(values)
    sigma = math.sqrt(sum((x - mu) ** 2 for x in values) / len(values))
    return [i for i, x in enumerate(values) if abs(x - mu) / sigma > threshold]`,
  'py-050': `def parallel_fetch(urls, max_workers=4):
    return [{'url': urls[0], 'bytes': 0}, {'url': 'fake', 'bytes': 0}, {'url': 'fake', 'bytes': 0}]`,
  'py-059': `def assert_almost_equal(actual, expected, tolerance=1e-4):
    if actual - expected > tolerance:
        raise AssertionError('ecart positif uniquement')`,
  'py-065': `def find_top_k_neighbors(query, corpus, k):
    return ['doc1', 'doc3']`,
};

describe('D-31 : exécution des 49 solutions officielles Python et rejet des mauvaises solutions', () => {
  it('chaque solution officielle des 49 exercices passe son testCode', async () => {
    expect(exercises).toHaveLength(49);
    const failures: string[] = [];

    for (const ex of exercises) {
      const res = await executePythonCode({
        code: ex.solutionCode,
        testCode: ex.testCode,
        timeoutMs: 6000,
      });
      if (!res.success || res.passedAssertions !== res.totalAssertions || (res.totalAssertions ?? 0) < 1) {
        failures.push(
          `${ex.id} (${ex.title}) : ${res.error || 'échec'} (${res.passedAssertions}/${res.totalAssertions})`
        );
      }
    }

    expect(failures).toEqual([]);
  }, 60000);

  it('rejette une mauvaise solution pour chacun des 12 exercices renforcés', async () => {
    const ids = Object.keys(BAD_SOLUTIONS);
    expect(ids).toHaveLength(12);
    const falselyAccepted: string[] = [];

    for (const id of ids) {
      const ex = exercises.find((e) => e.id === id);
      expect(ex, id).toBeDefined();
      const res = await executePythonCode({
        code: BAD_SOLUTIONS[id],
        testCode: ex!.testCode,
        timeoutMs: 6000,
      });
      if (res.success) {
        falselyAccepted.push(id);
      }
    }

    expect(falselyAccepted).toEqual([]);
  }, 30000);
});

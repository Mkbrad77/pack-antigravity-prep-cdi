import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import http from 'node:http';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { checkAccess, type AccessEnv } from '../../worker/access';
import { LocalSqliteStore } from '../../src/server/db';
import { handleApiRequest, PayloadTooLargeError } from '../../src/server/api';
import { getDefaultNodeRuntime } from '../../src/server/apiRuntime';

describe('D-31 : contrôle d’accès Cloudflare Access (worker/access.ts)', () => {
  let server: http.Server;
  let teamDomain = '';
  let privateKey: CryptoKey;
  let wrongPrivateKey: CryptoKey;
  const audience = 'test-policy-aud-d31';
  const kid = 'test-key-d31';

  const makeEnv = (overrides: Partial<AccessEnv> = {}): AccessEnv => ({
    POLICY_AUD: audience,
    TEAM_DOMAIN: teamDomain,
    ...overrides,
  });

  beforeAll(async () => {
    const pair = await generateKeyPair('RS256');
    privateKey = pair.privateKey;
    const wrongPair = await generateKeyPair('RS256');
    wrongPrivateKey = wrongPair.privateKey;
    const publicJwk = { ...(await exportJWK(pair.publicKey)), kid, alg: 'RS256', use: 'sig' };

    server = http.createServer((req, res) => {
      if (req.url === '/cdn-cgi/access/certs') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ keys: [publicJwk] }));
        return;
      }
      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          teamDomain = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('refuse avec 503 si POLICY_AUD ou TEAM_DOMAIN manque (fail-closed)', async () => {
    const res = await checkAccess(new Request('https://app.test/api/state'), makeEnv({ POLICY_AUD: '' }));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.response.status).toBe(503);
  });

  it('refuse avec 403 sans en-tête cf-access-jwt-assertion', async () => {
    const res = await checkAccess(new Request('https://app.test/api/state'), makeEnv());
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.response.status).toBe(403);
  });

  it('refuse avec 403 si le jeton est invalide ou signé par une mauvaise clé', async () => {
    const badFormat = await checkAccess(
      new Request('https://app.test/api/state', { headers: { 'cf-access-jwt-assertion': 'pas-un-jwt' } }),
      makeEnv()
    );
    expect(badFormat.ok).toBe(false);
    if (!badFormat.ok) expect(badFormat.response.status).toBe(403);

    const wrongSigned = await new SignJWT({ email: 'auren@test.local' })
      .setProtectedHeader({ alg: 'RS256', kid })
      .setIssuer(teamDomain)
      .setAudience(audience)
      .setIssuedAt()
      .setExpirationTime('10m')
      .sign(wrongPrivateKey);

    const wrongRes = await checkAccess(
      new Request('https://app.test/api/state', { headers: { 'cf-access-jwt-assertion': wrongSigned } }),
      makeEnv()
    );
    expect(wrongRes.ok).toBe(false);
    if (!wrongRes.ok) expect(wrongRes.response.status).toBe(403);
  });

  it('refuse avec 403 si le jeton est expiré', async () => {
    const now = Math.floor(Date.now() / 1000);
    const expiredToken = await new SignJWT({ email: 'auren@test.local' })
      .setProtectedHeader({ alg: 'RS256', kid })
      .setIssuer(teamDomain)
      .setAudience(audience)
      .setIssuedAt(now - 3600)
      .setExpirationTime(now - 60)
      .sign(privateKey);

    const res = await checkAccess(
      new Request('https://app.test/api/state', { headers: { 'cf-access-jwt-assertion': expiredToken } }),
      makeEnv()
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.response.status).toBe(403);
  });

  it('accepte un jeton valide signé par la clé de test', async () => {
    const validToken = await new SignJWT({ email: 'auren@test.local' })
      .setProtectedHeader({ alg: 'RS256', kid })
      .setIssuer(teamDomain)
      .setAudience(audience)
      .setIssuedAt()
      .setExpirationTime('10m')
      .sign(privateKey);

    const res = await checkAccess(
      new Request('https://app.test/api/state', { headers: { 'cf-access-jwt-assertion': validToken } }),
      makeEnv()
    );
    expect(res).toEqual({ ok: true });
  });
});

describe('D-31 : routes Prépa IA et réponse 413', () => {
  it('GET et POST /api/entretiens/prepa-ia/progress valident et persistent les données', async () => {
    const store = new LocalSqliteStore(':memory:');
    const rt = getDefaultNodeRuntime();

    const initial = await handleApiRequest(store, rt, 'GET', '/api/entretiens/prepa-ia/progress', async () => ({}));
    expect(initial.status).toBe(200);
    expect(initial.payload).toEqual({});

    const validPost = await handleApiRequest(store, rt, 'POST', '/api/entretiens/prepa-ia/progress', async () => ({
      item_id: 'f1_0',
      data: { read: true, at: '2026-12-07T10:00:00Z' },
    }));
    expect(validPost.status).toBe(200);

    const after = await handleApiRequest(store, rt, 'GET', '/api/entretiens/prepa-ia/progress', async () => ({}));
    expect(after.status).toBe(200);
    expect((after.payload as Record<string, { read?: boolean }>).f1_0?.read).toBe(true);
  });

  it('POST /api/entretiens/prepa-ia/progress renvoie 400 sur item_id invalide, tableau ou objet > 64 Ko, et 413 si corps trop gros', async () => {
    const store = new LocalSqliteStore(':memory:');
    const rt = getDefaultNodeRuntime();

    const badId = await handleApiRequest(store, rt, 'POST', '/api/entretiens/prepa-ia/progress', async () => ({
      item_id: 'mauvais id !',
      data: { read: true },
    }));
    expect(badId.status).toBe(400);

    const badArray = await handleApiRequest(store, rt, 'POST', '/api/entretiens/prepa-ia/progress', async () => ({
      item_id: 'f1_0',
      data: ['non'],
    }));
    expect(badArray.status).toBe(400);

    const tooLargeItem = await handleApiRequest(store, rt, 'POST', '/api/entretiens/prepa-ia/progress', async () => ({
      item_id: 'f1_0',
      data: { draft: 'x'.repeat(70 * 1024) },
    }));
    expect(tooLargeItem.status).toBe(400);

    const tooLargeBody = await handleApiRequest(store, rt, 'POST', '/api/entretiens/prepa-ia/progress', async () => {
      throw new PayloadTooLargeError();
    });
    expect(tooLargeBody.status).toBe(413);
  });
});

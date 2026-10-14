import test from 'node:test';
import assert from 'node:assert/strict';
import { checkDeploymentConfig } from '../src/services/deploymentConfig.js';

const valid = { CLIENT_ORIGIN: 'https://pickme.example', DATABASE_URL: 'postgresql://user:secret@ep-test.neon.tech/db?sslmode=require', ACTOR_REQUIRE_LLM: 'true', ACTOR_API_URL: 'https://api.groq.com/openai/v1/chat/completions', ACTOR_MODEL: 'test-model', ACTOR_API_KEY: 'synthetic-secret', METRICS_TOKEN: 'a'.repeat(40) };
test('deployment check accepts direct TLS storage and exact HTTPS origins without disclosing secrets', () => {
  const result = checkDeploymentConfig(valid, { renderFree: true });
  assert.equal(result.ready, true);
  assert.equal(JSON.stringify(result).includes('synthetic-secret'), false);
  assert.equal(JSON.stringify(result).includes('user:secret'), false);
});
test('deployment check rejects transient free-host storage, pooled connections, unsafe origins and unauthenticated public ML', () => {
  for (const changes of [
    { DATABASE_URL: '', ROOM_STORE_PATH: './rooms.json' },
    { DATABASE_URL: 'postgresql://user:secret@ep-test-pooler.neon.tech/db?sslmode=require' },
    { CLIENT_ORIGIN: 'https://pickme.example/lobby' },
    { CLIENT_ORIGIN: '*' },
    { ML_SERVICE_URL: 'https://public-ml.example' },
    { ACTOR_REQUIRE_LLM: 'false' },
  ]) assert.equal(checkDeploymentConfig({ ...valid, ...changes }, { renderFree: true }).ready, false);
});

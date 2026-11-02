import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

test('ML timeout covers a stalled response body so player chat cannot hang after headers', { timeout: 6000 }, async () => {
  const service = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.write('{"suspicion_score":'); // Deliberately never finish the body.
  });
  await new Promise(resolve => service.listen(0, '127.0.0.1', resolve));
  const saved = process.env.ML_SERVICE_URL;
  process.env.ML_SERVICE_URL = `http://127.0.0.1:${service.address().port}`;
  try {
    const { evaluateMessageSuspicion } = await import('../src/services/mlClient.js');
    const started = Date.now();
    const result = await evaluateMessageSuspicion({ message: 'I had toast for breakfast.', responseTimeSec: 3 });
    assert.equal(result.source, 'HEURISTIC_FALLBACK');
    assert.ok(Date.now() - started < 4000);
    assert.ok(Number.isFinite(result.suspicionScore));
  } finally {
    if (saved === undefined) delete process.env.ML_SERVICE_URL; else process.env.ML_SERVICE_URL = saved;
    service.closeAllConnections();
    await new Promise(resolve => service.close(resolve));
  }
});

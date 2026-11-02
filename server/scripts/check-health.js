// Run on demand or from the operator's chosen monitor. No schedule is installed.
const base = new URL(process.argv[2] || 'http://127.0.0.1:5000');
if (base.username || base.password || base.search || base.hash || base.pathname !== '/') throw new Error('Provide a server origin without credentials or a path.');
if (base.protocol !== 'https:' && !(base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))) throw new Error('Use HTTPS, or loopback HTTP for local checks.');
const report = { checkedAt: new Date().toISOString(), healthy: false };
try {
  const response = await fetch(new URL('/api/ready', base), { signal: AbortSignal.timeout(8000), redirect: 'error' });
  report.status = response.status;
  const body = await response.json();
  report.healthy = response.ok && body.ready === true;
  if (!report.healthy) report.reason = 'NOT_READY';
} catch { report.reason = 'UNREACHABLE_OR_INVALID_RESPONSE'; }
console.log(JSON.stringify(report));
if (!report.healthy) process.exitCode = 1;

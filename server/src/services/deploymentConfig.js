export const checkDeploymentConfig = (env, { renderFree = false } = {}) => {
  const issues = [];
  env = { ...env, DATABASE_URL: env.DATABASE_URL_UNPOOLED || env.DATABASE_URL };
  const httpsURL = value => {
    try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; } catch { return false; }
  };
  const origins = (env.CLIENT_ORIGIN || '').split(',').map(value => value.trim()).filter(Boolean);
  if (!origins.length || origins.some(value => !httpsURL(value) || new URL(value).origin !== value)) issues.push('CLIENT_ORIGIN must contain exact HTTPS origins without paths, wildcards or credentials.');
  if (renderFree && !env.DATABASE_URL) issues.push('Render free requires DATABASE_URL; its local files do not survive restarts.');
  if (!env.DATABASE_URL && !env.ROOM_STORE_PATH) issues.push('Configure DATABASE_URL or a genuinely persistent ROOM_STORE_PATH.');
  if (env.DATABASE_URL) {
    try {
      const url = new URL(env.DATABASE_URL);
      if (!['postgres:', 'postgresql:'].includes(url.protocol)) issues.push('DATABASE_URL must be a PostgreSQL connection string.');
      if (url.hostname.includes('-pooler.')) issues.push('Use the direct Neon connection, not its pooled URL; engine ownership uses a session lock.');
      if (url.hostname.endsWith('.neon.tech') && !['require', 'verify-full'].includes(url.searchParams.get('sslmode'))) issues.push('Enable TLS in the Neon connection string.');
    } catch { issues.push('DATABASE_URL is malformed.'); }
  }
  if (env.ACTOR_REQUIRE_LLM !== 'true') issues.push('Set ACTOR_REQUIRE_LLM=true so public matches do not silently use scripted fallback.');
  if (!env.ACTOR_MODEL || !httpsURL(env.ACTOR_API_URL)) issues.push('Configure ACTOR_MODEL and an HTTPS ACTOR_API_URL.');
  if (!env.ACTOR_API_KEY) issues.push('Set the provider key as ACTOR_API_KEY in backend secrets.');
  if (!env.METRICS_TOKEN || env.METRICS_TOKEN.length < 32) issues.push('Set a random METRICS_TOKEN with at least 32 characters.');
  if (env.ML_SERVICE_URL && !/localhost|127\.0\.0\.1|^http:\/\/ml(?::|\/|$)/.test(env.ML_SERVICE_URL) && (!httpsURL(env.ML_SERVICE_URL) || !env.ML_API_TOKEN)) issues.push('A public ML service needs HTTPS and the same ML_API_TOKEN on both services.');
  return { ready: issues.length === 0, issues, limitation: 'Configuration check only; does not verify account quotas, provider credentials, database availability or public deployment.' };
};

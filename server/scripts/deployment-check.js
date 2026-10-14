import '../src/config/environment.js';
import { checkDeploymentConfig } from '../src/services/deploymentConfig.js';

const result = checkDeploymentConfig(process.env, { renderFree: process.argv.includes('--render-free') });
console.log(JSON.stringify(result, null, 2));
if (!result.ready) process.exitCode = 1;

import type { FastifyPluginAsync } from 'fastify';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// The service worker must be served from the root, otherwise its scope is limited to /static/.
// Served without auth: it only contains public, static code.
const pwaRoutes: FastifyPluginAsync = async (app) => {
  const swSource = await readFile(fileURLToPath(new URL('../../public/sw.js', import.meta.url)), 'utf8');

  app.get('/sw.js', async (_request, reply) => {
    reply.header('Content-Type', 'application/javascript; charset=utf-8');
    // Browsers re-check the service worker file on navigation; no-cache keeps updates prompt.
    reply.header('Cache-Control', 'no-cache');
    reply.header('Service-Worker-Allowed', '/');
    return swSource;
  });
};

export default pwaRoutes;

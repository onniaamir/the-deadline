import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = resolve(__dirname, 'data/state.json');

// Dev-server API: persists the dashboard to data/state.json so the data is
// editable both from the web UI and directly on disk.
function stateApi() {
  return {
    name: 'the-deadline-state-api',
    configureServer(server) {
      server.middlewares.use('/api/state', (req, res) => {
        if (req.method === 'GET') {
          readFile(DATA_FILE, 'utf8')
            .then(raw => {
              res.setHeader('Content-Type', 'application/json');
              res.end(raw);
            })
            .catch(() => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ milestones: null, tracks: null }));
            });
          return;
        }
        if (req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', async () => {
            try {
              const data = JSON.parse(body);
              await mkdir(dirname(DATA_FILE), { recursive: true });
              await writeFile(DATA_FILE, JSON.stringify(data, null, 2) + '\n');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true }));
            } catch (err) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: String(err) }));
            }
          });
          return;
        }
        res.statusCode = 405;
        res.end();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), stateApi()],
  server: { port: 3000, open: true },
});

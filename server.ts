import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import {
  CODE_PATTERN,
  fetchRosterMeta,
  lookupEmployeeInGas,
} from './src/shared/rosterEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({limit: '64kb'}));

  app.get('/api/meta', async (req, res) => {
    try {
      const force = req.query.refresh === '1';
      const meta = await fetchRosterMeta(force);
      res.json({ok: true, meta});
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load roster metadata.';
      res.status(502).json({ok: false, msg: message});
    }
  });

  app.get('/api/attendance', async (req, res) => {
    const rawCode = typeof req.query.code === 'string' ? req.query.code.trim() : '';
    if (!rawCode) {
      res.status(400).json({ok: false, msg: 'Enter an Employee Code first.'});
      return;
    }
    if (!CODE_PATTERN.test(rawCode)) {
      res.status(400).json({
        ok: false,
        msg: 'Employee code contains invalid characters. Use letters, numbers, or hyphens.',
      });
      return;
    }

    try {
      const meta = await fetchRosterMeta(false);
      const lookup = await lookupEmployeeInGas(rawCode, meta);
      if (!lookup.ok) {
        res.status(404).json({ok: false, msg: lookup.msg, meta});
        return;
      }
      res.json({ok: true, emp: lookup.emp, meta});
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not reach the attendance source. Please try again.';
      res.status(502).json({ok: false, msg: message});
    }
  });

  app.post('/api/attendance/batch', async (req, res) => {
    const rawCodes: unknown[] = Array.isArray(req.body?.codes)
      ? (req.body.codes as unknown[])
      : [];
    const cleanedCodes: string[] = Array.from(
      new Set(
        rawCodes
          .filter((c: unknown): c is string => typeof c === 'string')
          .map((c: string) => c.trim())
          .filter((c: string) => c.length > 0 && CODE_PATTERN.test(c)),
      ),
    ).slice(0, 10);

    if (cleanedCodes.length === 0) {
      res.status(400).json({ok: false, msg: 'Provide at least one valid Employee Code.'});
      return;
    }

    try {
      const meta = await fetchRosterMeta(false);
      const results = await Promise.all(
        cleanedCodes.map(async (code) => {
          const outcome = await lookupEmployeeInGas(code, meta);
          return {
            query: code,
            ...outcome,
          };
        }),
      );
      res.json({ok: true, meta, results});
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not reach the attendance source. Please try again.';
      res.status(502).json({ok: false, msg: message});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`CommScope Attendance server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeLogs, parseRawLogs } from './src/server/forensicsEngine.ts';
import { generateSampleLogs, sampleLogsToCsv } from './src/server/sampleGenerator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '25mb' }));
  app.use(express.text({ limit: '25mb', type: ['text/csv', 'text/plain'] }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'SUREGUARD VaultGuard Forensics Engine' });
  });

  // Serve 500-row realistic sample dataset as CSV or JSON download/payload
  app.get('/api/sample-logs', (req, res) => {
    const format = String(req.query.format || 'json').toLowerCase();
    const rows = generateSampleLogs();

    if (format === 'csv') {
      const csv = sampleLogsToCsv(rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      if (req.query.download === '1') {
        res.setHeader('Content-Disposition', 'attachment; filename="vaultguard_sample_500_logs.csv"');
      }
      res.send(csv);
      return;
    }

    if (req.query.download === '1') {
      res.setHeader('Content-Disposition', 'attachment; filename="vaultguard_sample_500_logs.json"');
    }
    res.json(rows);
  });

  // Analyze uploaded CSV/JSON payload or run on the 500-row sample dataset
  app.post('/api/analyze', (req, res) => {
    try {
      const body = req.body as
        | {
            useSample?: boolean;
            content?: string;
            fileName?: string;
            format?: 'csv' | 'json';
          }
        | string;

      if (typeof body === 'object' && body !== null && body.useSample) {
        const sampleRows = generateSampleLogs();
        const { records } = parseRawLogs(JSON.stringify(sampleRows), 'json');
        const result = analyzeLogs(records, 'vaultguard_sample_500_logs.json', 'sample');
        res.json(result);
        return;
      }

      const rawText = typeof body === 'string' ? body : body?.content ?? '';
      const fileName = typeof body === 'object' && body !== null && body.fileName ? body.fileName : 'uploaded_logs';
      const formatHint = typeof body === 'object' && body !== null ? body.format : undefined;

      if (!rawText || typeof rawText !== 'string') {
        res.status(400).json({ error: 'No log content provided. Upload a valid CSV or JSON file.' });
        return;
      }

      const { records, format } = parseRawLogs(rawText, formatHint);
      const result = analyzeLogs(records, fileName, format);
      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to parse and analyze log file.';
      res.status(400).json({ error: message });
    }
  });

  // Mount Vite middleware in development, or serve static dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SUREGUARD VaultGuard server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

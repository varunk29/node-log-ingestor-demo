import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';
import { initializeStorage, getLogs, addLog } from './storage.js';
import { validateLog } from './validation.js';
import { filterLogs, parseLevelsParam } from './filters.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*'
  }
});

io.on('connection', () => {
  
});

// Health endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/logs', async (req, res) => {
  try {
    const body = req.body;
    const { valid, errors } = validateLog(body);
    if (!valid) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const normalized = { ...body, timestamp: new Date(body.timestamp).toISOString() };
    await addLog(normalized);
    io.emit('log_created', normalized);
    return res.status(201).json(normalized);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('POST /logs failed:', err);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
});

app.get('/logs', async (req, res) => {
  try {
    const query = req.query;

    const levels = parseLevelsParam(query.level);
    const message = query.message ? String(query.message) : null;
    const resourceId = query.resourceId ? String(query.resourceId) : null;
    const traceId = query.traceId ? String(query.traceId) : null;
    const spanId = query.spanId ? String(query.spanId) : null;
    const commit = query.commit ? String(query.commit) : null;

    const timestampStart = query.timestamp_start ? new Date(String(query.timestamp_start)) : null;
    const timestampEnd = query.timestamp_end ? new Date(String(query.timestamp_end)) : null;

    const filtered = filterLogs(getLogs(), {
      levels,
      message,
      resourceId,
      timestampStart,
      timestampEnd,
      traceId,
      spanId,
      commit
    }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return res.status(200).json(filtered);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('GET /logs failed:', err);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
});

const PORT = process.env.PORT || 4000;

initializeStorage()
  .then(() => {
    server.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Backend listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Failed to initialize storage:', err);
    process.exit(1);
  });



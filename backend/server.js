require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const initFirebase = require('./config/firebase');
const endpointRoutes = require('./routes/endpoints');
const mockRoutes = require('./routes/mock');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(express.json({ limit: '1mb' }));

// The mock API is public by design — any origin, any tool, no credentials.
app.use('/mock', cors());

// The management API only answers the dashboard.
app.use('/api', cors({ origin: allowedOrigins }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'devmock', uptime: process.uptime() });
});

app.use('/api/endpoints', endpointRoutes);
app.use('/mock', mockRoutes);

// Unknown route.
app.use((req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.originalUrl}` });
});

// Anything that fell through a next(err).
app.use((err, req, res, next) => {
  console.error('[error]', err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Malformed id' });
  }
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  try {
    initFirebase();
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[server] DevMock API listening on http://localhost:${PORT}`);
      console.log(`[server] mock URLs look like http://localhost:${PORT}/mock/<uid>/api/users`);
    });
  } catch (err) {
    console.error('[server] failed to start:', err.message);
    process.exit(1);
  }
}

start();

const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean);

mongoose.set('bufferCommands', false);
app.use(cors({
  origin(origin, callback) {
    // Allow same-origin calls, local tools, and explicitly configured frontend domains.
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  },
}));
app.use(express.json({ limit: '1mb' }));
app.get('/', (req, res, next) => {
  if (require('node:fs').existsSync(path.join(__dirname, '../dist/index.html'))) return next();
  res.send('NyaySetu Backend is running!');
});
app.get('/api/health', (req, res) => {
  const database = mongoose.connection.readyState === 1;
  res.status(database ? 200 : 503).json({ status: database ? 'ok' : 'unavailable', database });
});
app.use(['/api/auth', '/api/chat', '/api/cases', '/api/legal', '/api/lawyers'], (req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable. Please try again shortly.' });
  next();
});
for (const [url, file] of [
  ['auth', 'auth'], ['chat', 'chat'], ['upload', 'upload'], ['dictionary', 'dictionary'],
  ['cases', 'cases'], ['lawyers', 'lawyers'], ['lawyers', 'googleLawyers'], ['legal', 'legal'], ['kanoon', 'kanoon'],
]) app.use(`/api/${url}`, require(`./routes/${file}`));
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use(express.static(path.join(__dirname, '../dist')));
app.get('/{*path}', (req, res, next) => {
  const index = path.join(__dirname, '../dist/index.html');
  if (!require('node:fs').existsSync(index)) return next();
  res.sendFile(index);
});
app.use((err, req, res, next) => {
  console.error('Request error:', err.name);
  res.status(err.status || (err.name === 'MulterError' ? 400 : 500)).json({
    message: err.name === 'MulterError' ? (err.code === 'LIMIT_FILE_SIZE' ? 'File is too large. Maximum size is 10 MB.' : 'Invalid document upload.') :
      err.status === 400 ? (err.message.startsWith('Only PDF') ? err.message : 'Invalid request.') : 'Server error. Please try again.',
  });
});

async function start() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing from backend/.env');
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing from backend/.env');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 12000 });
  await require('./models/Thread').createIndexes();
  console.log('MongoDB connected successfully; thread indexes ready.');
  return app.listen(PORT, () => console.log(`Server is running on port: ${PORT}`));
}
if (require.main === module) start().catch((err) => { console.error('Startup failed:', err.name, err.code || 'Check backend configuration and MongoDB connectivity.'); process.exit(1); });
module.exports = { app, start };

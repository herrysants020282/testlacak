// server.js - Node.js Express server with SSE stream and simple storage
const express = require('express');
const fs = require('fs');
const path = require('path');
const helmet = require('helmet');
const bodyParser = require('body-parser');

const app = express();
app.use(helmet());
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY || 'REPLACE_WITH_SECURE_TOKEN';
const DATA_DIR = path.join(__dirname, 'data');
const STORAGE_FILE = path.join(DATA_DIR, 'locations.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(STORAGE_FILE)) fs.writeFileSync(STORAGE_FILE, '[]', 'utf8');

function readAll(){
  try { return JSON.parse(fs.readFileSync(STORAGE_FILE, 'utf8') || '[]'); }
  catch(e){ return []; }
}
function append(obj){
  const arr = readAll();
  arr.push(obj);
  const MAX = 5000;
  if(arr.length>MAX) arr.splice(0, arr.length-MAX);
  fs.writeFileSync(STORAGE_FILE, JSON.stringify(arr, null, 2), 'utf8');
}

// serve static files (dashboard + client)
app.use('/', express.static(path.join(__dirname, 'public')));

// API: receive locations
app.post('/api/locations', (req, res) => {
  const key = req.headers['x-api-key'];
  if(!key || key !== API_KEY) return res.status(401).json({error:'Unauthorized'});
  const { lat, lon, accuracy, timestamp, ua } = req.body || {};
  if(typeof lat !== 'number' || typeof lon !== 'number') return res.status(400).json({error:'Invalid payload'});
  const entry = {
    lat, lon,
    accuracy: accuracy || null,
    timestamp: timestamp || Date.now(),
    receivedAt: Date.now(),
    ua: ua || req.headers['user-agent'] || null,
    ip: req.ip
  };
  append(entry);
  // push to connected SSE clients
  clients.forEach(c => c.res.write('data: ' + JSON.stringify(entry) + '\n\n'));
  return res.status(201).json({ok:true});
});

// endpoint to get recent locations
app.get('/locations', (req, res) => {
  const arr = readAll();
  res.json({count: arr.length, recent: arr.slice(-200)}); // recent up to 200
});

// Simple SSE implementation
let clients = [];
app.get('/stream', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });
  res.flushHeaders();
  const clientId = Date.now();
  const newClient = {
    id: clientId,
    res
  };
  clients.push(newClient);
  req.on('close', () => {
    clients = clients.filter(c => c.id !== clientId);
  });
});

// start server
app.listen(PORT, () => {
  console.log('Server running on port', PORT);
  console.log('Set API_KEY env variable to protect the receiver endpoint.');
});

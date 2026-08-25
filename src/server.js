const express = require('express');
const path = require('path');
const { buggyCalculateFare, fixedCalculateFare, STOPS } = require('./fareCalculator');

const app = express();
const PORT = process.env.PORT || 3000;

// Simple request logger for diagnostics
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Serve static assets from public directory
app.use(express.static(path.join(__dirname, '../public')));

// API route to perform calculations
app.get('/api/calculate', (req, res) => {
  const { source, destination, mode } = req.query;
  
  if (!source || !destination) {
    return res.status(400).json({ success: false, error: 'INVALID INPUT' });
  }

  try {
    const calcFn = mode === 'buggy' ? buggyCalculateFare : fixedCalculateFare;
    const result = calcFn(source, destination);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message || 'INVALID INPUT' });
  }
});

// API route to fetch stops data for the UI
app.get('/api/stops', (req, res) => {
  return res.json({ success: true, stops: STOPS });
});

// Start listening
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`Bus Ticket Fare Calculator web server is active!`);
  console.log(`Open your browser and navigate to:`);
  console.log(`👉 http://localhost:${PORT}`);
  console.log(`===================================================`);
});

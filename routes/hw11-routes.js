// HW11 – COSC 2328 – Professor McCurry
// Implemented by: Jessica Dunlap
// hw11-routes.js | Monster Arena — AJAX + My Team

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// routes go here
router.get('/monsters', (req, res) => {
  const team = req.session.team || [];
  db.all('SELECT * FROM monsters ORDER BY id', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const enriched = rows.map(m => ({
      ...m,
      onMyTeam: team.includes(m.id)
    }));
    res.json(enriched);
  });
});


module.exports = router;
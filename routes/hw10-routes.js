// HW10 – COSC 2328 – Professor McCurry
// Implemented by: [Your Full Name]

// HW10 – COSC 2328 – Professor McCurry
// Implemented by: Jessica Dunlap

const express = require('express');
const router = express.Router();
const db = require('../db');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPage(monsters, message, error, battle) {
  const successBanner = message
    ? `<p class="banner-success">${escapeHtml(message)}</p>`
    : '';

  const errorBanner = error
    ? `<p class="banner-error">${escapeHtml(error)}</p>`
    : '';

  const rosterCards = (monsters || [])
    .map(
      (m) => `
      <article class="monster-card">
        <h3>${escapeHtml(m.name)} <span class="monster-id">#${escapeHtml(m.id)}</span></h3>
        <p class="monster-species">${escapeHtml(m.species)}</p>
        <ul class="monster-stats">
          <li><strong>ATK:</strong> ${escapeHtml(m.attack)}</li>
          <li><strong>DEF:</strong> ${escapeHtml(m.defense)}</li>
          <li><strong>HP:</strong> ${escapeHtml(m.hp)}</li>
        </ul>
      </article>`
    )
    .join('');

  const battleBlock = battle
    ? `
      <section class="battle-results">
        <h2>Battle Results</h2>
        <div class="fighters">
          <div class="fighter">
            <h3>${escapeHtml(battle.a.name)}</h3>
            <p>${escapeHtml(battle.a.species)}</p>
            <p>ATK ${escapeHtml(battle.a.attack)} · DEF ${escapeHtml(battle.a.defense)} · HP ${escapeHtml(battle.a.hp)}</p>
            <p class="score">Total Score: ${escapeHtml(battle.scoreA)}</p>
          </div>
          <div class="fighter">
            <h3>${escapeHtml(battle.b.name)}</h3>
            <p>${escapeHtml(battle.b.species)}</p>
            <p>ATK ${escapeHtml(battle.b.attack)} · DEF ${escapeHtml(battle.b.defense)} · HP ${escapeHtml(battle.b.hp)}</p>
            <p class="score">Total Score: ${escapeHtml(battle.scoreB)}</p>
          </div>
        </div>
        <p class="winner">${escapeHtml(battle.winner)}</p>
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Monster Arena — HW10</title>
  <link rel="stylesheet" href="/hw10/css/hw10.css" />
</head>
<body>
  <main class="arena-container">
    <header class="arena-header">
      <h1>Monster Arena</h1>
      <p>Recruit creatures, retire veterans, and pit two fighters head-to-head.</p>
    </header>

    ${successBanner}
    ${errorBanner}
    ${battleBlock}

    <section class="forms-grid">
      <form class="action-form" action="/hw10/recruit" method="POST">
        <h2>Recruit Monster</h2>
        <label for="recruit-name">Name</label>
        <input id="recruit-name" type="text" name="name" required />

        <label for="recruit-species">Species</label>
        <input id="recruit-species" type="text" name="species" required />

        <label for="recruit-attack">Attack</label>
        <input id="recruit-attack" type="number" name="attack" required />

        <label for="recruit-defense">Defense</label>
        <input id="recruit-defense" type="number" name="defense" required />

        <label for="recruit-hp">HP</label>
        <input id="recruit-hp" type="number" name="hp" required />

        <button type="submit">Recruit</button>
      </form>

      <form class="action-form" action="/hw10/retire" method="POST">
        <h2>Retire Monster</h2>
        <label for="retire-id">Monster ID</label>
        <input id="retire-id" type="number" name="id" required />

        <button type="submit">Retire</button>
      </form>

      <form class="action-form battle-form" action="/hw10/battle" method="POST">
        <h2>Arena Match</h2>
        <p>Pit two random monsters from the active roster against each other.</p>
        <button type="submit">Battle!</button>
      </form>
    </section>

    <section class="roster-section">
      <h2>Active Roster</h2>
      <div class="monster-roster">
        ${rosterCards || '<p>No monsters currently in the arena.</p>'}
      </div>
    </section>
  </main>
</body>
</html>`;
}

router.get('/', (req, res) => {
  const message = req.query.message || null;
  const error = req.query.error || null;

  db.all('SELECT * FROM monsters ORDER BY id', [], (err, rows) => {
    if (err) {
      return res.status(500).send('<p>Database error: ' + escapeHtml(err.message) + '</p>');
    }
    const html = buildPage(rows, message, error, null);
    res.send(html);
  });
});

router.post('/recruit', (req, res) => {
  const { name, species, attack, defense, hp } = req.body;

  db.run(
    'INSERT INTO monsters (name, species, attack, defense, hp) VALUES (?, ?, ?, ?, ?)',
    [name, species, attack, defense, hp],
    function (err) {
      if (err) {
        return res.redirect('/hw10?error=' + encodeURIComponent(err.message));
      }
      res.redirect('/hw10?message=' + encodeURIComponent('Monster recruited!'));
    }
  );
});

router.post('/retire', (req, res) => {
  const { id } = req.body;

  db.run('DELETE FROM monsters WHERE id = ?', [id], function (err) {
    if (err) {
      return res.redirect('/hw10?error=' + encodeURIComponent(err.message));
    }
    if (this.changes === 0) {
      return res.redirect('/hw10?error=' + encodeURIComponent('Monster not found.'));
    }
    res.redirect('/hw10?message=' + encodeURIComponent('Monster retired!'));
  });
});

router.post('/battle', (req, res) => {
  db.all('SELECT * FROM monsters', [], (err, rows) => {
    if (err) {
      return res.redirect('/hw10?error=' + encodeURIComponent(err.message));
    }
    if (rows.length < 2) {
      return res.redirect('/hw10?error=' + encodeURIComponent('Not enough monsters to battle!'));
    }

    const i = Math.floor(Math.random() * rows.length);
    let j;
    do {
      j = Math.floor(Math.random() * rows.length);
    } while (j === i);

    const a = rows[i];
    const b = rows[j];
    const scoreA = a.attack + a.defense + a.hp;
    const scoreB = b.attack + b.defense + b.hp;

    let winner = 'Draw!';
    if (scoreA > scoreB) winner = a.name + ' wins!';
    else if (scoreB > scoreA) winner = b.name + ' wins!';

    const battle = { a, b, scoreA, scoreB, winner };
    const html = buildPage(rows, null, null, battle);
    res.send(html);
  });
});

module.exports = router;
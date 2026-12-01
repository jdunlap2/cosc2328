// HW11 – COSC 2328 – Professor McCurry
// Implemented by: Jessica Dunlap
// hw11-script.js | Monster Arena — AJAX + My Team

// ── 11.8: loadRoster() ──────────────────────────────────────────────────
// Called on page load and after every mutation.
// 
// Steps:
//   1. fetch GET /api/hw11/monsters — include credentials: 'same-origin'
//   2. Parse JSON
//   3. Clear #roster
//   4. For each monster, create a .monster-card div containing:
//        - name (strong), species (em), stats (span)
//        - a ☆/★ team toggle button (.team-btn) with data-id and data-on
//        - a Retire button (.retire-inline-btn) with data-id
//        - if m.onMyTeam, add class 'on-team' to the card
//   5. Update #team-panel with count and names of monsters onMyTeam
//   6. Attach click listeners to all .team-btn buttons:
//        - read data-id and data-on
//        - POST to /api/hw11/team/add or /api/hw11/team/remove
//        - include credentials: 'same-origin'
//        - .then(() => loadRoster())
//   7. Attach click listeners to all .retire-inline-btn buttons:
//        - fetch DELETE /api/hw11/monsters/<id>
//        - include credentials: 'same-origin'
//        - on success: write message to #status, call loadRoster()
//   8. .catch() for network errors
// ──────────────────────────────────────────────────────────────────────
function loadRoster() {
  fetch('/api/hw11/monsters', { credentials: 'same-origin' })
    .then(res => res.json())
    .then(monsters => {
      const roster = document.getElementById('roster');
      roster.innerHTML = '';
      let teamCount  = 0;
      let teamNames  = [];

      monsters.forEach(m => {
        if (m.onMyTeam) {
          teamCount++;
          teamNames.push(m.name);
        }

        const card = document.createElement('div');
        card.className = 'monster-card' + (m.onMyTeam ? ' on-team' : '');
        card.innerHTML = `
          <strong>${m.name}</strong> <em>(${m.species})</em>
          <span>ATK ${m.attack} | DEF ${m.defense} | HP ${m.hp}</span>
          <div class="card-actions">
            <button class="team-btn" data-id="${m.id}" data-on="${m.onMyTeam}">
              ${m.onMyTeam ? '★ Remove' : '☆ Add to Team'}
            </button>
            <button class="retire-inline-btn" data-id="${m.id}">Retire</button>
          </div>
        `;
        roster.appendChild(card);
      });

      // Update the team panel
      const panel = document.getElementById('team-panel');
      panel.innerHTML = teamCount > 0
        ? `<strong>My Team (${teamCount}):</strong> ${teamNames.join(', ')}`
        : '<em>No monsters on your team yet. Click ☆ to add one.</em>';

      // Wire up team toggle buttons
      document.querySelectorAll('.team-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id    = btn.dataset.id;
          const onTeam = btn.dataset.on === 'true';
          const url   = onTeam ? '/api/hw11/team/remove' : '/api/hw11/team/add';
          fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
          })
            .then(() => loadRoster())
            .catch(err => console.error('Team error:', err));
        });
      });

      // Wire up inline retire buttons
      document.querySelectorAll('.retire-inline-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          fetch('/api/hw11/monsters/' + btn.dataset.id, {
            method: 'DELETE',
            credentials: 'same-origin'
          })
            .then(res => res.json())
            .then(data => {
              document.getElementById('status').textContent =
                data.message || data.error || '';
              if (!data.error) loadRoster();
            })
            .catch(err => console.error('Retire error:', err));
        });
      });
    })
    .catch(err => console.error('Load error:', err));
}

loadRoster();



// ── 11.9: Recruit Form Handler ─────────────────────────────────────────
// Attach a 'submit' listener to #recruit-form.
// Steps:
//   1. event.preventDefault()
//   2. new FormData(event.target)
//   3. Object.fromEntries(formData)
//   4. fetch POST /api/hw11/monsters with JSON body
//      - include credentials: 'same-origin'
//   5. Write result.message or result.error to #status
//   6. On success: event.target.reset(), call loadRoster()
//   7. .catch()
// ──────────────────────────────────────────────────────────────────────
document.getElementById('recruit-form').addEventListener('submit', event => {
  event.preventDefault();
  const formData = new FormData(event.target);
  const data     = Object.fromEntries(formData);
  fetch('/api/hw11/monsters', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
    .then(res => res.json())
    .then(result => {
      document.getElementById('status').textContent =
        result.message || result.error || '';
      if (!result.error) {
        event.target.reset();
        loadRoster();
      }
    })
    .catch(err => console.error('Recruit error:', err));
});


// ── 11.9 (retire by ID): Retire Button Handler ─────────────────────────
// Attach a 'click' listener to #retire-btn.
// Steps:
//   1. Read value from #retire-id
//   2. fetch DELETE /api/hw11/monsters/<id>
//      - include credentials: 'same-origin'
//   3. Check response.ok
//   4. Write success/error message to #status
//   5. Only call loadRoster() if response.ok
//   6. .catch()
// ──────────────────────────────────────────────────────────────────────
document.getElementById('retire-btn').addEventListener('click', () => {
  const id = document.getElementById('retire-id').value;
  fetch('/api/hw11/monsters/' + id, {
    method: 'DELETE',
    credentials: 'same-origin'
  })
    .then(res => res.json().then(data => ({ ok: res.ok, data })))
    .then(({ ok, data }) => {
      document.getElementById('status').textContent =
        data.message || data.error || '';
      if (ok) {
        document.getElementById('retire-id').value = '';
        loadRoster();
      }
    })
    .catch(err => console.error('Retire error:', err));
});


// ── 11.10: Clear Team Button ────────────────────────────────────────────
// Attach a 'click' listener to #clear-team-btn.
// fetch POST /api/hw11/team/clear — include credentials: 'same-origin'
// .then(() => loadRoster())
// ──────────────────────────────────────────────────────────────────────
document.getElementById('clear-team-btn').addEventListener('click', () => {
  fetch('/api/hw11/team/clear', {
    method: 'POST',
    credentials: 'same-origin'
  })
    .then(() => loadRoster())
    .catch(err => console.error('Clear error:', err));
});

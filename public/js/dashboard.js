async function initDashboard() {
  const meRes = await fetch('/api/auth/me');
  if (!meRes.ok) {
    window.location.href = 'index.html';
    return;
  }
  const { user } = await meRes.json();
  document.getElementById('userNameDisplay').textContent = `Bonjour, ${user.name}`;
  loadTontines();
}

async function loadTontines() {
  const res = await fetch('/api/dashboard/tontines');
  const { tontines } = await res.json();
  const list = document.getElementById('tontinesList');
  list.innerHTML = '';

  if (!tontines || tontines.length === 0) {
    list.innerHTML = '<p class="text-muted">Aucune tontine pour le moment.</p>';
    return;
  }

  tontines.forEach((t) => {
    list.innerHTML += `
      <div class="col-md-4">
        <div class="card shadow-sm h-100">
          <div class="card-body d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h5 class="card-title mb-0">${t.name}</h5>
                <span class="badge bg-info text-dark">${t.status}</span>
              </div>
              <p class="card-text text-muted mb-1">Cotisation : <strong>${t.amount} MAD</strong></p>
              <p class="card-text text-muted mb-3">Code : <code>${t.inviteCode}</code> | Rôle : ${t.role}</p>
            </div>
            <a href="tontine.html?id=${t.id}" class="btn btn-outline-primary w-100">Ouvrir</a>
          </div>
        </div>
      </div>
    `;
  });
}

document.getElementById('createTontineForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('tontineName').value;
  const amount = document.getElementById('tontineAmount').value;
  const maxMembers = document.getElementById('tontineMaxMembers').value;

  const res = await fetch('/api/dashboard/tontines', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, amount, maxMembers }),
  });

  const data = await res.json();
  if (!res.ok) return alert(data.error);
  e.target.reset();
  loadTontines();
});

document.getElementById('joinTontineForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const inviteCode = document.getElementById('inviteCode').value;

  const res = await fetch('/api/dashboard/tontines/join', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inviteCode }),
  });

  const data = await res.json();
  if (!res.ok) return alert(data.error);
  e.target.reset();
  loadTontines();
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = 'index.html';
});

initDashboard();
const params = new URLSearchParams(window.location.search);
const tontineId = params.get('id');

if (!tontineId) {
  window.location.href = 'dashboard.html';
}

function addLiveMessage(text, timestamp = new Date().toLocaleTimeString()) {
  const feed = document.getElementById('liveFeed');
  const li = document.createElement('li');
  li.className = 'list-group-item small';
  li.innerHTML = `<span class="text-muted">[${timestamp}]</span> ${text}`;
  feed.prepend(li);
}

function initWebSocket() {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  const ws = new WebSocket(`${protocol}://${window.location.host}`);
  const statusBadge = document.getElementById('wsStatus');

  ws.onopen = () => {
    statusBadge.textContent = 'En direct';
    statusBadge.className = 'badge bg-success';
    ws.send(JSON.stringify({ type: 'JOIN_TONTINE', tontineId }));
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.message) {
      addLiveMessage(data.message, data.timestamp);
    }
    loadTontineDetails();
  };

  ws.onclose = () => {
    statusBadge.textContent = 'Déconnecté';
    statusBadge.className = 'badge bg-danger';
  };
}

async function loadTontineDetails() {
  const res = await fetch(`/api/dashboard/tontines/${tontineId}`);
  if (!res.ok) {
    window.location.href = 'dashboard.html';
    return;
  }

  const { tontine, isAdmin, members } = await res.json();

  document.getElementById('tontineTitle').textContent = tontine.name;
  document.getElementById('tontineCodeBadge').textContent = `Code: ${tontine.inviteCode}`;
  document.getElementById('tontineMeta').textContent =
    `Cotisation : ${tontine.amount} MAD | Statut : ${tontine.status} | Tour actuel : ${tontine.currentRound}/${members.length}`;

  const startBtn = document.getElementById('startTontineBtn');
  if (isAdmin && tontine.status === 'PENDING') {
    startBtn.classList.remove('d-none');
  } else {
    startBtn.classList.add('d-none');
  }

  const payBtn = document.getElementById('payBtn');
  payBtn.disabled = tontine.status !== 'ACTIVE';

  const tbody = document.getElementById('membersTableBody');
  tbody.innerHTML = '';

  members.forEach((m) => {
    const isBeneficiary = tontine.status === 'ACTIVE' && m.turnOrder === tontine.currentRound;
    const paidBadge =
      tontine.status === 'PENDING'
        ? '<span class="badge bg-secondary">En attente</span>'
        : m.hasPaid
        ? '<span class="badge bg-success">Payé</span>'
        : '<span class="badge bg-warning text-dark">À payer</span>';

    tbody.innerHTML += `
      <tr class="${isBeneficiary ? 'table-primary' : ''}">
        <td>${m.turnOrder || '-'}</td>
        <td>${m.name} ${isBeneficiary ? '🏆 <strong>(Bénéficiaire)</strong>' : ''}</td>
        <td>${paidBadge}</td>
        <td>${m.role}</td>
      </tr>
    `;
  });
}

document.getElementById('startTontineBtn').addEventListener('click', async () => {
  const res = await fetch(`/api/tours/${tontineId}/start`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok) return alert(data.error);
  loadTontineDetails();
});

document.getElementById('payBtn').addEventListener('click', async () => {
  const methodEl = document.getElementById('paymentMethod');
  const paymentMethod = methodEl ? methodEl.value : 'CASH';

  const res = await fetch(`/api/contributions/${tontineId}/pay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentMethod }),
  });

  const data = await res.json();
  if (!res.ok) return alert(data.error);
  loadTontineDetails();
});

loadTontineDetails();
initWebSocket();
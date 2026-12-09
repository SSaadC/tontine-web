const authAlert = document.getElementById('authAlert');

function showError(msg) {
  authAlert.textContent = msg;
  authAlert.classList.remove('d-none');
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  authAlert.classList.add('d-none');

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) return showError(data.error || 'Erreur de connexion');
  window.location.href = 'dashboard.html';
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  authAlert.classList.add('d-none');

  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;

  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json();
  if (!res.ok) return showError(data.error || 'Erreur d’inscription');
  window.location.href = 'dashboard.html';
});
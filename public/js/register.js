(function () {
  var form = document.getElementById('register-form');
  var errorEl = document.getElementById('error');
  var btn = document.getElementById('submit-btn');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorEl.hidden = true;
    errorEl.textContent = '';

    var username = document.getElementById('username').value.trim();
    var email = document.getElementById('email').value.trim();
    var password = document.getElementById('password').value;

    if (!username || !email || !password) {
      errorEl.textContent = 'Fill in all fields.';
      errorEl.hidden = false;
      return;
    }
    if (password.length < 6) {
      errorEl.textContent = 'Password must be at least 6 characters.';
      errorEl.hidden = false;
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Creating…';

    fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username, email: email, password: password })
    })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (result) {
        if (result.ok) {
          window.location.href = '/login';
          return;
        }
        errorEl.textContent = result.data.message || 'Registration failed.';
        errorEl.hidden = false;
      })
      .catch(function () {
        errorEl.textContent = 'Network error. Try again.';
        errorEl.hidden = false;
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = 'Create account';
      });
  });
})();

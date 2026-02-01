(function () {
  var form = document.getElementById('login-form');
  var errorEl = document.getElementById('error');
  var btn = document.getElementById('submit-btn');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorEl.hidden = true;
    errorEl.textContent = '';

    var email = document.getElementById('email').value.trim();
    var password = document.getElementById('password').value;

    if (!email || !password) {
      errorEl.textContent = 'Email and password required.';
      errorEl.hidden = false;
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Signing in…';

    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (result) {
        if (result.ok) {
          // Store user data and JWT token in localStorage
          localStorage.setItem('userData', JSON.stringify(result.data.user));
          localStorage.setItem('authToken', result.data.token);
          window.location.href = '/';
          return;
        }
        errorEl.textContent = result.data.message || 'Login failed.';
        errorEl.hidden = false;
      })
      .catch(function () {
        errorEl.textContent = 'Network error. Try again.';
        errorEl.hidden = false;
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = 'Sign in';
      });
  });
})();

(function () {
  'use strict';
  function update() {
    var a = document.getElementById('nav-auth');
    if (!a || !window.SuperbugAuth) return;
    if (window.SuperbugAuth.isSignedIn()) { a.textContent = 'My account'; a.href = '/lab.html#account'; }
    else { a.textContent = 'Sign in'; a.href = '/login.html'; }
  }
  document.addEventListener('superbug:auth', update);
  update();
})();

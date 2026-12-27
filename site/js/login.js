(function () {
  'use strict';
  var A = window.SuperbugAuth;
  var $ = function (id) { return document.getElementById(id); };
  var msg = $('auth-msg');
  var busy = false;

  function show(text, kind) {
    msg.hidden = false; msg.textContent = text;
    msg.className = 'notice' + (kind ? ' ' + kind : '');
  }
  function selectTab(which) {
    var up = which === 'up';
    $('tab-in').setAttribute('aria-selected', String(!up));
    $('tab-up').setAttribute('aria-selected', String(up));
    $('form-in').hidden = up; $('form-up').hidden = !up;
    msg.hidden = true;
  }
  $('tab-in').addEventListener('click', function () { selectTab('in'); });
  $('tab-up').addEventListener('click', function () { selectTab('up'); });

  var EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

  function setBusy(form, on) {
    busy = on;
    Array.prototype.forEach.call(form.querySelectorAll('button, input'), function (n) { n.disabled = on; });
  }

  $('form-in').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (busy) return;
    var email = $('in-email').value.trim(), pw = $('in-password').value;
    if (!EMAIL.test(email) || pw.length < 8) { show('Enter your email and password.', 'error'); return; }
    setBusy(this, true); show('Signing in...');
    try {
      await A.signIn(email, pw);
      location.assign('/lab.html');
    } catch (err) {
      show(/invalid/i.test(err.message) ? 'Email or password is incorrect.' : err.message, 'error');
    } finally { setBusy(this, false); $('in-password').value = ''; }
  });

  $('form-up').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (busy) return;
    var email = $('up-email').value.trim(), pw = $('up-password').value;
    if (!EMAIL.test(email)) { show('Enter a valid email address.', 'error'); return; }
    if (pw.length < 10 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) {
      show('Use at least 10 characters, including a letter and a number.', 'error'); return;
    }
    setBusy(this, true); show('Creating your account...');
    try {
      var r = await A.signUp(email, pw);
      if (r.signedIn) { location.assign('/lab.html'); return; }
      show('Check your inbox and click the confirmation link, then sign in here.', 'ok');
      selectTab('in'); msg.hidden = false;
    } catch (err) {
      show(err.message, 'error');
    } finally { setBusy(this, false); $('up-password').value = ''; }
  });

  if (!A || !A.configured) {
    $('not-configured').hidden = false;
    Array.prototype.forEach.call(document.querySelectorAll('form input, form button'), function (n) { n.disabled = true; });
    return;
  }
  A.handleRedirect().then(function (ok) {
    if (ok) { show('Email confirmed. You are signed in.', 'ok'); setTimeout(function () { location.assign('/lab.html'); }, 800); }
    else if (A.isSignedIn()) { show('You are already signed in. Go to your lab notebook.', 'ok'); }
  }).catch(function (err) { show(err.message, 'error'); });
})();

/* Minimal Supabase Auth + REST client (no third-party code).
 * Session lives in sessionStorage only (cleared when the tab closes), no cookies. */
(function () {
  'use strict';
  var cfg = window.SUPERBUG_CONFIG || {};
  var configured = /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(cfg.supabaseUrl || '') &&
    typeof cfg.supabaseKey === 'string' && cfg.supabaseKey.length > 20 && cfg.supabaseKey.indexOf('YOUR_') !== 0;
  var KEY = 'superbug.session';

  function readSession() {
    try {
      var s = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      return s && typeof s.access_token === 'string' ? s : null;
    } catch (e) { return null; }
  }
  function writeSession(d) {
    var expiresAt = d.expires_at || (Math.floor(Date.now() / 1000) + (Number(d.expires_in) || 3600));
    var s = {
      access_token: d.access_token, refresh_token: d.refresh_token, expires_at: expiresAt,
      user: d.user ? { id: d.user.id, email: d.user.email } : null
    };
    sessionStorage.setItem(KEY, JSON.stringify(s));
    notify();
    return s;
  }
  function clearSession() { sessionStorage.removeItem(KEY); notify(); }
  function notify() { document.dispatchEvent(new CustomEvent('superbug:auth')); }

  async function request(path, opts) {
    if (!configured) throw new Error('Sign-in is not configured yet.');
    opts = opts || {};
    var headers = { apikey: cfg.supabaseKey, 'Content-Type': 'application/json' };
    if (opts.token) headers.Authorization = 'Bearer ' + opts.token;
    if (opts.prefer) headers.Prefer = opts.prefer;
    var res = await fetch(cfg.supabaseUrl + path, {
      method: opts.method || 'GET', headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', mode: 'cors'
    });
    var text = await res.text();
    var data = null;
    if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }
    if (!res.ok) {
      var msg = data && (data.msg || data.error_description || data.message || data.error);
      if (res.status === 429) msg = 'Too many attempts. Please wait a minute and try again.';
      throw new Error(typeof msg === 'string' ? msg : 'Request failed (' + res.status + ').');
    }
    return data;
  }

  async function validToken() {
    var s = readSession();
    if (!s) return null;
    if (Date.now() / 1000 < s.expires_at - 60) return s.access_token;
    try {
      var d = await request('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } });
      return writeSession(d).access_token;
    } catch (e) { clearSession(); return null; }
  }
  async function needToken() {
    var t = await validToken();
    if (!t) throw new Error('Your session has ended. Please sign in again.');
    return t;
  }

  var api = {
    configured: configured,
    isSignedIn: function () { return !!readSession(); },
    user: function () { var s = readSession(); return s && s.user; },

    signUp: async function (email, password) {
      var redirect = encodeURIComponent(location.origin + '/login.html');
      var d = await request('/auth/v1/signup?redirect_to=' + redirect, { method: 'POST', body: { email: email, password: password } });
      if (d && d.access_token) { writeSession(d); return { signedIn: true }; }
      return { signedIn: false };
    },
    signIn: async function (email, password) {
      var d = await request('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email, password: password } });
      writeSession(d);
    },
    signOut: async function () {
      var s = readSession();
      if (s) { try { await request('/auth/v1/logout', { method: 'POST', token: s.access_token }); } catch (e) { /* ignore */ } }
      clearSession();
    },
    /* Email-confirmation links return tokens in the URL fragment. */
    handleRedirect: async function () {
      if (!location.hash || location.hash.length < 2) return null;
      var h = new URLSearchParams(location.hash.slice(1));
      history.replaceState(null, '', location.pathname + location.search);
      if (h.get('error_description')) throw new Error(h.get('error_description'));
      var at = h.get('access_token'), rt = h.get('refresh_token');
      if (!at || !rt || !configured) return null;
      var user = await request('/auth/v1/user', { token: at });
      writeSession({ access_token: at, refresh_token: rt, expires_in: h.get('expires_in'), expires_at: Number(h.get('expires_at')) || undefined, user: user });
      return true;
    },

    listExperiments: async function () {
      var t = await needToken();
      return request('/rest/v1/experiments?select=id,name,note,params,results,created_at&order=created_at.desc&limit=100', { token: t });
    },
    saveExperiment: async function (exp) {
      var t = await needToken();
      return request('/rest/v1/experiments', { method: 'POST', token: t, prefer: 'return=minimal',
        body: { name: String(exp.name).slice(0, 80), note: String(exp.note || '').slice(0, 280), params: exp.params, results: exp.results } });
    },
    deleteExperiment: async function (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Invalid id.');
      var t = await needToken();
      return request('/rest/v1/experiments?id=eq.' + encodeURIComponent(id), { method: 'DELETE', token: t, prefer: 'return=minimal' });
    },
    deleteAccount: async function () {
      var t = await needToken();
      await request('/rest/v1/rpc/delete_my_account', { method: 'POST', token: t, body: {} });
      clearSession();
    }
  };
  window.SuperbugAuth = api;
})();

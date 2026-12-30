/* Shared password screen for Counsellor tools.
   Add to a page's <head>, right after <meta charset>:
     <script src="../shared/gate.js" data-gate="team"></script>
   data-gate="manager" asks for the manager password instead.

   Honest limits: this site is static and its repository is public, so this
   screen only keeps casual visitors out (someone who sees a link on a screen
   share, a search engine). Anyone who opens the repository on GitHub, or the
   data files by their full address, can still read them.

   To set or change the passwords: open shared/set-password.html, type them,
   and paste the line it gives you into GATE below (or send it to Claude).
   Passwords are never stored here, only a slow salted hash (PBKDF2). With no
   entry for a level, that level has no password screen. */
(function () {
  'use strict';
  var GATE = {
    // Password screen off since 2026-12-30. To switch it back on, add a new code from set-password.html:
    // team: { salt: '...', hash: '...' },
    // manager: { salt: '...', hash: '...' }   (with none, manager pages ask for the team password)
  };
  var ITER = 250000, DAYS = 30;
  var me = document.currentScript;
  var level = (me && me.getAttribute('data-gate')) || 'team';
  var cfg = GATE[level] || (level === 'manager' ? GATE.team : null);
  if (!cfg || !window.crypto || !crypto.subtle) return;
  var KEY = 'cvGate_' + (GATE[level] ? level : 'team');
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.h === cfg.hash && saved.until > Date.now()) return;
  } catch (e) {}

  var css = document.createElement('style');
  css.textContent = 'html.cv-locked body>*:not(#cv-gate){display:none!important}' +
    '#cv-gate{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:#0b1430;color:#eef2ff;font:16px/1.5 Montserrat,system-ui,sans-serif;padding:20px}' +
    '#cv-gate form{width:min(380px,100%);background:#13204a;border:1px solid #2a3970;border-radius:16px;padding:24px;display:grid;gap:12px}' +
    '#cv-gate h1{margin:0;font:italic 600 26px/1.2 "Playfair Display",Georgia,serif}' +
    '#cv-gate p{margin:0;color:#a9b4d6;font-size:14px}' +
    '#cv-gate input{font:inherit;color:inherit;background:#0b1430;border:1px solid #2a3970;border-radius:10px;padding:10px 12px}' +
    '#cv-gate button{font:inherit;font-weight:700;border:0;border-radius:999px;padding:10px 16px;background:#1044E9;color:#fff;cursor:pointer}' +
    '#cv-gate input:focus-visible,#cv-gate button:focus-visible{outline:2px solid #16DDB6;outline-offset:2px}' +
    '#cv-gate .err{color:#ff8a75;min-height:1.2em}';
  document.head.appendChild(css);
  document.documentElement.classList.add('cv-locked');

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function unhex(s) { var a = new Uint8Array(s.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(s.substr(i * 2, 2), 16); return a; }
  function derive(pw, salt) {
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unhex(salt), iterations: ITER, hash: 'SHA-256' }, k, 256); })
      .then(hex);
  }

  function show() {
    var box = document.createElement('div');
    box.id = 'cv-gate';
    box.innerHTML = '<form autocomplete="on"><h1>' + (level === 'manager' ? 'Manager dashboard' : 'Counsellor tools') + '</h1>' +
      '<p>' + (level === 'manager' ? 'Enter the manager password.' : 'Enter the team password to open the tools.') + '</p>' +
      '<input type="password" id="cv-gate-pw" autocomplete="current-password" aria-label="Password" required>' +
      '<button type="submit">Open</button><p class="err" role="alert" id="cv-gate-err"></p></form>';
    document.body.appendChild(box);
    var input = box.querySelector('input'), err = box.querySelector('.err'), btn = box.querySelector('button');
    input.focus();
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      btn.disabled = true; err.textContent = 'Checking...';
      derive(input.value, cfg.salt).then(function (h) {
        if (h === cfg.hash) {
          try { localStorage.setItem(KEY, JSON.stringify({ h: cfg.hash, until: Date.now() + DAYS * 864e5 })); } catch (x) {}
          document.documentElement.classList.remove('cv-locked');
          box.remove();
        } else { err.textContent = 'That password is not right.'; input.select(); }
        btn.disabled = false;
      }, function () { err.textContent = 'This browser could not check the password.'; btn.disabled = false; });
    });
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();

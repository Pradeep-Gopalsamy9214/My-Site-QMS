// LPA audit screen: works without this file. With it, a Fail opens its note
// box in place, notes are kept on the device while typed, large photos are
// made smaller before they are sent, and an answer given without a connection
// is kept on the device and sent when the connection is back.
(function () {
  'use strict';
  var floor = document.getElementById('lpa-floor');
  if (!floor) return;
  var audit = floor.getAttribute('data-audit') || '';
  var net = document.getElementById('lpa-net');
  var form = document.getElementById('ansform');
  var KEY = 'lpa-outbox';

  function store() { try { return window.localStorage; } catch (e) { return null; } }
  function outbox() { var s = store(); if (!s) return []; try { return JSON.parse(s.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function keep(list) { var s = store(); if (s) { try { s.setItem(KEY, JSON.stringify(list)); } catch (e) { /* full */ } } }
  function say(msg) { if (!net) return; net.textContent = msg || ''; net.hidden = !msg; }
  function plural(n) { return n === 1 ? '1 answer is' : n + ' answers are'; }
  function status() {
    var n = outbox().length;
    if (!navigator.onLine) say('No connection. ' + (n ? plural(n) + ' kept on this device and will be sent when the connection is back.' : 'Answers you give now are kept on this device and sent when the connection is back.'));
    else if (n) say(plural(n) + ' waiting to be sent.');
    else say('');
  }

  var sending = false;
  function flush() {
    if (sending || !navigator.onLine) { status(); return; }
    var list = outbox();
    if (!list.length) { status(); return; }
    sending = true;
    var item = list[0];
    var fd = new FormData();
    Object.keys(item.fields).forEach(function (k) { fd.append(k, item.fields[k]); });
    fetch(item.action, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function () {
      var l = outbox(); l.shift(); keep(l); sending = false;
      if (!l.length) { say('Answers sent.'); if (item.audit === audit) window.location.reload(); } else flush();
    }).catch(function () { sending = false; status(); });
  }
  window.addEventListener('online', flush);
  window.addEventListener('offline', status);
  flush();

  if (!form) return;
  var q = form.getAttribute('data-q') || '0';
  var dkey = 'lpa-draft:' + audit + ':' + q;
  var note = document.getElementById('finding');
  var failbox = document.getElementById('failbox');
  var failbtn = document.getElementById('failbtn');
  var s = store();
  if (note && s) {
    var d = s.getItem(dkey);
    if (d && !note.value) note.value = d;
    note.addEventListener('input', function () { try { s.setItem(dkey, note.value); } catch (e) { /* full */ } });
  }
  if (failbtn && failbox) {
    failbtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      failbox.hidden = false;
      failbtn.setAttribute('aria-current', 'true');
      if (note) note.focus();
    });
  }

  // Photos larger than this are scaled down to 2000 pixels before sending.
  var BIG = 1500000, EDGE = 2000;
  function shrink(file) {
    if (!file || file.size < BIG || !window.createImageBitmap || !/^image\/(jpeg|png|webp)$/.test(file.type)) return Promise.resolve(null);
    return createImageBitmap(file).then(function (img) {
      var k = Math.min(1, EDGE / Math.max(img.width, img.height));
      var c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return new Promise(function (res) { c.toBlob(function (b) { res(b); }, 'image/jpeg', 0.82); });
    }).catch(function () { return null; });
  }

  var busy = false;
  form.addEventListener('submit', function (ev) {
    if (form.getAttribute('data-native') === '1') return;
    ev.preventDefault();
    if (busy) return;
    busy = true;
    var btn = ev.submitter;
    var a = btn && btn.name === 'a' ? btn.value : '';
    var fd = new FormData(form);
    fd.set('a', a);
    var input = form.querySelector('input[type=file]');
    var file = input && input.files && input.files.length ? input.files[0] : null;
    say(file ? 'Sending the answer and the photo...' : 'Saving...');
    shrink(file).then(function (small) {
      if (small) fd.set('photo', small, (file.name.replace(/\.[^.]*$/, '') || 'photo') + '.jpg');
      return fetch(form.action, { method: 'POST', body: fd, credentials: 'same-origin' });
    }).then(function (r) {
      if (s) s.removeItem(dkey);
      if (r.redirected) { window.location.assign(r.url); return; }
      // Something to show (for example a missing note): let the browser send it the usual way.
      var h = document.createElement('input'); h.type = 'hidden'; h.name = 'a'; h.value = a; form.appendChild(h);
      form.setAttribute('data-native', '1');
      form.submit();
    }).catch(function () {
      busy = false;
      if (file) { say('No connection: the photo could not be sent. Your answer is not saved yet. Try again when the connection is back.'); return; }
      var fields = {};
      ['csrf', 'i', 'note'].forEach(function (k) { var v = fd.get(k); if (v !== null) fields[k] = v; });
      fields.a = a;
      var list = outbox(); list.push({ audit: audit, action: form.action, fields: fields }); keep(list);
      status();
    });
  });
})();

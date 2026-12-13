// Static preview: forms and buttons do not save anything.
// The AI assist panel cannot search a static copy: say so instead of asking the server.
document.addEventListener('submit', function (e) {
  var f = e.target;
  if (!f.classList || !f.classList.contains('aiform')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  var log = f.parentNode.querySelector('.ailog'); var box = f.querySelector('textarea');
  if (!log) return;
  var me = document.createElement('div'); me.className = 'aimsg aime'; me.textContent = box.value || '(empty)'; log.appendChild(me);
  var bot = document.createElement('div'); bot.className = 'aimsg aibot';
  bot.textContent = 'This preview has sample pages only, so the assistant cannot search here. On the running site it answers from what your role can open: records, documents, templates, guides and your own work.';
  log.appendChild(bot); box.value = ''; log.scrollTop = log.scrollHeight;
}, true);
document.addEventListener('submit', function (e) {
  e.preventDefault();
  var t = document.createElement('div'); t.className = 'snap-toast'; t.setAttribute('role', 'status');
  t.textContent = 'This is a read-only preview. Nothing was saved.';
  document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3000);
}, true);

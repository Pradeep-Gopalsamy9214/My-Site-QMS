// Static preview: forms and buttons do not save anything.
document.addEventListener('submit', function (e) {
  e.preventDefault();
  var t = document.createElement('div'); t.className = 'snap-toast'; t.setAttribute('role', 'status');
  t.textContent = 'This is a read-only preview. Nothing was saved.';
  document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3000);
}, true);

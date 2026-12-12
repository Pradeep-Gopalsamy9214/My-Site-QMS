// Back link: returns to the page you came from inside the site. It keeps a short
// list of pages opened in this tab (sessionStorage, this tab only) and goes back
// with a fresh GET, so a form is never sent twice. Without JavaScript, or with no
// earlier page, the link opens the menu's main page (its href, set by the server).
(function () {
  var KEY = 'qmsBack', MAX = 30;
  var main = document.querySelector('main.main');
  var here = location.pathname + location.search;
  var list = [];
  try { list = JSON.parse(sessionStorage.getItem(KEY) || '[]'); if (!Array.isArray(list)) list = []; } catch (e) { list = []; }
  list = list.filter(function (u) { return typeof u === 'string' && u.charAt(0) === '/' && u.charAt(1) !== '/'; });
  if (main && main.getAttribute('data-get') === '1') {
    var top = list[list.length - 1];
    if (top !== here) {
      if (list.length > 1 && list[list.length - 2] === here) list.pop(); else list.push(here);
    }
    if (list.length > MAX) list = list.slice(list.length - MAX);
    try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage full or off: the plain link still works */ }
  }
  var prev = null;
  for (var i = list.length - 1; i >= 0; i--) { if (list[i] !== here) { prev = list[i]; break; } }
  var link = document.querySelector('a[data-back]');
  if (!link || !prev || prev === '/signin') return;
  var text = link.querySelector('.backtext');
  if (text) text.textContent = 'Back';
  link.setAttribute('href', prev);
  link.addEventListener('click', function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return;
    ev.preventDefault();
    var j = list.lastIndexOf(prev);
    if (j >= 0) list = list.slice(0, j + 1);
    try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
    location.href = prev;
  });
})();

// Upload results: the Preview button opens that document's preview and scrolls to it.
// Without JavaScript the button still jumps to the preview section, where
// "Show or hide the preview" opens it.
(function () {
  function open(id) {
    var d = document.getElementById(id);
    if (!d) return;
    d.open = true;
    var sec = d.closest('section');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[data-pv]') : null;
    if (!a) return;
    ev.preventDefault();
    open(a.getAttribute('data-pv'));
    if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
  });
  if (location.hash.indexOf('#pvsec-') === 0) open('pvd-' + location.hash.slice(7));
})();

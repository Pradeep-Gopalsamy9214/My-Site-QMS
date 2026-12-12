// Root cause method chooser: show only the fields of the chosen method.
// Without JavaScript every method is shown and the server keeps all of them.
(function () {
  'use strict';
  var sel = document.getElementById('rcamethod');
  if (!sel) return;
  var sets = document.querySelectorAll('fieldset[data-method]');
  function apply() {
    sets.forEach(function (f) { f.hidden = sel.value !== '' && f.getAttribute('data-method') !== sel.value; if (sel.value === '') f.hidden = true; });
  }
  sel.addEventListener('change', apply);
  apply();
})();

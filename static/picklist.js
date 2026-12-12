// Dependent picklists: a select with data-parent shows only the options that
// belong to the value chosen in its parent field. Options carry data-for, a JSON
// list of parent values; options without it belong to every value. Without
// JavaScript every option is shown and the server checks the combination.
(function () {
  'use strict';
  function parentsOf(opt) {
    var raw = opt.getAttribute('data-for');
    if (!raw) return null;
    try { var v = JSON.parse(raw); return Array.isArray(v) ? v.map(String) : null; } catch (e) { return null; }
  }
  function wire(child) {
    var parent = document.getElementById(child.getAttribute('data-parent'));
    if (!parent) return;
    var all = Array.prototype.slice.call(child.options).map(function (o) { return { el: o, parents: parentsOf(o) }; });
    function apply() {
      var pv = parent.value;
      var keep = child.value;
      while (child.options.length) child.remove(0);
      var still = false;
      all.forEach(function (x) {
        var fits = x.el.value === '' || x.parents === null || x.parents.indexOf(pv) >= 0;
        if (fits) { child.add(x.el); if (x.el.value === keep) still = true; }
      });
      child.value = still ? keep : '';
    }
    parent.addEventListener('change', apply);
    apply();
  }
  document.querySelectorAll('select[data-parent]').forEach(wire);
}());

// New document: with coded numbers, show the number the document will get as
// soon as the plant, department and document type are chosen in any form.
// Without JavaScript the "Show the number" button does the same.
(function () {
  'use strict';
  var out = document.getElementById('docnum');
  if (!out || !window.fetch) return;
  function pick(form, names) {
    for (var i = 0; i < names.length; i++) { var el = form.elements.namedItem(names[i]); if (el && el.value !== undefined) return el.value; }
    return '';
  }
  function update(form) {
    var q = new URLSearchParams();
    q.set('plant', pick(form, ['plant']));
    q.set('dept', pick(form, ['department', 'dept']));
    q.set('type', pick(form, ['doc_type', 'type']));
    fetch('/library/next-number?' + q.toString(), { credentials: 'same-origin', headers: { 'Accept': 'text/plain' } })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (t) { if (t) out.textContent = /^[A-Z0-9-]+$/.test(t) ? 'Document number ' + t + '.' : t; })
      .catch(function () {});
  }
  document.querySelectorAll('form[data-docnum]').forEach(function (form) {
    form.addEventListener('change', function (e) {
      var n = e.target && e.target.name;
      if (n === 'plant' || n === 'department' || n === 'dept' || n === 'doc_type' || n === 'type') update(form);
    });
  });
}());

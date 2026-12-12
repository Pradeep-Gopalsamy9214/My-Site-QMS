// In-page preview: a button that makes the PDF preview taller or back to normal.
// Without JavaScript the preview works the same, at its normal size.
(function () {
  document.querySelectorAll('iframe.pvframe').forEach(function (f) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn sm';
    b.textContent = 'Larger preview';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      var big = f.classList.toggle('pvbig');
      b.textContent = big ? 'Smaller preview' : 'Larger preview';
      b.setAttribute('aria-pressed', big ? 'true' : 'false');
    });
    var p = document.createElement('div');
    p.className = 'row g8';
    p.appendChild(b);
    f.parentNode.insertBefore(p, f.nextSibling);
  });
})();

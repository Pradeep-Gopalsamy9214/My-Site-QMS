/* Ctrl+K (or Cmd+K) opens "Search or start anything". On that page, the arrow keys move through the results. */
(function(){
  document.addEventListener("keydown", function(ev){
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && String(ev.key).toLowerCase() === "k") {
      var inp = document.getElementById("pal-in");
      ev.preventDefault();
      if (inp) { inp.focus(); inp.select(); } else { window.location.href = "/go"; }
    }
  });
  var list = document.getElementById("pal-list"), inp = document.getElementById("pal-in");
  if (!list || !inp) return;
  function items(){ return Array.prototype.slice.call(list.querySelectorAll("a.pal-item")); }
  document.addEventListener("keydown", function(ev){
    var all = items(), i = all.indexOf(document.activeElement);
    if (ev.key === "ArrowDown") { ev.preventDefault(); if (all.length) all[(i + 1) % all.length].focus(); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); if (all.length) { if (i <= 0) inp.focus(); else all[i - 1].focus(); } }
    else if (ev.key === "Escape") { if (window.history.length > 1) window.history.back(); }
  });
})();

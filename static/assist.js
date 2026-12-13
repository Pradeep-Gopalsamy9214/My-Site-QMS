// AI assist panel: the round button opens a small chat panel; questions are
// posted to /assist/ask with the page's CSRF token. Answers are shown with
// textContent only, and only links inside this site are made clickable.
// Without JavaScript the button opens the /assist page instead.
(function () {
  "use strict";
  var opener = Array.prototype.slice.call(document.querySelectorAll("[data-assist]"));
  var panel = document.getElementById("aipanel");
  if (!opener.length || !panel) return;
  var fab = opener[0];
  var log = panel.querySelector(".ailog");
  var form = panel.querySelector(".aiform");
  var box = panel.querySelector("textarea");
  var busy = false;

  function open(state) {
    panel.hidden = !state;
    opener.forEach(function (o) { o.setAttribute("aria-expanded", state ? "true" : "false"); o.classList.toggle("on", state && o === fab); });
    if (state) { box.focus(); } else { fab.focus(); }
  }
  opener.forEach(function (o) {
    o.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // new tab: the full page
      e.preventDefault();
      var same = o === fab;
      fab = o;
      open(panel.hidden || !same);
    });
  });
  panel.querySelector("[data-aiclose]").addEventListener("click", function () { open(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) open(false); });

  function safe(h) { return typeof h === "string" && h.charAt(0) === "/" && h.charAt(1) !== "/" && h.indexOf("\\") < 0; }

  function add(cls, text) {
    var p = document.createElement("div");
    p.className = "aimsg " + cls;
    String(text || "").split("\n").forEach(function (line, i) {
      if (i) p.appendChild(document.createElement("br"));
      p.appendChild(document.createTextNode(line));
    });
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  function links(list) {
    if (!list || !list.length) return;
    var ul = document.createElement("ul");
    ul.className = "ailinks";
    list.forEach(function (l) {
      if (!safe(l.href)) return;
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = l.href;
      var k = document.createElement("span");
      k.className = "aikind";
      k.textContent = l.kind || "";
      a.appendChild(k);
      a.appendChild(document.createTextNode(l.label || l.href));
      li.appendChild(a);
      ul.appendChild(li);
    });
    log.appendChild(ul);
    log.scrollTop = log.scrollHeight;
  }

  box.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.submit(); }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = box.value.trim();
    if (!q || busy) return;
    busy = true;
    add("aime", q);
    box.value = "";
    var wait = add("aibot aiwait", "Looking…");
    var body = new URLSearchParams(new FormData(form));
    body.set("q", q);
    fetch("/assist/ask", { method: "POST", body: body, credentials: "same-origin", headers: { "Accept": "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (a) { wait.remove(); add("aibot", a.text); links(a.links); })
      .catch(function () {
        wait.remove();
        add("aibot", "The assistant could not answer here. Open the full assistant page and try again.");
        links([{ href: "/assist", label: "Open AI assist", kind: "Page" }]);
      })
      .then(function () { busy = false; box.focus(); });
  });
})();

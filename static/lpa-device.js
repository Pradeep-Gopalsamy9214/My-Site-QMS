// Device check: reports screen, camera input, connection and storage, and fills the form sent to IT.
(function () {
  'use strict';
  if (!document.getElementById('devcheck')) return;
  function put(id, text) { var e = document.getElementById(id); if (e) e.textContent = text; }
  function val(id, text) { var e = document.getElementById(id); if (e) e.value = text; }
  var dpr = window.devicePixelRatio || 1;
  var screenText = window.screen.width + ' by ' + window.screen.height + ' points, window ' + window.innerWidth + ' by ' + window.innerHeight +
    ', pixel ratio ' + dpr + (navigator.maxTouchPoints > 0 ? ', touch screen' : ', no touch screen');
  put('r-screen', screenText); val('f-screen', screenText);

  var i = document.createElement('input'); i.type = 'file';
  var capture = 'capture' in i;
  var media = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  var cam = capture ? 'Yes: the photo button opens the camera directly' : (media ? 'Partly: photos can be chosen, the camera may not open directly' : 'Photos can be chosen from files only');
  put('r-camera', cam); val('f-camera', cam);

  function conn() {
    var c = navigator.connection || {};
    var t = navigator.onLine ? 'Online' : 'Offline';
    if (c.effectiveType) t += ', about ' + c.effectiveType.toUpperCase();
    if (c.downlink) t += ', ' + c.downlink + ' Mbps';
    if (c.saveData) t += ', data saver on';
    put('r-conn', t); val('f-conn', t);
  }
  conn();
  window.addEventListener('online', conn); window.addEventListener('offline', conn);
  if (navigator.connection && navigator.connection.addEventListener) navigator.connection.addEventListener('change', conn);

  var store = 'No: answers given without a connection cannot be kept';
  try { localStorage.setItem('lpa-test', '1'); localStorage.removeItem('lpa-test'); store = 'Yes'; } catch (e) { /* private mode */ }
  put('r-store', store);

  var tc = document.getElementById('trycam');
  if (tc) tc.addEventListener('change', function () {
    var f = tc.files && tc.files[0];
    if (!f) return;
    var msg = 'Got a ' + (f.type || 'file') + ' of ' + Math.round(f.size / 1024) + ' KB. The camera works.';
    put('r-try', msg);
    val('f-camera', cam + '. Test photo: ' + (f.type || 'unknown type') + ', ' + Math.round(f.size / 1024) + ' KB');
  });
})();

// What Mind Over Memo left at this old address: offer a copy (when it isn't locked with a passcode), then erase it.
// Touches only Mind Over Memo's own storage: numdrill* keys, the mindovermemo IndexedDB (photos), and mom- caches.
// Other sites at this address share the same storage, so nothing else is read or removed.
(function () {
  'use strict';
  var box = document.getElementById('left');
  if (!box) return;
  var keys = [];
  try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('numdrill') === 0) keys.push(k); } } catch (e) { return; }
  if (!keys.length) return;

  // A copy the new address opens with Load file (the same shape as the app's own backup file).
  var copy = null;
  try {
    var raw = localStorage.getItem('numdrill.v2');
    var d = raw && raw.indexOf('NDV3:') !== 0 ? JSON.parse(raw) : null;
    if (d && Array.isArray(d.people) && d.people.length) {
      var b = { app: 'numdrill', v: 2, people: d.people, labels: Array.isArray(d.labels) ? d.labels : [] };
      ['groups', 'playlists', 'sotd'].forEach(function (f) { if (Array.isArray(d[f]) && d[f].length) b[f] = d[f]; });
      if (d.me) b.me = d.me;
      if (d.shares) b.shares = d.shares;
      copy = JSON.stringify(b);
    }
  } catch (e) { copy = null; }
  var locked = false;
  try { var r2 = localStorage.getItem('numdrill.v2'); locked = !!(r2 && r2.indexOf('NDV3:') === 0); } catch (e) {}

  var msg = document.getElementById('leftmsg');
  var save = document.getElementById('save');
  var erase = document.getElementById('erase');
  var note = document.getElementById('leftnote');
  box.hidden = false;
  if (copy) save.hidden = false;
  if (locked) note.textContent = 'It’s locked with your passcode, so a copy can’t be saved from this page.';

  save.addEventListener('click', function () {
    var name = 'mind-over-memo-backup.txt';
    var file = null;
    try { file = new File([copy], name, { type: 'text/plain' }); } catch (e) {}
    var touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (file && touch && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: name }).then(function () { done('Shared ' + name + '. Open the new address and use Load file.'); }).catch(function () {});
      return;
    }
    var url = URL.createObjectURL(new Blob([copy], { type: 'text/plain' }));
    var a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    done('Saved ' + name + '. Open the new address and use Load file.');
  });
  function done(t) { note.textContent = t; }

  var armed = false, timer = 0;
  erase.addEventListener('click', function () {
    if (!armed) {
      armed = true;
      erase.textContent = 'Tap again to erase';
      erase.classList.add('armed');
      clearTimeout(timer);
      timer = setTimeout(function () { armed = false; erase.textContent = 'Erase it from this address'; erase.classList.remove('armed'); }, 5000);
      return;
    }
    clearTimeout(timer);
    erase.disabled = true;
    keys.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    var jobs = [];
    if (window.indexedDB) jobs.push(new Promise(function (res) { try { var q = indexedDB.deleteDatabase('mindovermemo'); q.onsuccess = q.onerror = q.onblocked = function () { res(); }; } catch (e) { res(); } }));
    if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('mom-') === 0; }).map(function (k) { return caches.delete(k); })); }).catch(function () {}));
    Promise.all(jobs).then(function () {
      save.hidden = true; erase.hidden = true;
      msg.textContent = 'Erased from this address.';
      note.textContent = '';
    });
  });
})();

/* LMS prototype – Work in progress guard (DISC-565). Source file, loaded in the <head> of every LMS page (before any other script).
   Same rule as the LOS (DISC-552): a click on anything that looks clickable (link, button, menu item or an element with the hand cursor,
   e.g. a filter icon) but has no action of its own – no click listener, no onclick, no real href, not a form control – opens
   wip.html (Work in progress) with the name of the item and the page. */
(function () {
  var add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opt) {
    if (/^(click|mousedown|mouseup|pointerdown|pointerup|touchstart|touchend)$/.test(type) && this instanceof Element) this.__lmsClick = 1;   // DISC-579: any press listener counts as an action
    return add.call(this, type, fn, opt);
  };
  function pointer(n) { try { return getComputedStyle(n).cursor === 'pointer'; } catch (e) { return false; } }
  // on window, so every page handler (also those on document) has run first
  window.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button) return;
    var t = e.target; if (!(t instanceof Element) || t.closest('#rv-root, .rv-mark, [data-tip]')) return;   // [data-tip] = hover help (ⓘ), not an action
    var el = t.closest('a, button, [role="button"], .btn');
    if (!el) { for (var p = t, i = 0; p && i < 3 && p !== document.body; p = p.parentElement, i++) if (pointer(p)) { el = p; break; } }
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    for (var n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      if (n.__lmsClick || n.onclick) return;
      if (n.matches('input, select, textarea, label, summary, details, option')) return;
      if (n.matches('button[type="submit"], button:not([type]), input[type="submit"]') && n.form) return;   // DISC-579: a submit button inside a form submits it (e.g. LMS Login – Send OTP)
      if (n.tagName === 'A') { var h = n.getAttribute('href'); if (h && h !== '#' && !/^javascript:/i.test(h)) return; }
    }
    e.preventDefault();
    var name = (el.textContent || el.getAttribute('aria-label') || el.title || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    if (!name) { var th = el.closest('th'); name = th ? th.textContent.trim().replace(/\s+/g, ' ') + ' – filter' : 'This item'; }
    var page = (document.title || '').replace(/^LMS\s*[–-]\s*/, '');
    location.href = 'wip.html?p=' + encodeURIComponent(page + ' – ' + name);
  });
})();

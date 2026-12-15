/* LOS API log – the log reader (DISC-636). Source file.
   "View log" on los-api.html opens the log here instead of on a separate page, so the table stays behind it.
   Three views, as the full JSON / log viewer has: Tree, Formatted and Raw.

   A log is rarely clean JSON: the useful part is often a whole document carried inside a string –
   "body": "{\"status\":\"VERIFIED\"}" – which reads as one escaped line. Any string that is itself valid
   JSON is parsed and shown as real structure, to any depth, and the panel says how many were unwrapped.
   Classes use the api- prefix (DISC-626: a new global class must carry a prefix nothing else uses). */
(function () {
  var LOGS = window.API_LOG || [];
  if (!LOGS.length) return;

  var esc = function (s) {
    return String(s).replace(/[&<>]/g, function (c) { return c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'; });
  };
  var typeOf = function (v) {
    return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'object' ? 'object' : typeof v;
  };

  /* ---- JSON carried inside a string ---- */
  var unwrapped = 0;
  function looksJson(s) {
    if (typeof s !== 'string' || s.length < 2) return false;
    var t = s.trim(), a = t.charAt(0), b = t.charAt(t.length - 1);
    return (a === '{' && b === '}') || (a === '[' && b === ']');
  }
  function deep(v, d) {
    d = d || 0;
    if (d > 12) return v;
    if (Array.isArray(v)) return v.map(function (x) { return deep(x, d + 1); });
    if (v && typeof v === 'object') {
      var o = {};
      for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) o[k] = deep(v[k], d + 1);
      return o;
    }
    if (looksJson(v)) {
      try { var p = JSON.parse(v); if (p && typeof p === 'object') { unwrapped++; return deep(p, d + 1); } } catch (e) {}
    }
    return v;
  }
  /* A log is pasted exactly as the server writes it, so the JSON usually sits behind a prefix:
       17:41:08.882 [sccl_loan-threadpool-lRdDc] INFO  …MFCentralService - Lien status response:
       { "pan": … }
     split() keeps that line to show above the views, and hands back the JSON for Tree and Formatted. */
  function split(log) {
    if (typeof log !== 'string') return { head: '', value: log };
    var t = log.trim();
    try { return { head: '', value: JSON.parse(t) }; } catch (e) {}
    // the prefix itself contains brackets – "[sccl_loan-threadpool-lRdDc]" – so take the first
    // opening bracket that actually parses, not simply the first one
    for (var i = 0, tried = 0; i < t.length && tried < 8; i++) {
      var c = t.charAt(i);
      if (c !== '{' && c !== '[') continue;
      tried++;
      try { return { head: t.slice(0, i).trim(), value: JSON.parse(t.slice(i)) }; } catch (e2) {}
    }
    return { head: '', value: t };          // not JSON at all – Raw still shows it
  }

  /* ---- views ---- */
  var CLIP = 220;
  function leaf(v) {
    var t = typeOf(v);
    if (t === 'string') {
      var s = v.replace(/\n/g, '↵ ').replace(/\t/g, '→ ').replace(/\r/g, '');
      if (s.length > CLIP) {
        return '<span class="api-str">"' + esc(s.slice(0, CLIP)) + '</span>'
          + '<button type="button" class="api-more" data-full="' + esc(v) + '">… '
          + (s.length - CLIP).toLocaleString() + ' more</button><span class="api-str">"</span>';
      }
      return '<span class="api-str">"' + esc(s) + '"</span>';
    }
    if (t === 'number') return '<span class="api-num">' + esc(String(v)) + '</span>';
    if (t === 'boolean') return '<span class="api-bool">' + v + '</span>';
    return '<span class="api-null">null</span>';
  }
  function tree(v, key, isIdx, open) {
    var t = typeOf(v), branch = (t === 'object' || t === 'array');
    var label = key === null ? ''
      : (isIdx ? '<span class="api-idx">' + key + '</span>' : '<span class="api-key">"' + esc(key) + '"</span>')
        + '<span class="api-p">:</span> ';
    if (!branch) return '<div class="api-row">' + label + leaf(v) + '</div>';
    var entries = t === 'array'
      ? v.map(function (x, i) { return [i, x, true]; })
      : Object.keys(v).map(function (k) { return [k, v[k], false]; });
    var n = entries.length;
    var head = '<summary>' + label + '<span class="api-p">' + (t === 'array' ? '[' : '{') + '</span>'
      + '<span class="api-count">' + n + (t === 'array' ? (n === 1 ? ' item' : ' items') : (n === 1 ? ' key' : ' keys')) + '</span>'
      + '<span class="api-p">' + (t === 'array' ? ']' : '}') + '</span></summary>';
    return '<details class="api-node"' + (open ? ' open' : '') + '>' + head + '<div class="api-kids">'
      + entries.map(function (e) { return tree(e[1], e[0], e[2], true); }).join('') + '</div></details>';
  }
  var TOK = /"(?:\\u[0-9a-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
  function colour(json) {
    var out = '', last = 0, m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(json)) !== null) {
      if (m.index > last) out += '<span class="api-p">' + esc(json.slice(last, m.index)) + '</span>';
      var tok = m[0], cls;
      if (tok.charAt(0) === '"') {
        if (m[1] !== undefined) {
          var q = tok.replace(/\s*:$/, '');
          out += '<span class="api-key">' + esc(q) + '</span><span class="api-p">' + esc(tok.slice(q.length)) + '</span>';
          last = TOK.lastIndex; continue;
        }
        cls = 'api-str';
      } else cls = (tok === 'null') ? 'api-null' : (tok === 'true' || tok === 'false') ? 'api-bool' : 'api-num';
      out += '<span class="' + cls + '">' + esc(tok) + '</span>';
      last = TOK.lastIndex;
    }
    if (last < json.length) out += '<span class="api-p">' + esc(json.slice(last)) + '</span>';
    return out;
  }

  /* ---- the panel ---- */
  var ov = null;
  function close() { if (ov) { ov.remove(); ov = null; document.body.classList.remove('modal-open'); } }


  /* The Formatted pane is built line by line (DISC-649), so it carries line numbers, indent guides,
     a pinned header of the parent lines and a Selected bar - the same reading aids as json-viewer. */
  var fLines = [], fParent = [], fDepth = [], fLabel = [], fCur = -1;
  function prettyBlock(text) {
    var lines = text.split('\n');
    fLines = lines; fParent = []; fDepth = []; fLabel = [];
    var stack = [], frames = [], html = [], i, L, t, ws, d, m, label;
    for (i = 0; i < lines.length; i++) {
      L = lines[i];
      t = L.replace(/^[ \t]+/, '');
      if (/^[}\]]/.test(t)) { stack.pop(); frames.pop(); }
      fParent[i] = stack.length ? stack[stack.length - 1] : -1;
      m = t.match(/^"((?:[^"\\]|\\.)*)"\s*:/);
      if (m) label = m[1];
      else if (frames.length && frames[frames.length - 1].arr && !/^[}\]]/.test(t))
        label = String(frames[frames.length - 1].n++);
      else label = '';
      fLabel[i] = label;
      if (/\{$/.test(t)) frames.push({ arr: false, n: 0 });
      else if (/\[$/.test(t)) frames.push({ arr: true, n: 0 });
      if (/[{\[]$/.test(t)) stack.push(i);
      ws = L.length - t.length;
      d = Math.round(ws / 2);
      fDepth[i] = d;
      html.push('<div class="fl" style="--d:' + d + '"><span class="fn">' + (i + 1) +
                '</span><span class="fc">' + colour(L) + '</span></div>');
    }
    return '<div class="fsticky" hidden></div><div class="fbody">' + html.join('') + '</div>';
  }
  function fStick(pane, scroller) {
    var bar = pane.querySelector('.fsticky'), body = pane.querySelector('.fbody');
    if (!bar || !body || !body.firstElementChild) return;
    var lineH = body.firstElementChild.getBoundingClientRect().height || 20;
    var head = pane.previousElementSibling && pane.previousElementSibling.classList.contains('api-head')
      ? pane.previousElementSibling.offsetHeight : 0;
    var top = Math.max(0, (scroller || pane).scrollTop - head);
    var chain = [], at = fParent[Math.min(fLines.length - 1, Math.floor(top / lineH))], guard = 0;
    while (at >= 0 && guard++ < 40) { chain.unshift(at); at = fParent[at]; }
    while (chain.length > 6) chain.shift();
    chain = chain.filter(function (n, k) { return n * lineH < top + k * lineH; });
    if (!chain.length) { bar.hidden = true; bar.innerHTML = ''; bar.dataset.key = ''; return; }
    bar.style.top = ((scroller || pane).scrollTop) + 'px';
    var key = chain.join(',');
    if (bar.dataset.key !== key) {
      bar.dataset.key = key;
      bar.innerHTML = chain.map(function (n) {
        return '<div class="fl anc" style="--d:' + fDepth[n] + '"><span class="fn">' + (n + 1) +
               '</span><span class="fc">' + colour(fLines[n]) + '</span></div>';
      }).join('');
    }
    bar.hidden = false;
  }
  function fPick(pane, i, crumb) {
    fCur = i;
    var body = pane.querySelector('.fbody'), rows = body.children;
    body.querySelectorAll('.fl.cur, .fl.anc, .fl.act').forEach(function (e) {
      e.classList.remove('cur', 'anc', 'act');
    });
    var chain = [], at = fParent[i], guard = 0;
    while (at >= 0 && guard++ < 40) { chain.unshift(at); at = fParent[at]; }
    chain.forEach(function (n) { if (rows[n]) rows[n].classList.add('anc'); });
    if (rows[i]) rows[i].classList.add('cur');
    var open = fParent[i];
    if (open >= 0) {
      var shut = fLines.length - 1, dep = fDepth[open];
      for (var k = open + 1; k < fLines.length; k++) {
        if (fDepth[k] <= dep) { shut = k; break; }
      }
      for (var n2 = open; n2 <= shut; n2++) {
        if (!rows[n2]) continue;
        rows[n2].classList.add('act');
        rows[n2].style.setProperty('--a', dep);
      }
    }
    var parts = chain.concat([i]).map(function (n) { return fLabel[n]; })
      .filter(function (t) { return t !== ''; });
    var line = (fLines[i] || '').replace(/^\s+/, '');
    var vm = line.match(/^"(?:[^"\\]|\\.)*"\s*:\s*(.+?),?\s*$/);
    var val = vm ? vm[1] : '';
    if (val === '{' || val === '[') val = '';
    crumb.innerHTML = '<span class="fcr-ln">Ln ' + (i + 1) + '</span>'
      + (parts.length ? parts.map(function (t, k) {
          return (k ? '<i>›</i>' : '') + (k === parts.length - 1 ? '<b>' + esc(t) + '</b>' : esc(t));
        }).join('') : '<b>(root)</b>')
      + (val ? '<span class="fcr-val"><em>=</em>' + esc(val) + '</span>' : '');
    crumb.hidden = false;
  }

  function open(i) {
    var a = LOGS[i]; if (!a) return;
    close();
    var raw = typeof a.log === 'string' ? a.log : JSON.stringify(a.log, null, 2);
    var sp = split(a.log), value = sp.value;
    unwrapped = 0;
    var full = deep(value, 0), n = unwrapped;
    var pretty = (typeof full === 'string') ? full : JSON.stringify(full, null, 2);

    ov = document.createElement('div');
    ov.className = 'overlay api-ov';
    ov.innerHTML =
      '<div class="api-modal" role="dialog" aria-label="API log">'
      + '<header><div><b>' + esc(a.name) + '</b><em>' + esc(a.stage)
      + (a.provider ? ' · ' + esc(a.provider) : '') + (a.trigger ? ' · ' + esc(a.trigger) : '') + '</em></div>'
      + (a.status ? '<span class="api-mst api-mst-' + (({ 'request sent': 'req', success: 'ok',
          completed: 'ok', pending: 'wait', failed: 'bad', error: 'bad' })[String(a.status).toLowerCase()]
          || 'plain') + '">' + esc(a.status) + '</span>' : '')
      + (a.masked ? '<span class="api-masked" title="Real response with the PAN, mobile number and folio numbers replaced">masked</span>' : '')
      + '<button type="button" class="api-x" aria-label="Close">×</button></header>'
      + '<div class="api-tabs" role="tablist">'
      + '<button type="button" class="api-tab on" data-v="tree">Tree</button>'
      + '<button type="button" class="api-tab" data-v="pretty">Formatted</button>'
      + '<button type="button" class="api-tab" data-v="raw">Raw</button>'
      + '<span class="api-sp"></span>'
      + (n ? '<span class="api-unwrap">' + n + (n === 1 ? ' nested JSON string expanded' : ' nested JSON strings expanded') + '</span>' : '')
      + '<button type="button" class="api-copy">Copy</button>'
      + '<a class="api-open" href="json-viewer.html" title="Loads this log into the full JSON / log viewer, replacing whatever draft is open there">Open in viewer ↗</a>'
      + '</div>'
      + '<div class="fcrumb" hidden></div>'
      + '<div class="api-body">'
      + (sp.head ? '<p class="api-head">' + esc(sp.head) + '</p>' : '')
      + '<div class="api-view on" data-v="tree">' + tree(full, null, false, true) + '</div>'
      + '<div class="api-view api-code api-pretty" data-v="pretty">' + prettyBlock(pretty) + '</div>'
      + '<pre class="api-view api-code" data-v="raw">' + esc(raw) + '</pre>'
      + '</div></div>';
    document.body.appendChild(ov);
    document.body.classList.add('modal-open');

    var views = ov.querySelectorAll('.api-view');
    ov.querySelectorAll('.api-tab').forEach(function (b) {
      b.onclick = function () {
        ov.querySelectorAll('.api-tab').forEach(function (x) { x.classList.toggle('on', x === b); });
        views.forEach(function (v) { v.classList.toggle('on', v.dataset.v === b.dataset.v); });
      };
    });
    var fpane = ov.querySelector('.api-pretty'), fcrumb = ov.querySelector('.fcrumb');
    var fscroll = ov.querySelector('.api-body');
    if (fpane) {
      fscroll.addEventListener('scroll', function () {
        if (fpane._t) return;
        fpane._t = requestAnimationFrame(function () { fpane._t = 0; fStick(fpane, fscroll); });
      });
      fpane.addEventListener('click', function (e) {
        var row = e.target.closest ? e.target.closest('.fbody > .fl') : null;
        if (!row) return;
        fPick(fpane, [].indexOf.call(row.parentNode.children, row), fcrumb);
      });
    }
    ov.querySelectorAll('.api-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        fcrumb.hidden = b.dataset.v !== 'pretty' || fCur < 0;
        if (b.dataset.v === 'pretty' && fpane) fStick(fpane, fscroll);
      });
    });
        ov.querySelector('.api-x').onclick = close;
    ov.onclick = function (e) { if (e.target === ov) close(); };
    ov.querySelector('.api-copy').onclick = function (e) {
      var which = ov.querySelector('.api-tab.on').dataset.v;
      var text = which === 'raw' ? raw : pretty;
      try {
        navigator.clipboard.writeText(text).then(function () { e.target.textContent = 'Copied';
          setTimeout(function () { e.target.textContent = 'Copy'; }, 1500); });
      } catch (err) {}
    };
    // hand the log to the full viewer – it reads this draft key on load
    ov.querySelector('.api-open').onclick = function () {
      try { localStorage.setItem('jsonbench.draft.v1', pretty); } catch (err) {}
    };
    // a clipped string opens in place
    ov.querySelector('.api-body').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.api-more') : null;
      if (!b) return;
      var s = document.createElement('span');
      s.className = 'api-str';
      s.textContent = (b.getAttribute('data-full') || '').replace(/\n/g, '↵ ').replace(/\t/g, '→ ') + '"';
      b.parentNode.replaceChild(s, b);
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.api-btn') : null;
    if (btn && btn.dataset.i !== undefined) open(Number(btn.dataset.i));
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();

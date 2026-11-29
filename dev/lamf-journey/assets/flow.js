/* DISC-558: draws a swimlane flowchart as SVG, shared by flowchart-los / -lms / -full.html. Source file.
   LAMF_FLOW.draw({ lanes: [[id, label, colour]], cols: N, flow: [step …] })
   step = [id, lane, column, title, sub-text, kind, defined?, status tag, where defined, links, link to open]
   lane = [id, label, colour, 'u' (optional: provider not known – grey label)]
     kind: 's' step · 'd' decision · 'u' service needed, provider not known (grey)
     links: ids of the next steps; '~id' = flow to be confirmed (dashed); '>id' = redirect to / back from another site (blue);
            'id:Yes' = label shown next to the arrow head (DISC-559)
   Lines run straight inside a lane and through the gaps between lanes, so place boxes so that no line crosses a box. */
window.LAMF_FLOW = (function () {
  function draw(o) {
    var LANES = o.lanes, FLOW = o.flow, LANE_H = o.laneH || 118, GW = o.groups ? 132 : 0, LANE_W = 168 + GW, COL_W = o.colW || 176, BOX_W = o.boxW || 150, BOX_H = o.boxH || 66, TOP = 8, COLS = o.cols;
    var W = LANE_W + COLS * COL_W + 20, H = TOP + LANES.length * LANE_H + 8;
    var svg = document.getElementById('fc'); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var NS = 'http://www.w3.org/2000/svg', el = function (n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };
    var laneY = {}; LANES.forEach(function (l, i) { laneY[l[0]] = TOP + i * LANE_H; });
    var byId = {}; FLOW.forEach(function (f) { byId[f[0]] = f; });
    var defs = el('defs', {});
    ['#0A0A0A', '#8C8C8C', '#1F4BD8'].forEach(function (c, i) { var m = el('marker', { id: 'ar' + i, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs); el('path', { d: 'M0 0L10 5L0 10z', fill: c }, m); });
    LANES.forEach(function (l, i) {
      var y = TOP + i * LANE_H;
      el('rect', { x: 0, y: y, width: W, height: LANE_H, fill: l[2], stroke: '#E4E6EB' });
      el('rect', { x: GW, y: y, width: LANE_W - GW, height: LANE_H, fill: l[3] === 'u' ? '#6B7080' : l[3] === 'y' ? '#FFD84D' : l[3] === 'g' ? '#BFE6DA' : '#0A1F5C', stroke: '#fff' });
      var fo = el('foreignObject', { x: GW + 8, y: y, width: LANE_W - GW - 16, height: LANE_H });
      var d = document.createElement('div'); d.className = 'fc-box'; d.style.color = l[3] === 'y' || l[3] === 'g' ? '#0A0A0A' : '#fff'; d.style.fontSize = '13px'; d.style.fontWeight = '700'; d.textContent = l[1]; fo.appendChild(d);
    });
    // DISC-560: merged first column grouping several lanes – groups = [[label, first lane id, last lane id, fill, text colour]]
    (o.groups || []).forEach(function (g) {
      var y1 = laneY[g[1]], y2 = laneY[g[2]] + LANE_H;
      el('rect', { x: 0, y: y1, width: GW, height: y2 - y1, fill: g[3], stroke: '#fff', 'stroke-width': 2 });
      var fo = el('foreignObject', { x: 8, y: y1, width: GW - 16, height: y2 - y1 });
      var d = document.createElement('div'); d.className = 'fc-box'; d.style.color = g[4]; d.style.fontSize = '15px'; d.style.fontWeight = '800'; d.textContent = g[0]; fo.appendChild(d);
    });
    var pos = {};
    FLOW.forEach(function (f) { pos[f[0]] = { x: LANE_W + f[2] * COL_W + (COL_W - BOX_W) / 2, y: laneY[f[1]] + (LANE_H - BOX_H) / 2 }; });
    var lines = el('g', {}), boxes = el('g', {}), labels = document.createElementNS(NS, 'g'), SEGS = [];
    FLOW.forEach(function (f) {
      (f[9] || []).forEach(function (t) {
        var lab = ''; if (t.indexOf(':') > 0) { lab = t.slice(t.indexOf(':') + 1); t = t.slice(0, t.indexOf(':')); }
        var tbc = t[0] === '~' || !f[6], red = t.indexOf('>') >= 0; t = t.replace(/[~>]/g, ''); var a = pos[f[0]], b = pos[t], tf = byId[t]; if (!b) return; tbc = tbc || !tf[6];
        var la = f[1], lb = tf[1], d, acx = a.x + BOX_W / 2, bcx = b.x + BOX_W / 2, end;
        if (la === lb) { d = b.x > a.x ? 'M' + (a.x + BOX_W) + ' ' + (a.y + BOX_H / 2) + 'H' + b.x : 'M' + a.x + ' ' + (a.y + BOX_H / 2) + 'H' + (b.x + BOX_W); end = ['h', b.x > a.x ? b.x : b.x + BOX_W, b.y + BOX_H / 2, b.x > a.x ? -1 : 1]; }
        else if (a.x === b.x) { d = b.y > a.y ? 'M' + acx + ' ' + (a.y + BOX_H) + 'V' + b.y : 'M' + acx + ' ' + a.y + 'V' + (b.y + BOX_H); end = ['v', acx, b.y > a.y ? b.y : b.y + BOX_H, b.y > a.y ? -1 : 1]; }
        // an arrow coming into a box from above / below lands 28 px left of the centre, so it never shares the point where lines leave the box
        else if (b.y > a.y) { var ey = b.y + (tf[5] === 'd' ? 14 : 0); d = 'M' + acx + ' ' + (a.y + BOX_H) + 'V' + (laneY[lb] + 11) + 'H' + (bcx - 28) + 'V' + ey; end = ['v', bcx - 28, ey, -1]; }
        else { var ey2 = b.y + BOX_H - (tf[5] === 'd' ? 14 : 0); d = 'M' + acx + ' ' + a.y + 'V' + (laneY[lb] + LANE_H - 11) + 'H' + (bcx - 28) + 'V' + ey2; end = ['v', bcx - 28, ey2, 1]; }
        var col = red ? '#1F4BD8' : tbc ? '#8C8C8C' : '#0A0A0A';
        el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': red ? 2.2 : 1.6, 'stroke-dasharray': tbc ? '5 4' : '', 'marker-end': 'url(#ar' + (red ? 2 : tbc ? 1 : 0) + ')' }, lines);
        SEGS.push({ d: d, from: f[0], to: t });
        if (lab) {   // label next to the arrow head
          var lx = end[0] === 'v' ? end[1] + 5 : end[1] + end[3] * 6 - (end[3] < 0 ? lab.length * 6.2 + 6 : 0), ly = end[0] === 'v' ? end[2] + end[3] * 16 : end[2] - 6;
          var tw = lab.length * 6.2 + 8, lg = el('g', {}, labels);
          el('rect', { x: lx - 2, y: ly - 11, width: tw, height: 15, rx: 3, fill: '#fff', opacity: .92 }, lg);
          var lt = el('text', { x: lx + 2, y: ly, 'font-size': 11, 'font-weight': 700, fill: red ? '#1F4BD8' : /^No/.test(lab) ? '#C0392B' : /^Yes/.test(lab) ? '#0a6b2e' : '#333' }, lg); lt.textContent = lab;
        }
      });
    });
    FLOW.forEach(function (f) {
      var p = pos[f[0]], ok = f[6], g = el(f[10] ? 'a' : 'g', f[10] ? { href: f[10] } : {}, boxes);
      if (f[5] === 'd') {
        var cx = p.x + BOX_W / 2, cy = p.y + BOX_H / 2;
        el('polygon', { 'class': 'bx', points: cx + ',' + (cy - BOX_H / 2 - 8) + ' ' + (p.x + BOX_W + 6) + ',' + cy + ' ' + cx + ',' + (cy + BOX_H / 2 + 8) + ' ' + (p.x - 6) + ',' + cy, fill: '#FFF4CC', stroke: ok ? '#0A0A0A' : '#8C8C8C', 'stroke-width': 1.5, 'stroke-dasharray': ok ? '' : '5 4' }, g);
      } else el('rect', { 'class': 'bx', x: p.x, y: p.y, width: BOX_W, height: BOX_H, rx: 6, fill: f[5] === 'u' ? '#E9EAEE' : '#fff', stroke: f[10] ? '#1F4BD8' : ok ? '#0A0A0A' : '#8C8C8C', 'stroke-width': 1.5, 'stroke-dasharray': ok ? '' : '5 4' }, g);
      if (f[5] === 'u') {
        el('rect', { x: p.x + 6, y: p.y - 9, width: 112, height: 17, rx: 8.5, fill: '#6B7080' }, g);
        var ut = el('text', { x: p.x + 62, y: p.y + 3.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#fff' }, g); ut.textContent = 'Provider not known';
      }
      var fo = el('foreignObject', { x: p.x + (f[5] === 'd' ? 16 : 0), y: p.y, width: BOX_W - (f[5] === 'd' ? 32 : 0), height: BOX_H }, g);
      var d = document.createElement('div'); d.className = 'fc-box' + (f[5] === 'd' ? ' dm' : '');
      var num = /^(\d[\d.]*(?:\s*[–-]\s*\d[\d.]*)?)\)\s*/.exec(f[3]);
      d.innerHTML = '<div>' + (num ? '<em></em><br>' : '') + '<b></b><small></small></div>';
      if (num) d.querySelector('em').textContent = num[1];
      d.querySelector('b').textContent = num ? f[3].slice(num[0].length) : f[3]; d.querySelector('small').textContent = f[4]; fo.appendChild(d);
      if (f[7]) {
        var tw = f[7].length * 6.6 + 14;
        el('rect', { x: p.x + BOX_W - tw + 6, y: p.y - 19, width: tw, height: 17, rx: 8.5, fill: '#1F4BD8' }, g);
        var tx = el('text', { x: p.x + BOX_W - tw / 2 + 6, y: p.y - 6.5, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: '#fff' }, g); tx.textContent = f[7];
      }
      var t = el('title', {}, g); t.textContent = f[3] + ' – ' + f[4] + ' (' + f[8] + ')' + (f[10] ? ' – click to open' : '');
    });
    svg.appendChild(labels);
    // self-check (DISC-559): list any line that runs through a box other than its own two – window.LAMF_FLOW.crossings
    var hits = [];
    SEGS.forEach(function (sg) {
      var pts = [], m = sg.d.match(/[MHV][-\d.]+(?: [-\d.]+)?/g), x = 0, y = 0;
      m.forEach(function (c) { var v = c.slice(1).split(' ').map(Number); if (c[0] === 'M') { x = v[0]; y = v[1]; } else if (c[0] === 'H') x = v[0]; else y = v[0]; pts.push([x, y]); });
      for (var i = 1; i < pts.length; i++) {
        var x1 = Math.min(pts[i - 1][0], pts[i][0]), x2 = Math.max(pts[i - 1][0], pts[i][0]), y1 = Math.min(pts[i - 1][1], pts[i][1]), y2 = Math.max(pts[i - 1][1], pts[i][1]);
        FLOW.forEach(function (f) {
          if (f[0] === sg.from || f[0] === sg.to) return; var p = pos[f[0]];
          if (x2 > p.x + 2 && x1 < p.x + BOX_W - 2 && y2 > p.y + 2 && y1 < p.y + BOX_H - 2) hits.push(sg.from + '→' + sg.to + ' crosses ' + f[0]);
        });
      }
    });
    LAMF_FLOW.crossings = hits;
    var tb = document.getElementById('st'); if (!tb) return;
    var ln = {}, li = {}; LANES.forEach(function (l, i) { ln[l[0]] = l[1]; li[l[0]] = i; });
    var e = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    tb.innerHTML = FLOW.slice().sort(function (a, b) { return a[2] - b[2] || li[a[1]] - li[b[1]]; }).map(function (f, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + e(ln[f[1]]) + '</td><td>' + (f[10] ? '<a href="' + e(f[10]) + '"><b>' + e(f[3]) + '</b></a>' : '<b>' + e(f[3]) + '</b>') + ' – ' + e(f[4]) +
        (f[7] ? ' <span class="tag ok">' + e(f[7]) + '</span>' : '') + '</td><td>' + e(f[8]) + '</td><td>' +
        (f[5] === 'u' ? '<span class="tag gr">Provider not known</span>' : f[6] ? 'Defined' : '<span class="tag">To be confirmed</span>') + '</td></tr>';
    }).join('');
  }
  return { draw: draw };
})();

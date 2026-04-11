'use strict';
 
(function patchComparison() {
 
  /* ── CSS INJECTION ────────────────────────────────────────── */
  var style = document.createElement('style');
  style.textContent = `
    /* ── Fixed Comparison Layout ── */
    .cmp-wrap {
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid var(--clr-border);
      background: var(--clr-card);
      animation: fadeSlideUp 0.45s ease both;
    }
    .cmp-photos {
      display: grid;
      grid-template-columns: 1fr 70px 1fr;
      height: 380px;
    }
    .cmp-photo {
      position: relative;
      overflow: hidden;
      background: #111;
    }
    .cmp-photo img {
      width: 100%; height: 100%;
      object-fit: cover;
      object-position: top center;
      transition: transform 0.5s ease;
    }
    .cmp-photo:hover img { transform: scale(1.04); }
    .cmp-photo-overlay {
      position: absolute; inset: 0;
      background: linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.1) 65%, transparent 100%);
    }
    .cmp-photo-badge { position: absolute; top: 12px; left: 12px; z-index: 2; }
    .cmp-photo-name {
      position: absolute; bottom: 14px; left: 14px; right: 14px; z-index: 2;
      font-family: var(--font-display);
      font-size: clamp(1.3rem, 2.8vw, 2rem);
      letter-spacing: 1px; color: #fff; line-height: 1.1;
    }
    .cmp-photo-nick {
      display: block;
      font-size: 0.62rem; font-weight: 700; letter-spacing: 2px;
      text-transform: uppercase; color: var(--clr-gold); margin-top: 4px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cmp-vs-col {
      background: #060606;
      border-left: 1px solid var(--clr-border);
      border-right: 1px solid var(--clr-border);
      display: flex; align-items: center; justify-content: center;
    }
    .cmp-vs-text {
      font-family: var(--font-display);
      font-size: 2.4rem; color: var(--clr-red);
      letter-spacing: 4px;
      text-shadow: 0 0 20px rgba(212,0,0,0.5);
    }
    .cmp-stats { display: flex; flex-direction: column; }
    /* KEY FIX: each row is ONE grid spanning all 3 cols → always aligned */
    .cmp-stat-row {
      display: grid;
      grid-template-columns: 1fr 108px 1fr;
      border-top: 1px solid var(--clr-border);
      min-height: 50px;
    }
    .cmp-val {
      padding: 12px 18px;
      font-size: 0.88rem; font-weight: 600;
      display: flex; align-items: center;
      transition: background 0.3s, color 0.3s;
    }
    .cmp-val.left  { justify-content: flex-end;   text-align: right; }
    .cmp-val.right { justify-content: flex-start;  text-align: left;  }
    .cmp-val.winner {
      background: rgba(201,168,76,0.1);
      color: var(--clr-gold-lt);
    }
    .cmp-val.left.winner::before  { content: '✓  '; color: var(--clr-gold); font-size: 0.72rem; font-weight: 900; }
    .cmp-val.right.winner::after  { content: '  ✓'; color: var(--clr-gold); font-size: 0.72rem; font-weight: 900; }
    .cmp-stat-label {
      display: flex; align-items: center; justify-content: center;
      text-align: center;
      font-size: 0.58rem; font-weight: 800; letter-spacing: 2px;
      text-transform: uppercase; color: var(--clr-muted);
      background: #060606;
      border-left: 1px solid var(--clr-border);
      border-right: 1px solid var(--clr-border);
      padding: 4px 6px; line-height: 1.3;
    }
    @media (max-width: 600px) {
      .cmp-photos { grid-template-columns: 1fr; height: auto; }
      .cmp-photo  { height: 220px; }
      .cmp-vs-col { height: 50px; border: none; border-top: 1px solid var(--clr-border); border-bottom: 1px solid var(--clr-border); }
      .cmp-stat-row { grid-template-columns: 1fr 90px 1fr; }
    }
  `;
  document.head.appendChild(style);
 
  /* ── REPLACEMENT runCompare() ─────────────────────────────── */
  window.runCompare = function(id1, id2) {
    var result = document.getElementById('compare-result');
    if (!result) return;
    if (!id1 || !id2 || id1 === id2) { result.classList.remove('visible'); return; }
 
    var S = window.SUPERSTARS || [];
    var a = S.find(function(s) { return s.id === id1; });
    var b = S.find(function(s) { return s.id === id2; });
    if (!a || !b) return;
 
    /* parse helpers */
    function hIn(h) { var m = h.match(/(\d+)'(\d+)"/); return m ? parseInt(m[1])*12 + parseInt(m[2]) : 0; }
    function wLbs(w) { var m = w.match(/(\d+)/); return m ? parseInt(m[1]) : 0; }
    function bCls(b) { return { RAW:'raw', SmackDown:'smackdown', Legend:'legend' }[b] || 'raw'; }
 
    var rows = [
      { label:'Height',       va:a.height,      vb:b.height,      win: hIn(a.height)  >= hIn(b.height)  ? 'a':'b' },
      { label:'Weight',       va:a.weight,      vb:b.weight,      win: wLbs(a.weight) >= wLbs(b.weight) ? 'a':'b' },
      { label:'Championships',va:a.champsLabel, vb:b.champsLabel, win: a.championships >= b.championships ? 'a':'b' },
      { label:'Experience',   va:a.debut+' debut', vb:b.debut+' debut', win: a.debut <= b.debut ? 'a':'b' },
      { label:'Finisher',     va:a.finisher,    vb:b.finisher,    win: null },
      { label:'Hometown',     va:a.hometown,    vb:b.hometown,    win: null },
    ];
 
    var statRows = rows.map(function(r) {
      return '<div class="cmp-stat-row">' +
        '<div class="cmp-val left'  + (r.win === 'a' ? ' winner' : '') + '">' + r.va + '</div>' +
        '<div class="cmp-stat-label">' + r.label + '</div>' +
        '<div class="cmp-val right' + (r.win === 'b' ? ' winner' : '') + '">' + r.vb + '</div>' +
      '</div>';
    }).join('');
 
    var fallback = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 380'%3E%3Crect fill='%23111' width='400' height='380'/%3E%3Ctext fill='%23333' font-size='80' text-anchor='middle' x='200' y='210'%3E🥊%3C/text%3E%3C/svg%3E";
 
    result.innerHTML =
      '<div class="cmp-wrap">' +
        /* Photos row */
        '<div class="cmp-photos">' +
          '<div class="cmp-photo">' +
            '<img src="' + a.image + '" alt="' + a.name + '" onerror="this.src=\'' + fallback + '\'"/>' +
            '<div class="cmp-photo-overlay"></div>' +
            '<span class="brand-badge ' + bCls(a.brand) + ' cmp-photo-badge">' + a.brand + '</span>' +
            '<div class="cmp-photo-name">' + a.name + '<span class="cmp-photo-nick">' + (a.nickname||'') + '</span></div>' +
          '</div>' +
          '<div class="cmp-vs-col"><span class="cmp-vs-text">VS</span></div>' +
          '<div class="cmp-photo">' +
            '<img src="' + b.image + '" alt="' + b.name + '" onerror="this.src=\'' + fallback + '\'"/>' +
            '<div class="cmp-photo-overlay"></div>' +
            '<span class="brand-badge ' + bCls(b.brand) + ' cmp-photo-badge">' + b.brand + '</span>' +
            '<div class="cmp-photo-name">' + b.name + '<span class="cmp-photo-nick">' + (b.nickname||'') + '</span></div>' +
          '</div>' +
        '</div>' +
        /* Stats rows */
        '<div class="cmp-stats">' + statRows + '</div>' +
      '</div>';
 
    result.classList.remove('visible');
    requestAnimationFrame(function() { result.classList.add('visible'); });
  };
 
  /* ── Also re-wire the select dropdowns in case they were bound to old runCompare ── */
  var s1 = document.getElementById('compare-select-1');
  var s2 = document.getElementById('compare-select-2');
  if (s1 && s2) {
    s1.addEventListener('change', function() { window.runCompare(s1.value, s2.value); });
    s2.addEventListener('change', function() { window.runCompare(s1.value, s2.value); });
  }
 
  /* ── Dock compare button ── */
  var dockBtn = document.getElementById('dock-compare-btn');
  if (dockBtn) {
    dockBtn.addEventListener('click', function() {
      var slots = window.compareSlots || [null, null];
      if (slots[0] && slots[1]) {
        if (s1) s1.value = slots[0];
        if (s2) s2.value = slots[1];
        window.runCompare(slots[0], slots[1]);
        var cmpSection = document.getElementById('comparison');
        if (cmpSection) cmpSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
 
  /* ── PATCH card clicks → superstar.html ──────────────────── */
  /* Watch for cards being added to the grid, then patch click handlers */
  var grid = document.getElementById('superstarsGrid');
  if (grid) {
    var cardPatcher = new MutationObserver(function() {
      grid.querySelectorAll('.superstar-card:not([data-patched])').forEach(function(card) {
        card.setAttribute('data-patched', '1');
        card.addEventListener('click', function(e) {
          /* Let music, heart, compare-add buttons work normally */
          if (e.target.closest('.music-btn, .heart-btn, .compare-add-btn')) return;
          /* Get superstar id from the music-btn data attribute */
          var musicBtn = card.querySelector('.music-btn');
          var id = musicBtn ? musicBtn.dataset.id : null;
          if (id) window.location.href = 'superstar.html?id=' + id;
        }, true); /* capture so it fires before any stopPropagation */
      });
    });
    cardPatcher.observe(grid, { childList: true });
  }
 
  /* Also patch the fav-grid cards when they render */
  var favGrid = document.getElementById('fav-grid');
  if (favGrid) {
    var favPatcher = new MutationObserver(function() {
      favGrid.querySelectorAll('.superstar-card:not([data-patched])').forEach(function(card) {
        card.setAttribute('data-patched', '1');
        /* fav grid already has onclick attribute — let it through */
      });
    });
    favPatcher.observe(favGrid, { childList: true });
  }
 
})();
 
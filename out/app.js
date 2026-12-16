/* DealCheck UI. All the maths lives in calc.js. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var money = Deal.money;
  var pct1 = Deal.pct1;
  var SIDES = ['a', 'b'];
  var KEYS = ['name', 'size', 'unit', 'mrp', 'qty', 'type', 'pct', 'flat', 'buyX', 'getY', 'secondPct'];
  var SHARE = ['name', 'size', 'unit', 'mrp', 'qty', 'type', 'pct', 'flat', 'buyX', 'getY', 'secondPct'];

  /* ---------- shelves to start from ---------- */
  var PRESETS = {
    rice: {
      a: { name: 'Basmati rice 1 kg', size: 1000, unit: 'g', mrp: 120, qty: 1, type: 'none' },
      b: { name: 'Basmati rice 5 kg', size: 5000, unit: 'g', mrp: 520, qty: 1, type: 'none' }
    },
    atta: {
      a: { name: 'Whole wheat atta 5 kg', size: 5000, unit: 'g', mrp: 235, qty: 1, type: 'none' },
      b: { name: 'Whole wheat atta 10 kg', size: 10000, unit: 'g', mrp: 430, qty: 1, type: 'none' }
    },
    milk: {
      a: { name: 'Toned milk 500 ml', size: 500, unit: 'ml', mrp: 30, qty: 1, type: 'none' },
      b: { name: 'Toned milk 1 L', size: 1000, unit: 'ml', mrp: 58, qty: 1, type: 'none' }
    },
    oil: {
      a: { name: 'Sunflower oil 1 L', size: 1000, unit: 'ml', mrp: 145, qty: 1, type: 'none' },
      b: { name: 'Sunflower oil 5 L', size: 5000, unit: 'ml', mrp: 690, qty: 1, type: 'none' }
    },
    detergent: {
      a: { name: 'Detergent 1 kg', size: 1000, unit: 'g', mrp: 210, qty: 3, type: 'bxgy', buyX: 2, getY: 1 },
      b: { name: 'Detergent 4 kg', size: 4000, unit: 'g', mrp: 640, qty: 1, type: 'none' }
    },
    biscuits: {
      a: { name: 'Biscuits 100 g', size: 100, unit: 'g', mrp: 30, qty: 1, type: 'none' },
      b: { name: 'Biscuits family pack 600 g', size: 600, unit: 'g', mrp: 160, qty: 1, type: 'none' }
    }
  };

  function panel(side) { return $('.offer[data-side="' + side + '"]'); }

  function field(side, k) {
    var el = panel(side);
    return el ? $('[data-k="' + k + '"]', el) : null;
  }

  function readOffer(side) {
    var o = {};
    KEYS.forEach(function (k) {
      var f = field(side, k);
      o[k] = f ? f.value : '';
    });
    o.name = String(o.name || '').trim();
    return o;
  }

  function setOffer(side, data) {
    KEYS.forEach(function (k) {
      var f = field(side, k);
      if (!f) return;
      if (Object.prototype.hasOwnProperty.call(data, k) && data[k] !== null && data[k] !== undefined) {
        f.value = data[k];
      }
    });
  }

  function clearOffer(side) {
    setOffer(side, { name: '', size: '', mrp: '', qty: 1, type: 'none' });
  }

  function syncExtras() {
    SIDES.forEach(function (side) {
      var el = panel(side);
      var type = $('[data-k="type"]', el).value;
      $$('.extra', el).forEach(function (box) {
        box.classList.toggle('on', box.getAttribute('data-for') === type);
      });
    });
  }

  /* ---------- per column ---------- */
  function renderOfferOut(side, o, res) {
    var out = $('[data-out="' + side + '"]', panel(side));
    if (!parseFloat(o.mrp) || !parseFloat(o.size)) {
      out.innerHTML = '<span class="small">Enter the price and the pack size.</span>';
      return;
    }
    var qty = Math.max(1, Math.round(parseFloat(o.qty) || 1));
    var packs = qty === 1 ? '1 pack' : qty + ' packs';
    var html = '<span class="big">' + money(res.total) + '</span>';
    html += '<span class="small">' + packs + ' at <b>' + money(res.unitPrice) + '</b> per ' + res.perLabel + '</span>';

    var label = Deal.offerLabel(o);
    if (res.discountPct > 0.05) {
      html += '<span class="deal">' + esc(label) + ' = ' + pct1(res.discountPct) + '% off</span>';
    } else {
      html += '<span class="deal muted">' + esc(label) + '</span>';
    }
    out.innerHTML = html;
  }

  /* ---------- the rail ---------- */
  function barHTML(name, value, max, best) {
    var w = max > 0 ? Math.max(3, Math.round(value / max * 100)) : 0;
    return '<div class="bar">' +
      '<div class="bar-top"><span>' + esc(name) + '</span><span>' + money(value) + '</span></div>' +
      '<div class="track"><i class="fill' + (best ? ' best' : '') + '" style="width:' + w + '%"></i></div>' +
      '</div>';
  }

  function renderResult(A, B, res) {
    var box = $('#result');

    if (!res.winner) {
      box.className = 'result pending';
      box.innerHTML =
        '<h3 class="res-name">' + esc(res.note || 'Fill in both packs to compare.') + '</h3>' +
        '<p class="res-sub">Two packs, one sum. The cheaper one lands here.</p>';
      return;
    }

    var win = res.winner === 'a' ? A : B;
    var lose = res.winner === 'a' ? B : A;
    var w = res.winner === 'a' ? res.a : res.b;
    var l = res.winner === 'a' ? res.b : res.a;
    var max = Math.max(w.unitPrice, l.unitPrice);

    box.className = 'result';
    box.innerHTML =
      '<h3 class="res-name">' + esc(win.name) + '</h3>' +
      '<p class="res-fig">' + money(w.unitPrice) + ' <em>per ' + esc(w.perLabel) + '</em></p>' +
      '<p class="res-kicker">' + pct1(res.diffPct) + '% cheaper</p>' +
      '<p class="res-sub">' + esc(lose.name) + ' works out to ' + money(l.unitPrice) +
        ' per ' + esc(l.perLabel) + '. ' +
        (Math.round(parseFloat(A.qty) || 1) !== Math.round(parseFloat(B.qty) || 1)
          ? 'You are buying a different number of packs, so only the unit price is comparable.'
          : 'Same quantity of product either way.') +
      '</p>' +
      '<div class="bars">' +
        barHTML(win.name, w.unitPrice, max, true) +
        barHTML(lose.name, l.unitPrice, max, false) +
      '</div>';
  }

  /* ---------- shrinkflation ---------- */
  function renderShrink() {
    var out = $('#shrinkOut');
    out.className = 'callout';

    var s = Deal.shrinkflation({
      oldSize: $('#oldSize').value,
      oldPrice: $('#oldPrice').value,
      newSize: $('#newSize').value,
      newPrice: $('#newPrice').value
    });

    if (!s) {
      out.innerHTML = 'Enter both pack sizes.';
      return;
    }

    var parts = [];
    if (s.samePrice && s.less) {
      out.className = 'callout warn';
      parts.push('<b>The price did not change, but the pack shrank by ' + pct1(Math.abs(s.sizeChange)) + '%.</b>');
      parts.push('You now pay ' + pct1(s.priceChange) + '% more per gram of product.');
    } else if (s.priceChange > 0.05) {
      parts.push('<b>The product got ' + pct1(s.priceChange) + '% dearer per unit.</b>');
      if (s.less) parts.push('Part of that is a smaller pack: ' + pct1(Math.abs(s.sizeChange)) + '% less product.');
      else if (s.sizeChange > 0.05) parts.push('The pack got ' + pct1(s.sizeChange) + '% bigger, which softens it.');
    } else if (s.priceChange < -0.05) {
      parts.push('<b>You are paying ' + pct1(Math.abs(s.priceChange)) + '% less per unit.</b> That is a real price cut.');
    } else {
      parts.push('Nothing changed: the price per unit is the same.');
    }

    if (s.oldPer && s.newPer) {
      parts.push('<span class="line2">' + money(s.oldPer * 100) + ' per 100 g before, ' +
        money(s.newPer * 100) + ' per 100 g now.</span>');
    }

    out.innerHTML = parts.join(' ');
  }

  /* ---------- one render pass ---------- */
  function render() {
    syncExtras();

    SIDES.forEach(function (side) {
      var o = readOffer(side);
      renderOfferOut(side, o, Deal.summarise(o));
    });

    var A = readOffer('a');
    var B = readOffer('b');
    renderResult(A, B, Deal.compare(A, B));
    renderShrink();
  }

  /* ---------- state: save, restore, share ---------- */
  function compact() {
    var out = { o: [$('#oldSize').value, $('#oldPrice').value, $('#newSize').value, $('#newPrice').value] };
    SIDES.forEach(function (side) {
      var o = readOffer(side);
      out[side] = SHARE.map(function (k) { return o[k]; });
    });
    return out;
  }

  function applyCompact(s) {
    if (!s || typeof s !== 'object') return false;
    SIDES.forEach(function (side) {
      var arr = s[side];
      if (!Array.isArray(arr)) return;
      var data = {};
      SHARE.forEach(function (k, i) { data[k] = arr[i]; });
      setOffer(side, data);
    });
    if (Array.isArray(s.o)) {
      $('#oldSize').value = s.o[0] || '';
      $('#oldPrice').value = s.o[1] || '';
      $('#newSize').value = s.o[2] || '';
      $('#newPrice').value = s.o[3] || '';
    }
    return true;
  }

  function b64enc(str) {
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64dec(str) {
    var s = str.replace(/-/g, '+').replace(/_/g, '/');
    return decodeURIComponent(escape(atob(s)));
  }

  function save() {
    try { localStorage.setItem('dealcheck.v2', JSON.stringify(compact())); } catch (e) { /* private mode */ }
  }

  function fromHash() {
    var m = /[#&]s=([^&]+)/.exec(location.hash || '');
    if (!m) return false;
    try { return applyCompact(JSON.parse(b64dec(m[1]))); } catch (e) { return false; }
  }

  function restore() {
    if (fromHash()) return;
    try {
      var raw = localStorage.getItem('dealcheck.v2');
      if (raw) { if (applyCompact(JSON.parse(raw))) return; }
    } catch (e) { /* ignore */ }
    loadPreset('rice');
  }

  /* ---------- actions ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }

  function shareLink() {
    var url = location.origin + location.pathname + '#s=' + b64enc(JSON.stringify(compact()));
    try { history.replaceState(null, '', '#s=' + b64enc(JSON.stringify(compact()))); } catch (e) { /* ignore */ }
    copyText(url).then(function () {
      toast('Link copied');
    }, function () {
      toast('Copy failed, the link is in the address bar');
    });
  }

  function summaryText() {
    var A = readOffer('a'), B = readOffer('b');
    var ra = Deal.summarise(A), rb = Deal.summarise(B);
    var res = Deal.compare(A, B);
    var lines = ['DealCheck'];

    SIDES.forEach(function (side) {
      var o = side === 'a' ? A : B;
      var r = side === 'a' ? ra : rb;
      var qty = Math.max(1, Math.round(parseFloat(o.qty) || 1));
      var name = o.name || ('Offer ' + side.toUpperCase());
      if (!parseFloat(o.mrp) || !parseFloat(o.size)) {
        lines.push((side === 'a' ? 'A' : 'B') + ' - ' + name + ': not filled in');
        return;
      }
      lines.push((side === 'a' ? 'A' : 'B') + ' - ' + name + ': ' +
        (qty === 1 ? '1 pack' : qty + ' packs') + ' for ' + money(r.total) +
        ', ' + money(r.unitPrice) + ' per ' + r.perLabel +
        ' (' + Deal.offerLabel(o) + ')');
    });

    if (res.winner) {
      var win = res.winner === 'a' ? A : B;
      var lose = res.winner === 'a' ? B : A;
      lines.push('Cheaper: ' + (win.name || 'offer ' + res.winner.toUpperCase()) +
        ', ' + pct1(res.diffPct) + '% less per unit than ' + (lose.name || 'the other pack') + '.');
    } else if (res.note) {
      lines.push(res.note);
    }

    var s = Deal.shrinkflation({
      oldSize: $('#oldSize').value, oldPrice: $('#oldPrice').value,
      newSize: $('#newSize').value, newPrice: $('#newPrice').value
    });
    if (s && s.oldPer && s.newPer) {
      lines.push('Shrinkflation check: ' + money(s.oldPer * 100) + ' per 100 g before, ' +
        money(s.newPer * 100) + ' now.' + (s.priceChange > 0.05 ? ' That is ' + pct1(s.priceChange) + '% more per unit.' : ''));
    }

    return lines.join('\n');
  }

  function loadPreset(key) {
    var p = PRESETS[key];
    if (!p) return;
    setOffer('a', p.a);
    setOffer('b', p.b);
    $('#oldSize').value = 500;
    $('#oldPrice').value = 50;
    $('#newSize').value = 450;
    $('#newPrice').value = 50;
    render();
    save();
  }

  function clearAll() {
    SIDES.forEach(clearOffer);
    $('#oldSize').value = '';
    $('#oldPrice').value = '';
    $('#newSize').value = '';
    $('#newPrice').value = '';
    render();
    save();
    toast('Cleared');
  }

  /* ---------- wiring ---------- */
  document.addEventListener('input', function (e) {
    if (!e.target.closest('.shell')) return;
    render();
    save();
  });
  document.addEventListener('change', function (e) {
    if (!e.target.closest('.shell')) return;
    render();
    save();
  });

  $$('#presets .chip').forEach(function (btn) {
    btn.addEventListener('click', function () { loadPreset(btn.getAttribute('data-preset')); });
  });

  $('#share').addEventListener('click', shareLink);

  $('#copy').addEventListener('click', function () {
    copyText(summaryText()).then(function () {
      toast('Summary copied');
    }, function () {
      toast('Copy failed, select the text instead');
    });
  });

  $('#reset').addEventListener('click', clearAll);

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  restore();
  render();
})();

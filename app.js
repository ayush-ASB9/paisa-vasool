/* Paisa Vasool UI. All the maths lives in calc.js. */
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

  /* "15.4% cheaper", or "2.9x cheaper" once the gap passes 100% */
  function gapLabel(p) {
    if (p < 100) return pct1(p) + '% cheaper';
    var m = Math.round((1 + p / 100) * 10) / 10;
    return m + 'x cheaper';
  }

  /* compact verdict bar, pinned to the top of the screen on phones */
  function renderStrip(win, w, res) {
    var strip = $('#verdictStrip');
    if (!strip) return;
    var name = $('#vsName');
    var fig = $('#vsFig');
    var pct = $('#vsPct');

    if (!win) {
      strip.classList.add('pending');
      var why = 'Fill in both packs';
      if (res && res.a && res.b && res.a.unitPrice && res.b.unitPrice) {
        why = res.a.perLabel === res.b.perLabel ? 'Same price either way' : 'Different units';
      }
      name.textContent = why;
      fig.textContent = '';
      pct.textContent = '';
      return;
    }
    strip.classList.remove('pending');
    name.textContent = win.name || 'The cheaper pack';
    fig.textContent = money(w.unitPrice) + ' / ' + w.perLabel;
    pct.textContent = gapLabel(res.diffPct);
  }

  function renderResult(A, B, res) {
    var box = $('#result');
    var cardA = panel('a');
    var cardB = panel('b');

    if (!res.winner) {
      if (cardA) cardA.classList.remove('loses');
      if (cardB) cardB.classList.remove('loses');
      renderStrip(null, null, res);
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

    /* the losing pack gets the rubber stamp */
    var winCard = res.winner === 'a' ? cardA : cardB;
    var loseCard = res.winner === 'a' ? cardB : cardA;
    if (winCard) winCard.classList.remove('loses');
    if (loseCard) {
      loseCard.classList.add('loses');
      var stamp = loseCard.querySelector('.stamp');
      if (stamp) stamp.textContent = 'Mehenga';
    }

    renderStrip(win, w, res);

    box.className = 'result';
    box.innerHTML =
      '<h3 class="res-name">' + esc(win.name) + '</h3>' +
      '<p class="res-fig">' + money(w.unitPrice) + ' <em>per ' + esc(w.perLabel) + '</em></p>' +
      '<p class="res-kicker">' + esc(gapLabel(res.diffPct)) + '</p>' +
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
  function shrinkFields() {
    var ids = ['oldSize', 'oldPrice', 'newSize', 'newPrice'];
    var els = ids.map(function (id) { return $('#' + id); });
    if (els.some(function (e) { return !e; })) return null;
    return { el: els, vals: els.map(function (e) { return e.value; }) };
  }

  function setShrink(vals) {
    ['oldSize', 'oldPrice', 'newSize', 'newPrice'].forEach(function (id, i) {
      var el = $('#' + id);
      if (el && vals && vals[i] !== undefined && vals[i] !== null) el.value = vals[i];
    });
  }

  function renderShrink() {
    var out = $('#shrinkOut');
    if (!out) return;
    out.className = 'callout';

    var f = shrinkFields();
    if (!f) return;
    var s = Deal.shrinkflation({
      oldSize: f.vals[0],
      oldPrice: f.vals[1],
      newSize: f.vals[2],
      newPrice: f.vals[3]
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
    var f = shrinkFields();
    var out = { o: f ? f.vals : [] };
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
    if (Array.isArray(s.o)) setShrink(s.o);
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

  /* ---------- camera: read a packet on the phone ----------
     Tesseract.js is the whole OCR engine shipped as WebAssembly, so this needs
     no API key, no server, no account. The photo never leaves the browser; the
     only thing downloaded is the engine itself, once, and cached. */

  var OCR_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
  var ocrLoader = null;
  var ocrWorker = null;
  var ocrProgress = function () {};

  function loadOcr() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (ocrLoader) return ocrLoader;
    ocrLoader = new Promise(function (resolve, reject) {
      var tag = document.createElement('script');
      tag.src = OCR_CDN;
      tag.onload = function () {
        window.Tesseract ? resolve(window.Tesseract) : reject(new Error('engine'));
      };
      tag.onerror = function () { reject(new Error('offline')); };
      document.head.appendChild(tag);
    });
    return ocrLoader;
  }

  function getWorker() {
    if (ocrWorker) return ocrWorker;
    ocrWorker = loadOcr().then(function (T) {
      return T.createWorker('eng', 1, { logger: function (m) { ocrProgress(m); } });
    });
    return ocrWorker;
  }

  /* pull the two numbers that matter out of whatever the camera saw */
  function readPack(raw) {
    var t = ' ' + String(raw || '').toUpperCase().replace(/\|/g, ' ').replace(/\s+/g, ' ') + ' ';

    var price = null;
    var pm = /(?:MRP|M\.R\.P|RS\.?|INR|\u20B9)\s*[:.\-]?\s*(?:\u20B9|RS\.?|INR)?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/.exec(t);
    if (pm) price = parseFloat(pm[1].replace(/,/g, ''));

    var size = null;
    var unit = null;
    var sm = /([0-9]+(?:[.,][0-9]+)?)\s*(KGS?|KILOS?|GMS?|GM|G|ML|LTRS?|LITRES?|LITRE|L|PCS|PIECES|N)\b/.exec(t);
    if (sm) {
      size = parseFloat(sm[1].replace(',', '.'));
      var u = sm[2];
      if (u === 'KG' || u === 'KGS' || u === 'KILO' || u === 'KILOS') { size = size * 1000; unit = 'g'; }
      else if (u === 'L' || u === 'LTR' || u === 'LTRS' || u === 'LITRE' || u === 'LITRES') { size = size * 1000; unit = 'ml'; }
      else if (u === 'ML') { unit = 'ml'; }
      else if (u === 'PCS' || u === 'PIECE' || u === 'PIECES' || u === 'N') { unit = 'pc'; }
      else { unit = 'g'; }
    }

    var offer = null;
    var bx = /BUY\s*([0-9])\s*GET\s*([0-9])\s*FREE/.exec(t);
    if (bx) {
      offer = { type: 'bxgy', buyX: parseInt(bx[1], 10) || 2, getY: parseInt(bx[2], 10) || 1 };
    } else {
      var pc = /([0-9]{1,2})\s*%\s*(?:OFF|DISCOUNT)/.exec(t);
      if (pc) offer = { type: 'pct', pct: parseInt(pc[1], 10) };
    }

    if (price !== null && !(price >= 1 && price <= 1000000)) price = null;
    if (size !== null && !(size > 0 && size <= 1000000)) size = null;
    if (!price || !size) {
      var loose = t.match(/[0-9]+(?:\.[0-9]{1,2})?/g) || [];
      for (var i = 0; i < loose.length && !price; i++) {
        var v = parseFloat(loose[i]);
        if (v >= 1 && v <= 100000) price = v;
      }
    }
    return { price: price, size: size, unit: unit, offer: offer, firm: !!pm };
  }

  /* one pack can need two or three photos: the front, the MRP box, the offer
     board. Take what each one gave and keep the best of it. */
  function mergeReads(list) {
    var out = { price: null, size: null, unit: null, offer: null, firm: false };
    list.forEach(function (r) {
      if (!r) return;
      if (r.price && (!out.price || (r.firm && !out.firm))) {
        out.price = r.price;
        out.firm = r.firm;
      }
      if (r.size && !out.size) { out.size = r.size; out.unit = r.unit; }
      if (r.offer && !out.offer) out.offer = r.offer;
    });
    return out;
  }

  var photoCount = { a: 0, b: 0 };

  function wireScan() {
    $$('input[data-scan]').forEach(function (input) {
      input.addEventListener('change', function () {
        var files = Array.prototype.slice.call(input.files || []).slice(0, 4);
        if (!files.length) return;

        var side = input.getAttribute('data-scan');
        var wrap = input.closest('.scan');
        var txt = $('.scan-txt', wrap);
        var reads = [];

        wrap.classList.remove('done');
        wrap.classList.add('working');

        /* a pack often needs two photos: the front panel and the offer board */
        var chain = Promise.resolve();
        files.forEach(function (file, i) {
          chain = chain.then(function () {
            txt.textContent = files.length > 1
              ? 'Reading photo ' + (i + 1) + ' of ' + files.length + '...'
              : 'Reading the pack...';
            ocrProgress = function (m) {
              if (m && m.status === 'recognizing text') {
                txt.textContent = (files.length > 1 ? 'Photo ' + (i + 1) + '/' + files.length + ' · ' : '') +
                  Math.round((m.progress || 0) * 100) + '%';
              }
            };
            return getWorker()
              .then(function (w) { return w.recognize(file); })
              .then(function (res) { reads.push(readPack(res && res.data && res.data.text)); });
          });
        });

        chain.then(function () {
          var m = mergeReads(reads);
          var filled = [];

          if (m.size) {
            field(side, 'size').value = m.size;
            if (m.unit) field(side, 'unit').value = m.unit;
            filled.push(m.size + ' ' + (m.unit || 'g'));
          }
          if (m.price) {
            field(side, 'mrp').value = m.price;
            filled.push(money(m.price));
          }
          if (m.offer) {
            field(side, 'type').value = m.offer.type;
            if (m.offer.type === 'bxgy') {
              field(side, 'buyX').value = m.offer.buyX;
              field(side, 'getY').value = m.offer.getY;
              filled.push('buy ' + m.offer.buyX + ' get ' + m.offer.getY);
            } else if (m.offer.type === 'pct') {
              field(side, 'pct').value = m.offer.pct;
              filled.push(m.offer.pct + '% off');
            }
          }

          render();
          save();
          wrap.classList.remove('working');

          if (filled.length) {
            photoCount[side] += files.length;
            var n = photoCount[side];
            wrap.classList.add('done');
            txt.textContent = filled.slice(0, 2).join(' · ') + ' · ' + n + (n === 1 ? ' photo' : ' photos');
            wrap.setAttribute('title', 'Read from ' + n + ' photo' + (n === 1 ? '' : 's') + '. Tap to add another.');
            toast('Filled from the packet, check the numbers');
          } else {
            txt.textContent = 'Could not read it · tap to try again';
            toast('Nothing readable in that photo, type it in');
          }
          input.value = '';
        }).catch(function (err) {
          wrap.classList.remove('working', 'done');
          txt.textContent = '\u25C9 Scan pack ' + side.toUpperCase();
          toast(err && err.message === 'offline'
            ? 'The scanner needs internet the first time it runs'
            : 'Scanner failed, type the numbers in');
          input.value = '';
        });
      });
    });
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
    var lines = ['Paisa Vasool'];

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
        ', ' + gapLabel(res.diffPct) + ' per unit than ' + (lose.name || 'the other pack') + '.');
    } else if (res.note) {
      lines.push(res.note);
    }

    var sf = shrinkFields();
    var s = sf ? Deal.shrinkflation({
      oldSize: sf.vals[0], oldPrice: sf.vals[1],
      newSize: sf.vals[2], newPrice: sf.vals[3]
    }) : null;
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
    setShrink([500, 50, 450, 50]);
    render();
    save();
  }

  function clearAll() {
    SIDES.forEach(clearOffer);
    setShrink(['', '', '', '']);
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
  wireScan();

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  restore();
  render();
})();

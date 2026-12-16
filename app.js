/* DealCheck UI. All the maths lives in calc.js. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var money = Deal.money;
  var pct1 = Deal.pct1;

  var OFFERS = ['a', 'b'];

  function panel(side) {
    return $('.offer[data-side="' + side + '"]');
  }

  function readOffer(side) {
    var el = panel(side);
    var get = function (k) {
      var f = $('[data-k="' + k + '"]', el);
      return f ? f.value : '';
    };
    return {
      name: get('name').trim() || ('Offer ' + side.toUpperCase()),
      size: get('size'),
      unit: get('unit'),
      mrp: get('mrp'),
      qty: get('qty'),
      type: get('type'),
      pct: get('pct'),
      flat: get('flat'),
      buyX: get('buyX'),
      getY: get('getY'),
      secondPct: get('secondPct')
    };
  }

  function syncExtras() {
    OFFERS.forEach(function (side) {
      var el = panel(side);
      var type = $('[data-k="type"]', el).value;
      $$('.extra', el).forEach(function (box) {
        box.classList.toggle('on', box.getAttribute('data-for') === type);
      });
    });
  }

  function offerLine(side, o, res) {
    var out = $('[data-out="' + side + '"]', panel(side));
    var qty = Math.max(1, Math.round(parseFloat(o.qty) || 1));
    if (!parseFloat(o.mrp) || !parseFloat(o.size)) {
      out.innerHTML = '<span class="small">Enter the price and the pack size.</span>';
      return;
    }
    var packs = qty === 1 ? '1 pack' : qty + ' packs';
    var html = '<span class="big">' + money(res.total) + '</span>';
    html += '<span class="small">' + packs + ' at ' + money(res.unitPrice) + ' per ' + res.perLabel + '</span>';

    if (res.discountPct > 0.05) {
      html += '<span class="small">The offer is worth ' + pct1(res.discountPct) + '% off the sticker price.</span>';
    } else {
      html += '<span class="small">No discount applied.</span>';
    }
    out.innerHTML = html;
  }

  function render() {
    syncExtras();

    OFFERS.forEach(function (side) {
      var o = readOffer(side);
      offerLine(side, o, Deal.summarise(o));
    });

    var A = readOffer('a');
    var B = readOffer('b');
    var res = Deal.compare(A, B);
    var box = $('#verdict');

    box.className = 'verdict';

    if (!res.winner) {
      box.innerHTML = res.note || 'Fill in both offers to compare.';
    } else {
      var winName = res.winner === 'a' ? A.name : B.name;
      var loseName = res.winner === 'a' ? B.name : A.name;
      var w = res.winner === 'a' ? res.a : res.b;
      var l = res.winner === 'a' ? res.b : res.a;
      box.className = 'verdict win-' + res.winner;
      box.innerHTML =
        '<b>' + esc(winName) + '</b> is cheaper: ' + money(w.unitPrice) + ' per ' + w.perLabel +
        ' against ' + money(l.unitPrice) + ' for ' + esc(loseName) + '.' +
        '<span class="line2">That is ' + pct1(res.diffPct) + '% less for the same quantity of product.</span>';

      if (Math.round(parseFloat(A.qty) || 1) !== Math.round(parseFloat(B.qty) || 1)) {
        box.innerHTML += '<span class="line2">You are buying a different number of packs in each column, so the totals are not comparable, only the unit price is.</span>';
      }
    }

    renderShrink();
  }

  function renderShrink() {
    var out = $('#shrinkOut');
    out.className = 'verdict';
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
      out.className = 'verdict warn';
      parts.push('<b>The price did not change, but the pack shrank by ' + pct1(Math.abs(s.sizeChange)) + '%.</b>');
      parts.push('You now pay ' + pct1(s.priceChange) + '% more per gram of product.');
    } else if (s.priceChange > 0.05) {
      parts.push('<b>The product got ' + pct1(s.priceChange) + '% dearer per unit.</b>');
      if (s.less) parts.push('Part of that is a smaller pack (' + pct1(s.sizeChange) + '% less product).');
      else if (s.sizeChange > 0.05) parts.push('The pack got ' + pct1(s.sizeChange) + '% bigger, which softens it.');
    } else if (s.priceChange < -0.05) {
      parts.push('<b>You are paying ' + pct1(Math.abs(s.priceChange)) + '% less per unit.</b> That is a real price cut.');
    } else {
      parts.push('Nothing changed, the price per unit is the same.');
    }

    if (s.oldPer && s.newPer) {
      parts.push('That is ' + money(s.oldPer * 100) + ' per 100 g before, ' + money(s.newPer * 100) + ' per 100 g now.');
    }

    out.innerHTML = parts.join(' ');
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* demo data that makes the point immediately */
  function loadExample() {
    var a = panel('a');
    $('[data-k="name"]', a).value = 'Rice 1 kg';
    $('[data-k="size"]', a).value = 1000;
    $('[data-k="unit"]', a).value = 'g';
    $('[data-k="mrp"]', a).value = 120;
    $('[data-k="qty"]', a).value = 3;
    $('[data-k="type"]', a).value = 'pct';
    $('[data-k="pct"]', a).value = 30;

    var b = panel('b');
    $('[data-k="name"]', b).value = 'Rice 5 kg';
    $('[data-k="size"]', b).value = 5000;
    $('[data-k="unit"]', b).value = 'g';
    $('[data-k="mrp"]', b).value = 520;
    $('[data-k="qty"]', b).value = 3;
    $('[data-k="type"]', b).value = 'bxgy';
    $('[data-k="buyX"]', b).value = 2;
    $('[data-k="getY"]', b).value = 1;

    render();
  }

  function clearAll() {
    OFFERS.forEach(function (side) {
      var el = panel(side);
      $('[data-k="name"]', el).value = '';
      $('[data-k="size"]', el).value = '';
      $('[data-k="mrp"]', el).value = '';
      $('[data-k="qty"]', el).value = 1;
      $('[data-k="type"]', el).value = 'none';
    });
    $('#oldSize').value = '';
    $('#oldPrice').value = '';
    $('#newSize').value = '';
    $('#newPrice').value = '';
    render();
  }

  document.addEventListener('input', render);
  document.addEventListener('change', render);
  $('#example').addEventListener('click', loadExample);
  $('#reset').addEventListener('click', clearAll);

  render();
})();

const D = require('../calc.js');

let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = Math.abs(got - want) < 0.005;
  if (ok) { pass++; console.log('  ok   ' + name + ' = ' + got); }
  else { fail++; console.log('  FAIL ' + name + ' got ' + got + ' want ' + want); }
}

console.log('offer totals');
eq('20% off one pack of 120', D.offerTotal({ mrp: 120, qty: 1, type: 'pct', pct: 20 }), 96);
eq('20% off three packs', D.offerTotal({ mrp: 120, qty: 3, type: 'pct', pct: 20 }), 288);
eq('buy 2 get 1 free, 3 packs', D.offerTotal({ mrp: 120, qty: 3, type: 'bxgy', buyX: 2, getY: 1 }), 240);
eq('buy 2 get 1 free, 6 packs', D.offerTotal({ mrp: 120, qty: 6, type: 'bxgy', buyX: 2, getY: 1 }), 480);
eq('buy 2 get 1 free, 4 packs (1 free only)', D.offerTotal({ mrp: 120, qty: 4, type: 'bxgy', buyX: 2, getY: 1 }), 360);
eq('50% off 2nd item, 2 packs', D.offerTotal({ mrp: 100, qty: 2, type: 'second', secondPct: 50 }), 150);
eq('50% off 2nd item, 3 packs', D.offerTotal({ mrp: 100, qty: 3, type: 'second', secondPct: 50 }), 250);
eq('flat 50 off', D.offerTotal({ mrp: 520, qty: 1, type: 'flat', flat: 50 }), 470);
eq('no offer', D.offerTotal({ mrp: 520, qty: 1, type: 'none' }), 520);

console.log('deals written as a plain discount');
eq('buy 2 get 1 free = 33.3% off', D.equivalentDiscount({ mrp: 120, qty: 3, type: 'bxgy', buyX: 2, getY: 1 }), 33.333);
eq('buy 1 get 1 free = 50% off', D.equivalentDiscount({ mrp: 200, qty: 2, type: 'bxgy', buyX: 1, getY: 1 }), 50);
eq('50% off 2nd = 25% off the pair', D.equivalentDiscount({ mrp: 100, qty: 2, type: 'second', secondPct: 50 }), 25);

console.log('price per 100 g');
eq('rice 1 kg at 120', D.unitPrice({ mrp: 120, qty: 1, size: 1000, unit: 'g', type: 'none' }), 12);
eq('rice 5 kg at 520', D.unitPrice({ mrp: 520, qty: 1, size: 5000, unit: 'g', type: 'none' }), 10.4);
eq('5 kg pack, 10% off', D.unitPrice({ mrp: 520, qty: 1, size: 5000, unit: 'g', type: 'pct', pct: 10 }), 9.36);
eq('milk 500 ml at 30', D.unitPrice({ mrp: 30, qty: 1, size: 500, unit: 'ml', type: 'none' }), 6);
eq('soap per piece', D.unitPrice({ mrp: 45, qty: 1, size: 1, unit: 'pc', type: 'none' }), 45);

console.log('comparing two offers');
let c = D.compare(
  { mrp: 120, qty: 1, size: 1000, unit: 'g', type: 'none' },
  { mrp: 520, qty: 1, size: 5000, unit: 'g', type: 'none' }
);
eq('big pack wins', c.winner === 'b' ? 1 : 0, 1);
eq('it is 15.4% cheaper', c.diffPct, 15.38);

c = D.compare(
  { mrp: 120, qty: 1, size: 1000, unit: 'g', type: 'pct', pct: 30 },
  { mrp: 520, qty: 1, size: 5000, unit: 'g', type: 'none' }
);
eq('a discount flips the winner', c.winner === 'a' ? 1 : 0, 1);

c = D.compare(
  { mrp: 120, qty: 1, size: 1000, unit: 'g', type: 'none' },
  { mrp: 110, qty: 1, size: 1000, unit: 'ml', type: 'none' }
);
eq('different units are refused', c.note.indexOf('different units') >= 0 ? 1 : 0, 1);

console.log('same price, smaller pack');
let s = D.shrinkflation({ oldSize: 500, oldPrice: 50, newSize: 450, newPrice: 50 });
eq('size fell 10%', s.sizeChange, -10);
eq('cost per gram rose 11.1%', s.priceChange, 11.111);
eq('it is the same sticker price', s.samePrice ? 1 : 0, 1);
s = D.shrinkflation({ oldSize: 1000, oldPrice: 100, newSize: 1000, newPrice: 120 });
eq('same pack, price up 20%', s.priceChange, 20);

console.log('');
console.log(pass + ' checks passed' + (fail ? ', ' + fail + ' FAILED' : ''));
process.exit(fail ? 1 : 0);

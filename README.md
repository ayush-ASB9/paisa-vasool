# DealCheck

A small commerce project: what a shop offer actually costs.

One page, no framework, no login, no server. Everything is calculated in the browser.

## What it does

**1. Two packs, same shelf.** Put each pack in its own column: pack size, sticker price, how many you are buying, and the offer. The tool turns every offer into a price per 100 g (or per 100 ml, or per piece), so a "50% off" tag can be compared honestly with "buy 2 get 1 free".

Offers it understands:

- no offer, full price
- % off
- ₹ off the bill
- buy X get Y free
- % off the 2nd item

Each column shows what you pay and what that works out to per unit, plus the offer written back as a flat discount ("buy 2 get 1 free = 33.3% off").

**2. Same price, smaller pack.** The quiet trick. Enter the old pack and price, then the new pack and price. It reports how much the pack shrank and how much more you now pay per 100 g. This is shrinkflation, and Indian shelves are full of it (500 g to 450 g at the same ₹50 is an 11.1% rise).

## The layout

It is built to look like a printed comparison sheet rather than an app: a white sheet of paper dropped on a dark green desk, a masthead ruled with a double line instead of a toolbar, sections numbered 01 and 02 in the left gutter, the two packs sharing a column split by a single hairline, and the verdict set as a block of ink in the right margin.

The type is doing most of the work: serif for names, figures and section numbers, a grotesque for body copy, and small mono capitals for every field label, with nothing functional under 11px. Numbers are tabular and right-aligned, so prices line up like a ledger. The only colour is one green plus one red for the warning.

The palette is deliberately cool (ink `#101c17`, paper `#f8faf7`, accent `#0b6b4a`) rather than the warm cream that AI-generated pages default to.

Checked with [Impeccable](https://impeccable.style)'s detector at 1400px and 390px: no design anti-patterns reported.

## The bits around it

- **Typical shelves** — Rice, Atta, Milk, Oil, Detergent, Biscuits fill both columns with realistic pack sizes and prices, so the page is useful in one tap. The Detergent shelf is the good one: a 1 kg pack on "buy 2 get 1 free" beats the 4 kg pack.
- **Verdict rail** — the darker card on the right (on top on a phone) names the cheaper pack, the price per unit, how much less it is, and a two-bar comparison.
- **Copy link** — the whole page state goes into the URL (`#s=…`), so a comparison can be shared or reopened later.
- **Copy summary** — a plain-text version of the comparison, for pasting into homework or a chat.
- **Autosave** — whatever you last typed is restored next time (localStorage, never sent anywhere).

## Things it teaches

- **A discount is only real when it is measured per unit.** A big pack usually beats a small pack, but a big pack with no offer can lose to a small pack with 30% off. That is the whole trick of shelf placement.
- **Offers are not the number printed on them.** Buy 2 get 1 free sounds like 50% off but it is 33.3%, because you pay for 2 of every 3.
- **"50% off the 2nd item" is 25% off the pair.**
- **Shrinkflation:** the price can stay the same and still be a price rise.
- **The shop is allowed to sell below MRP.** MRP is the maximum retail price, not a fixed price.

## Files

| file | what it is |
| --- | --- |
| `index.html` | the page (logo is an inline SVG, no image files) |
| `styles.css` | the printed-sheet look: paper and ink, hairline rules, mono labels, serif figures, phone layout |
| `app.js` | the UI: presets, live recalculation, share link, summary, autosave |
| `calc.js` | all the maths, no DOM, tested in node |
| `test/deal.test.js` | 25 checks |

## Run it

Open `index.html` in a browser. That is the whole app.

## Tests

```
node test/deal.test.js
```

25 checks: offer totals for each offer type, buy 2 get 1 free on 3/4/6 packs, the equivalent flat discount, price per 100 g, comparing two offers, unit mismatch, shrinkflation.

## Put it on Vercel

1. Push this folder to a GitHub repo.
2. vercel.com → Add New → Project → import the repo.
3. Framework preset: **Other**. Build command: empty. Output directory: empty.
4. Deploy.

No environment variables, no database, no API keys, no AI.

## What to say when you present it

**Objective:** help a shopper work out which pack is worth it, and see through an offer.

**One thing to demo:** click **Detergent**. The 1 kg pack looks like the expensive one, but with "buy 2 get 1 free" it is ₹14 per 100 g against ₹16 for the 4 kg pack, so the small pack wins. Then change the 1 kg offer to "no offer" and watch the verdict flip back.

**One limitation to mention:** the tool assumes offers apply to whole packs, and it ignores shelf life, so buying 15 kg of rice is only smart if you will eat it. A real store app also has wastage and storage costs.

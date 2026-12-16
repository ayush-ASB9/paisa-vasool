# DealCheck

A small commerce project: what a shop offer actually costs.

One page, no framework, no login, no server. Everything is calculated in the browser.

## What it does

**1. Two offers, same shelf.** Put each pack in its own column: pack size, sticker price, how many you are buying, and the offer. The tool turns every offer into a price per 100 g (or per piece), so a "50% off" tag can be compared with "buy 2 get 1 free" honestly.

Offers it understands:

- no offer, full price
- % off
- ₹ off the bill
- buy X get Y free
- % off the 2nd item

**2. Same price, smaller pack.** The quiet trick. Enter the old pack and price, then the new pack and price. It reports how much the pack shrank and how much more you now pay per 100 g. This is shrinkflation, and Indian shelves are full of it (500 g to 450 g at the same ₹50 is an 11.1% rise).

## Things it teaches

- **A discount is only real when it is measured per unit.** Big pack beats small pack, but a big pack with no offer can lose to a small pack with 30% off. That is the whole trick of shelf placement.
- **Offers are not the number printed on them.** Buy 2 get 1 free sounds like 50% off but it is 33.3%, because you pay for 2 of every 3.
- **"50% off the 2nd item" is 25% off the pair.**
- **Shrinkflation:** the price can stay the same and still be a price rise.
- **The shop is allowed to sell below MRP.** MRP is the maximum retail price, not a fixed price.

## Files

```
index.html      the page
styles.css      design
app.js          the UI, live recalculation on every keystroke
calc.js         all the maths, no DOM, tested in node
test/deal.test.js
```

## Run it

Open `index.html` in a browser. That is the whole app.

## Tests

```
node test/deal.test.js
```

25 checks: offer totals for each offer type, buy 2 get 1 free on 3/4/6 packs, the equivalent flat discount, price per 100 g, comparing two offers, unit mismatch, shrinkflation.

## Put it on Vercel

1. Push this folder to a GitHub repo.
2. vercel.com, Add New, Project, import the repo.
3. Framework preset: **Other**. Build command: empty. Output directory: empty.
4. Deploy.

No environment variables, no database, no API keys.

## What to say when you present it

Objective: help a shopper work out which pack is worth it, and see through an offer.

One thing to demo: press **Load an example**, then change the rice from 5 kg to 2 kg and watch the verdict flip. Or switch Offer B from "buy X get Y free" to "% off" with 33 and watch the price go back to exactly the same.

One limitation to mention: the tool assumes offers apply to whole packs, and it ignores shelf-life, so buying 15 kg of rice is only smart if you will eat it. A real store app also has wastage and storage costs.

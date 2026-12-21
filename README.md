# Seminar Block Booking

Books rooms without clashes, shows the booked head count at any moment, and
reports how long the block's power and AC must run.

## Run it
    npm start        # then open http://localhost:8000
    npm test         # needs Node 20 or later
Opening index.html directly from disk will not work (JavaScript modules need a server).

## Your task
Implement the three structures in `js/structures/`. Each file now holds a slow
list-based stand-in so the site works from the start.

| Feature | File | Structure | Per date |
|---|---|---|---|
| No clashes | intervalTree.js | Interval tree | one per room |
| Head count | segmentTree.js | Segment tree | one |
| Power and AC time | unionTree.js | Union tree | one |

For each: replace the stand-in, set `isStandIn = false`, run `npm test`.
The tests check answers, not speed, so passing does not prove you built a tree.
Be ready to explain the cost of every operation.

## Assumptions
- Times are whole minutes within one day. Intervals are [start, end).
- Head count means people declared on bookings, not a sensor count.
- Power and AC run exactly while at least one room is booked (no pre-cooling).
- Bookings are saved in each visitor's own browser. Two people on two devices do
  not see each other's bookings; a real deployment needs a shared server that
  does the clash check.

## Publish on GitHub
1. Create an empty repository on GitHub.
2. In this folder:

        git init
        git add .
        git commit -m "Starter: website and tests"
        git branch -M main
        git remote add origin https://github.com/YOUR-NAME/seminar-block.git
        git push -u origin main

3. For a live site: Settings, Pages, Deploy from a branch, `main`, `/ (root)`.
4. Commit each structure separately so the history shows who wrote what.

# Laying out a metro map

The renderer routes, offsets and labels for you, but the station coordinates are yours. Good coordinates are most of what makes a map look designed. Work through these steps in order.

## 1. Decide what the axes mean

Pick one reading direction and stick to it:

- **Time or flow runs left to right.** Histories, roadmaps, pipelines, request flows, learning paths.
- **Each line owns a row.** Rows sit 3 units apart (y = 0, 3, 6, 9 …). Lines leave their row only to reach an interchange.
- Put the line with the most interchanges in the middle row so others can reach it from both sides.

```
y=0   Theory   ●───●───●───●╮
                             ╲
y=3   Core     ●───●───●───●───◉───●───●      ◉ = interchange
                             ╱
y=6   Practice ●───●───●───●╯
```

## 2. Space the stations

- Along a line: 2 units apart for short labels, 3 for labels with notes or long names. Never less than 1.
- Count the label width: at the default size a grid unit is 64 px, and a label of about 9 characters fits in 1 unit. A label with a note like `2014 · plus attention` needs about 2.5 units.
- Labels alternate above and below automatically when neighbours are close, but even spacing reads better than crowded clumps.

## 3. Use exact diagonals

The renderer only draws horizontal, vertical and 45° segments. Between two stations it draws:

- a straight line when they share a row or column, or when |dx| = |dy|;
- otherwise a straight part plus a diagonal part (one bend), choosing whichever keeps the line smoothest.

So moving from row 0 to row 3 takes 3 units of x: `@6,0` to `@9,3`. Plan the columns where lines change rows with this in mind.

## 4. Patterns

**Trunk and branches** (a shared core that splits):

```
## Core
- A @0,3
- B @3,3
- C @6,3
## Up
- C
- D @9,0
- E @12,0
## Down
- C
- F @9,6
- G @12,6
```

**Shared stretch** (two lines running side by side): list the same consecutive stations on both lines. They are drawn in parallel and split cleanly where they diverge.

```
## Red
- A @0,0
- B @3,3
- C @6,3
- D @9,0
## Blue
- E @0,6
- B
- C
- F @9,6
```

**Fan-in to a hub** (several lines converging on one big interchange, like "Transformer" or "Database"): put the hub in the middle row, let the main line pass straight through it, and bring the other lines in on diagonals from above and below at different x so their bends don't stack.

**Fan-out from a hub** (several lines leaving one station for different ends, like the outputs of a pipeline or the fates of characters): send each line out of the hub in its own direction (north, north-east, east, south-east, south). Two lines that leave in the same direction are drawn on top of each other until they part (`check` reports `overlap`), so either give them different directions or let them share the next station too.

**One line goes straight through.** Where two lines meet, let at least one of them pass straight through the interchange. If both turn there and one leaves in line with where the other arrived, the eye follows the straight stroke and one line seems to change colour into the other (`check` reports `swap`). Move a neighbouring station so one line runs straight, or add a waypoint.

**Loop** (a cycle like a feedback loop or a sprint): end the line on its first station.

```
## Sprint
- Plan @0,0
- Build @4,0
- Test @4,3
- Review @0,3
- Plan
```

**Y-branch on one line**: use `+ Station` to restart from a station the line already visited.

**Architecture zones**: place the stations of each layer in a column band, then add `zone: Layer @ x1,y1 x2,y2` from the first to the last of those stations. The zone grows by itself to fit their labels and its own name, so don't pad it by hand. Leave at least one unit between zones.

**Bundles that turn**: when several parallel lines change direction, let them turn one unit before or after a shared station, never exactly on it. A turn on an interchange tilts its marker (`check` reports `tilt`). Add a waypoint on each line, such as `- @12,3`, to put the turn where you want it.

**Entry points → shared pipeline → outputs** (the usual codebase shape): bring each entry point in on its own row, merge them into one trunk on the middle row, then fan out to the outputs. A long trunk leaves empty bands above and below its middle; hang a short spur or branch into one (for example errors or diagnostics), or tighten the trunk's spacing to 2.

**River**: a river is decoration, not data. Run it between two rows, from just outside the left edge to just outside the right edge, with gentle y wobble (±0.3): `river: -1,1.6 6,1.3 12,1.8 20,1.4 | THE DATA STREAM`.

## 5. Avoid the classic problems

| Problem | Fix |
| --- | --- |
| `overlap`: two lines drawn on the same track | Give them shared stations along that stretch, or move one line to another row. |
| `through`: a line passes over a station it doesn't serve | Move the station up or down half a row, or add a waypoint `- @x,y` to steer the line around it. |
| `label`: a label could not be placed | The message says what the label hits. Space the stations further apart, break the name or the note with `\n`, or, if the message lists free sides, force one with `[n]`, `[se]` … At a hub where lines leave in most directions, no wording helps: reroute one line with a waypoint so two lines leave in the same direction. |
| `swap`: one line seems to turn into another | Both lines turn at the interchange and line up across it. Let one pass straight through. |
| `tilt`: an interchange marker is slanted | A line turns exactly on the station while it shares track there (the message names it). This also happens when one line starts or ends where another turns into the bundle. Add a waypoint on the turning line one unit before the station, or move the station one unit along the shared track. |
| Lines cross between stations | Swap the order of rows, or cross at an interchange instead. A few crossings are fine. |
| Zigzag (a line keeps bending) | Put consecutive stations on the same row, or on exact diagonals. |
| Map too wide and flat (`shape` note) | Cut minor stations, or reduce spacing to 2 to 2.5. If it is still too wide, let the line turn down and come back right to left on a lower row (a U-turn); readers follow the line, so the order still reads. |
| Big empty corner or band (`space` note, with its coordinates) | Move the shortest line or a branch into it, tighten the spacing there, or add a zone or river. The title, legend and footnote always sit outside the map, so they can't fill it. |

## 6. Iterate with the grid

`metro render map.metro --debug -o draft.png` draws the coordinate grid under the map, with the numbers along all four edges and a darker line every 5 units. Look at it, adjust coordinates, re-run `check`, and render again. For a big map, look at one area at a time: `metro png map.metro --crop 10,0,18,6 -o hub.png` (add `--debug` to keep the grid numbers) draws only the window from x 10 to 18 and y 0 to 6, plus half a unit of margin.

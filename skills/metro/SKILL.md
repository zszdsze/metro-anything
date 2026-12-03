---
name: metro
description: Turn anything into a subway map. Draws learning paths, codebases and system architectures, request and data flows, product roadmaps, histories, processes and stories as clean transit-style metro maps (SVG, interactive HTML and PNG) with a bundled zero-dependency renderer. Use when the user asks for a metro, subway, tube or transit map (地铁图, 地铁线路图, 线路图), or wants to visualize a roadmap, learning path, curriculum, timeline, architecture, workflow, dependencies, user journey, plot, or any set of parallel threads that meet at shared points.
license: MIT
metadata:
  author: zszdsze
  homepage: https://github.com/zszdsze/metro-anything
  version: 0.3.0
---

# Metro: turn anything into a subway map

You draw a subway map of whatever the user cares about.

- A **line** is a thread that runs through the topic: a learning track, a request path, a team, an era, a character.
- A **station** is a stop on that thread: a concept, a component, a milestone, an event.
- An **interchange** is a station that two or more lines share. The places where threads meet are usually the most interesting part of the map, so design around them.

You write a short `.metro` file in a Markdown-like format, and the bundled CLI does the rest: 45° routing, parallel tracks, interchange markers, label placement, legend, and export to SVG, interactive HTML and PNG. Never hand-write SVG.

## Run the CLI

The CLI is `scripts/metro.mjs` in the folder that contains this SKILL.md. It needs Node 18+ and nothing else. Keep the quotes: skill folders often have spaces in their path.

```bash
M="<this-skill-folder>/scripts/metro.mjs"
node "$M" new roadmap > map.metro          # starter: roadmap | architecture | history | plan | story   (add --lang zh)
node "$M" check map.metro                  # lint; fix every error and warn
node "$M" render map.metro --png           # writes map.svg, map.html and map.png
node "$M" render map.metro --debug -o draft.png   # grid with coordinates on the edges, for laying out
node "$M" render map.metro --theme night -o night.png   # classic | night | paper, without overwriting map.svg
```

PNG export uses a local Chrome, Edge, Brave or Chromium in headless mode. If none is installed, deliver the SVG and HTML; the HTML page has a PNG button.

## Workflow

1. **Gather the facts.** Read the code, docs or sources the map is about. A map looks authoritative, so it must be right: check dates and names, and leave out what you cannot verify.
2. **Design the network before any coordinates.** List 3 to 6 lines (each a coherent thread with a 2 to 6 word description), 4 to 12 stations per line, and the interchanges. Aim for 15 to 45 stations. Several real interchanges beat many lonely lines.
3. **Sketch the layout.** Decide what the axes mean (time or flow left to right, one row per line) and where lines climb or dive at 45° to meet. See the layout rules below.
4. **Write `map.metro`.** Use the user's language for every visible word. The credit and the HTML page's buttons follow the map's language (Chinese or English; `lang:` overrides it, `credit: off` removes the credit).
5. **Check.** Run `check` and fix every `error` and `warn`; each message says how. Notes are advice.
6. **Render and look.** Run `render map.metro --png` and look at the PNG if you can view images. `check` catches geometry; your eyes catch the rest: cramped labels, hugging lines, zigzags, empty areas and lopsided shapes. A large map is downscaled when you view it, so also look at the busy parts up close: `png map.metro --crop 10,0,18,6 -o hub.png` draws only that window (grid units). Two to four passes is normal.
7. **Deliver.** Give the paths to `map.html` (interactive: zoom, pan, hover or click a line to focus it, download PNG or SVG), `map.svg` and `map.png`, plus one or two sentences on what the map shows. Mention the other themes.

## The .metro format

```markdown
# Title of the map
> Subtitle (optional; repeat the line for a second line of subtitle)

// Lines starting with // are comments. Settings go anywhere outside a line.
// theme: classic | night | paper. footnote: small print, bottom left.
theme: classic
footnote: Sources: …

## Line name [red] | Short description for the legend
- First station @0,2 [major] | 1950
- Second station @3,2 | a short note under the label
- Third @6,2 [n]
// No @: a new station continues the row, one step further right (here @9,2).
- Fourth

## Another line #0F62C9
// A name that already exists is an interchange: no @ needed.
- Second station
- New stop @3,5 [planned]
// + starts a branch of this line from any station already on the map.
+ Second station
- Branch end @6,-1
```

This block is itself a valid map. Comments must be on their own line: a `#` after a station is not a comment.

- **Coordinates** are grid units. x grows to the right, y grows downward. Integers are easiest; decimals work too (`@4.5,7.5`). A new station without `@x,y` continues its line on the same row, one step further right (the line's last step along that row, or 3); `check` lists where it put them. Place explicitly every station where a line starts or changes row.
- **Colors:** `[red] [blue] [green] [orange] [purple] [teal] [pink] [brown] [navy] [lime] [yellow] [grey]` or a hex like `#E1251B`. Leave it out to use the theme palette, or put a colour word in the name ("Blue Line", "红线").
- **Station options**, in `[ ]` or after the coordinates, several in one bracket if needed (`[major nw]`): `n s e w ne nw se sw` (which side the label goes), `major` (bold and larger), `planned` (dashed, for future items).
- **Notes** after `|` sit under the label in small type. Keep them under about 30 characters.
- **Line breaks** with `\n`, in names and in notes: `- Crossing the\nThreshold @9,2 | the hero\nleaves home`.
- `- @x,y` with no name is a **waypoint** that steers a line without a station.
- **Extras:** `zone: Name @ x1,y1 x2,y2` (shaded area behind a group of stations; give the corners of the stations it holds, and it grows to fit their labels and its own name), `river: x,y x,y x,y | Name` (decorative river the lines bridge over), `transfer: A ~ B` (walking link between two stations), `legend: none`, `credit: off`.

The full reference, including every edge case, is in [references/syntax.md](references/syntax.md).

## Layout rules that make it look like a real map

- **Give the axes a meaning.** Time or flow runs left to right; each line gets its own row.
- **Rows 2.5 to 3 units apart, stations 2 to 3 apart.** Labels with notes need about 3 between stations. Never closer than 1.
- **Exact 45° diagonals.** To move between rows, change x by the same amount as y: from `@6,1` to `@9,4`. Other offsets get an automatic bend, which works, but true diagonals look deliberate.
- **Shared track means shared stations.** When two lines run together, list the same consecutive stations on both; the renderer draws them side by side. Two lines on the same row with no shared stations will be drawn on top of each other (`check` reports `overlap`).
- **No phantom stops.** A line must not pass through a station it does not serve (`check` reports `through`). Nudge the station off the track or steer the line with a waypoint.
- **Interchanges are the hubs.** Plan 2 to 6 places where lines really meet, and mark the 3 to 6 most important stations `[major]`. Every station on a shared trunk is technically an interchange too; that is fine, `[major]` is what tells the reader where the hubs are: it gets a bold label and a bigger marker (a ring where it spans up to three tracks), and markers also grow with the number of lines.
- **One line goes straight through.** Where two lines meet, let at least one pass straight through the interchange; if both turn and line up across it, one seems to change colour into the other (`check` reports `swap`).
- **Don't bend a bundle at an interchange.** When parallel lines turn, put the turn one unit before or after the shared station (or add a waypoint), or its marker is drawn at a slant (`check` reports `tilt`).
- **Compact and balanced.** Aim for roughly 2:1 to 3:1 width to height with three or four lines; with five or more, about 1.5:1 is normal (let two short lines share a row to widen it). No big empty regions (`check` notes them as `space`, with their coordinates). The title sits above the map and the legend below it, so they can't fill an empty corner. If a quadrant or a band is empty, move a line or a branch into it, or tighten the spacing there. Very wide maps shrink badly in chats and READMEs (`check` notes `shape`).
- **Labels choose their own side.** Only add `[n]`, `[se]` and so on when `check` reports a label collision or the PNG shows one.

Patterns for trunks, branches, loops, fan-in and fan-out, bundles that turn, and architecture zones are in [references/layout.md](references/layout.md).

## Recipes

[references/recipes.md](references/recipes.md) has worked skeletons for each kind of map:

- learning path or curriculum
- codebase or system architecture, request or data flow
- product roadmap with planned items
- history or timeline
- process, pipeline or org
- story or plot (characters as lines)
- comparison of options or career paths

## Quality bar

- `check` reports zero errors and zero warnings.
- Every label is readable and nothing overlaps.
- Facts are verified; years and short context live in notes.
- The map reads at a glance: the title says what it is, the legend says what each line is, and the interchanges show where the story turns.

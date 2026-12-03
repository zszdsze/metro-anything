# .metro syntax reference

A `.metro` file is plain text that also reads as Markdown. One statement per line. Blank lines, `// comments`, `<!-- comments -->` and code fences (```` ``` ````) are ignored, so a map pasted inside a fenced block still works.

## Header

| Line | Meaning |
| --- | --- |
| `# Title` | Map title. Only the first one counts. `\n` in the text is not needed; keep titles short. |
| `> Subtitle` | Subtitle. Repeat `>` lines for more lines of subtitle. |
| `title: …` / `subtitle: …` | Same as above, as settings. |

## Settings (`key: value`)

| Key | Values | Default |
| --- | --- | --- |
| `theme` | `classic` (white), `night` (dark), `paper` (cream, serif title). Aliases: light, dark, vintage. | `classic` |
| `legend` | `auto`, `none` | `auto` |
| `credit` | `on`, `off` (the small "drawn with metro-anything" in the corner, "用 metro-anything 绘制" on a Chinese map) | `on` |
| `lang` | `en`, `zh`: the language of the credit and of the HTML page's hint and buttons. Detected from the map's words when left out. | auto |
| `footnote` | Any text, shown in small print at the bottom left. | none |
| `grid` | Pixels per grid unit, 30 to 200. Line width and text scale with it. | `64` |
| `line-width` | Override the line thickness in pixels. | grid × 0.13 |
| `zone` | `Name @ x1,y1 x2,y2 [#hex]`: a shaded rounded rectangle behind the stations from corner to corner. Give the corners of the stations it should hold: it adds half a unit of padding and then grows to fit those stations' labels. The zone name goes in whichever corner no line crosses (the zone grows a little to hold it if needed). Repeatable. | none |
| `river` | `x,y x,y x,y … \| Label`: a smooth decorative river through the points, drawn under the lines. Repeatable. | none |
| `transfer` | `Station A ~ Station B`: a walking connection drawn between two stations. Repeatable. | none |

Unknown keys produce a warning and are ignored.

## Lines

```
## Name [options] #hex | Description
```

- Everything before `|` is the name (shown in the legend and on hover). The description after `|` appears under the name in the legend.
- Colour: a hex code (`#E1251B`, `#0F6`) or one of the palette names in brackets: `[red] [blue] [green] [orange] [purple] [teal] [pink] [brown] [navy] [lime] [yellow] [grey]`. Palette names adapt to the theme (night uses brighter versions). Hex codes that match the classic palette adapt too.
- No colour: a colour word in the name is used, otherwise the next unused palette colour. English colour words count anywhere in the name (`Blue Line`); Chinese ones only as a colour line (`红线`, `蓝色线路`) or a name that is just the colour (`绿`), so names such as `红孩儿` or `金山寺` keep their palette colour.
- `[dashed]` draws the whole line dashed (a line under construction).

## Stations

```
- Name @x,y [options] | note
```

- `@x,y` places the station on the grid. Also accepted: `@ x, y`, `@(x, y)`, `@x y`. Give each station its position **once**; when the same name appears again (on this or another line), leave the position off or repeat the exact same one. A different position is an error.
- Leave `@x,y` off a new station and it continues its line: same row as the station or waypoint before it, one step further right. The step is the line's last step along that row (3 if there is none). If that spot is taken, it moves on by another step. `check` lists every station it placed this way (`auto`). The first station of a line or branch always needs a position.
- Names are matched case-insensitively with whitespace collapsed, so `Machine Learning` and `machine  learning` are the same station.
- `\n` in a name breaks the label onto two lines. The first appearance of the name decides how it is displayed.
- The note after `|` is drawn small under the label. Good for years, numbers, one-line context. `\n` breaks a note onto two lines, which makes a label narrower.
- Options can go in brackets anywhere after the name or bare after the coordinates, and several can share one bracket: `[major nw]`.
  - label side: `n`, `s`, `e`, `w`, `ne`, `nw`, `se`, `sw` (also `up`, `down`, `left`, `right`, `above`, `below`, `^`, `v`, `<`, `>`)
  - `major` (or `!`): bold, slightly larger label and a bigger marker; an interchange across one to three tracks becomes a ring
  - `planned` (or `?`, `future`): dashed marker; track to and from it is dashed
- A station served by two or more lines becomes an interchange automatically and is drawn in white: a capsule across parallel tracks, a ring where lines meet from different directions. Markers grow a little with every line beyond the second.
- Names can contain any characters except `|` (which starts the note) and square brackets (which hold options): `context: fork`, `/init`, `.claude/`, `claude -p`, `C#` all work. `@` starts the position only when numbers follow it, so `@claude` in a note is fine.
- Coordinates can be decimals: `@4.5,7.25`.
- `*` and `•` work as bullets too. A line inside a `## block` that contains `@x,y` but no bullet is accepted as a station.

### Waypoints

```
- @x,y
```

A bullet with coordinates but no name is a waypoint: the line passes through that point without a station. Use waypoints to steer a line around something.

### Branches

```
+ Existing station
- Next station @x,y
```

`+` restarts the current line from a station it already visited (or any known station). The legend shows the line once. Use it for Y-shaped lines.

### Loops

End a line on the station it started from and it becomes a loop.

## Routing rules (what the renderer does)

- Each pair of consecutive stations is joined with horizontal, vertical and 45° segments only. If the two points are not on a straight or exact diagonal, the renderer adds one or two bends and chooses the shape that keeps each line as straight as possible through its stations.
- Lines that list the same consecutive stations share that stretch of track and are drawn side by side, ordered to avoid crossings where they split.
- Corners are rounded; bends right at a station stay tight so the line visibly passes through the station.
- Labels try eight positions around each station and pick the one that does not hit lines, markers or other labels.

## Checks (`metro check`)

| Code | Level | Meaning |
| --- | --- | --- |
| `position` | error | A station has no position, or two different ones. |
| `short-line` | error | A line has fewer than two stations. |
| `orphan`, `branch`, `empty` | error | A station or branch outside a line, or an empty map. |
| `through` | warn | A line passes over a station it does not stop at. |
| `overlap` | warn | Two different lines are drawn on top of each other. |
| `crowded` | warn | Two stations are less than one grid unit apart. |
| `label` | warn | A label could not be placed without touching something. The message names what it hits and, when you forced a side, which sides are free. |
| `swap` | warn | Two lines both turn at an interchange and line up across it, so one seems to turn into the other. A note instead of a warning where three or more lines meet. |
| `tilt` | warn | A line turns exactly at an interchange while sharing track, so the marker is slanted. The message names the line; add a waypoint on it or move the station along the shared track. |
| `option`, `token`, `syntax`, `zone`, `river`, `transfer`, `theme` | warn | Something was not understood and was ignored. |
| `crossings` | note | Lines cross between stations (fine, but fewer reads better). |
| `long-label` | note | A label is long; consider `\n`. |
| `size` | note | Very many stations for one map. |
| `shape` | note | The rendered map is much wider than tall (over about 2.6:1, measured on the image, not the grid). |
| `space` | note | A large empty area inside the map; the message gives its grid coordinates. |
| `auto` | note | Stations placed automatically along their row, with the positions chosen. |

`metro check --json` prints `{ ok, diagnostics: [{level, code, message, line}], stats }`. Exit code 1 means errors (or warnings with `--strict`).

## Output

- **SVG**: standalone, no external files, works in browsers, Figma, Keynote and Inkscape. The original `.metro` source is embedded in `<metadata id="metro-source">`, so the map can be re-edited later.
- **HTML**: the same SVG with zoom (wheel), pan (drag), line focus (hover or click a line or legend item), and buttons to download SVG or PNG.
- **PNG**: rendered by a local headless Chrome, Edge, Brave or Chromium at `--scale` (default 2) for crisp text.

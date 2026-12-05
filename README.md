<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.png">
    <img src="assets/banner.png" width="760" alt="A subway map whose five coloured lines (Roadmaps, Codebases, Learning Paths, Histories, Stories) converge on a station called Your Agent, then run side by side through '.metro file' to a terminus called Subway Map.">
  </picture>
</p>

<h3 align="center">Turn anything into a subway map.</h3>

<p align="center">
An agent skill for <b>Claude Code</b>, <b>Codex</b>, <b>Cursor</b>, <b>Gemini CLI</b>, <b>OpenCode</b> and any agent that reads Agent Skills.<br>
Learning paths, codebases, roadmaps, histories and stories become clean transit-style maps: SVG, interactive HTML and PNG.
</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skill-metro-1b1b1f?style=flat-square" alt="Agent Skill"></a>
  <a href="#install"><img src="https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat-square" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/dependencies-0-1b1b1f?style=flat-square" alt="Zero dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1b1b1f?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/zszdsze/metro-anything/actions/workflows/ci.yml"><img src="https://github.com/zszdsze/metro-anything/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://zszdsze.github.io/metro-anything/"><b>Live playground</b></a> ·
  <a href="#gallery">Gallery</a> ·
  <a href="#install">Install</a> ·
  <a href="#what-can-you-map">Ideas</a> ·
  <a href="#the-metro-format">Format</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

---

Ask your agent for a subway map of anything. It researches the topic, designs the network (which threads become lines, where they meet), and writes a 40-line text file. The bundled renderer does the cartography: 45° routing, parallel tracks, interchange capsules, labels that dodge each other, a legend. Then the agent lints the map, looks at the PNG, and fixes what it sees.

<p align="center">
  <img src="assets/demo.gif" width="760" alt="Animation: a .metro text file is typed line by line in an editor (Learn, Build and Data lines with stations such as Python, Prompting, Tool calls, RAG and Launch) while the subway map below it grows to match.">
  <br><sub>The agent writes a few lines of text. metro-anything draws the map.</sub>
</p>

```text
/metro the history of AI as a subway map
```

<p align="center">
  <a href="examples/ai-history.svg"><img src="examples/ai-history.png" alt="The AI Metro: five lines (Symbolic AI, Language Models, Neural Networks, Reinforcement Learning, Generative Media) from the Turing Test in 1950 to agents in 2025, meeting at ELIZA, Transformer, GANs and ChatGPT, with a river called The Data Stream."></a>
  <br><sub><a href="examples/ai-history.metro"><code>examples/ai-history.metro</code></a>: 54 lines of text in, the map out. Click for the full-size SVG.</sub>
</p>

## Quick start

```bash
npx skills add zszdsze/metro-anything
```

Then, in Claude Code (or `$metro` in Codex):

```text
/metro how a request flows through this codebase
/metro a learning path for Rust, from zero to async
/metro our 2027 roadmap, planned items dashed
```

No API keys, no `npm install`. The renderer is one zero-dependency JavaScript file that runs on Node 18+ (and in the browser).

## Gallery

<table>
  <tr>
    <td colspan="2"><a href="examples/claude-code.svg"><img src="examples/claude-code.png" alt="The Claude Code Metro in the paper theme: six lines (Subagents, Instructions and Memory, Skills and Commands, Tools and MCP, Automation, Permissions and Control) run from CLAUDE.md, SKILL.md, settings.json and the built-in tools to a four-line hub at Plugins, with interchanges at Auto memory, context: fork, settings.json and PreToolUse."></a></td>
  </tr>
  <tr>
    <td colspan="2"><sub><b>Product.</b> The Claude Code Metro: six ways to extend, customize and automate Claude Code, and the stations where they meet (Plugins is the four-line hub). An agent drew it with the skill and checked every station against the Claude Code docs and CLI help. <a href="examples/claude-code.metro">source</a></sub></td>
  </tr>
  <tr>
    <td colspan="2"><a href="examples/how-metro-works.svg"><img src="examples/how-metro-works.png" alt="How a .metro File Becomes a Picture: the CLI, the playground and the gallery build each enter on their own line, merge into one trunk through compile(), parse(), routing, parallel tracks, label placement and lint() inside a metro-core.mjs zone, then fan out to the HTML page, the live preview and a png.mjs zone that drives headless Chrome."></a></td>
  </tr>
  <tr>
    <td colspan="2"><sub><b>Codebase.</b> An agent read this repository with the skill and traced how a <code>.metro</code> file becomes a picture: three ways in, one shared <code>compile()</code>, a zone per module. <a href="examples/how-metro-works.metro">source</a></sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="examples/llm-engineer.svg"><img src="examples/llm-engineer.png" alt="The LLM Engineer Metro: Foundations runs into a Transformers hub, then splits into Training, Serving and Applications lines that rejoin at Production AI."></a></td>
    <td width="50%"><a href="examples/ai-agent.svg"><img src="examples/ai-agent.png" alt="Anatomy of an AI Agent, night theme: a diamond-shaped loop line (Think, Act, Observe, Reflect) with task, tools, memory and subagent lines attached."></a></td>
  </tr>
  <tr>
    <td><sub><b>Learning path.</b> The LLM Engineer Metro: four lines, two hubs, one river. <a href="examples/llm-engineer.metro">source</a></sub></td>
    <td><sub><b>Architecture.</b> Anatomy of an AI Agent, with a loop line, in the <code>night</code> theme. <a href="examples/ai-agent.metro">source</a></sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="examples/three-kingdoms.zh.svg"><img src="examples/three-kingdoms.zh.png" alt="Romance of the Three Kingdoms as a subway map in the paper theme: the Wei, Shu and Wu lines braid together at the campaign against Dong Zhuo and the Battle of Red Cliffs, with the Yangtze river flowing under them."></a></td>
    <td width="50%"><a href="examples/llm-engineer.zh.svg"><img src="examples/llm-engineer.zh.png" alt="The LLM engineer learning map in Chinese."></a></td>
  </tr>
  <tr>
    <td><sub><b>Story.</b> Romance of the Three Kingdoms (三国演义), Wei, Shu and Wu braided across a century, in the <code>paper</code> theme. <a href="examples/three-kingdoms.zh.metro">source</a></sub></td>
    <td><sub><b>Any language.</b> The same learning path in Chinese (大模型工程师学习地铁图). <a href="examples/llm-engineer.zh.metro">source</a></sub></td>
  </tr>
  <tr>
    <td colspan="2"><a href="examples/internet.svg"><img src="examples/internet.png" alt="The History of the Internet, 1945 to 2022: The Web, Commerce, Networks, Social and Mobile lines meet at Email, the World Wide Web, Netscape, AWS, the iPhone and 5G, with a Dot-com bubble zone around Amazon and the crash."></a></td>
  </tr>
  <tr>
    <td colspan="2"><sub><b>History.</b> The History of the Internet, from the Memex (1945) to ChatGPT: five threads that meet at Email, the Web, Netscape, AWS, the iPhone and 5G. Also drawn by an agent with the skill. <a href="examples/internet.metro">source</a></sub></td>
  </tr>
</table>

Every map is also an interactive page: scroll to zoom, drag to pan, hover or click a line to light it up, download PNG or SVG. Try them in the [playground](https://zszdsze.github.io/metro-anything/).

## What can you map?

Anything with threads that run in parallel and meet:

| Map | Lines are | Stations are | Try |
| --- | --- | --- | --- |
| Learning path | tracks of study | topics, in order | `/metro a roadmap to become a data engineer` |
| Codebase | request or data flows | modules and services | `/metro how auth works in this repo` |
| Architecture | paths through the system | components | `/metro our checkout pipeline, with zones for each layer` |
| Product roadmap | teams or workstreams | releases (`planned` = dashed) | `/metro Q1 to Q4 for web, mobile and AI` |
| History | schools, countries, technologies | events, with years | `/metro the history of the internet` |
| Story | characters | scenes; they meet at interchanges | `/metro Journey to the West` |
| Career or onboarding | paths you can take | skills and levels | `/metro frontend vs backend vs ML career paths` |
| Incident or process | actors | steps and hand-offs | `/metro what happened during last week's outage` |

## Install

**Claude Code (plugin)**

```bash
claude plugin marketplace add zszdsze/metro-anything
claude plugin install metro@metro-anything
```

**Any agent (Claude Code, Codex, Cursor, Gemini CLI, OpenCode, …) with the skills CLI**

```bash
npx skills add zszdsze/metro-anything
```

**Let your agent install it.** Paste this into any coding agent:

> Install the metro skill: read https://raw.githubusercontent.com/zszdsze/metro-anything/main/INSTALL.md and follow it.

**By hand.** Copy [`skills/metro`](skills/metro) into your agent's skills folder, for example `~/.claude/skills/metro` for Claude Code or `~/.agents/skills/metro` for Codex.

**Just the renderer**, no agent:

```bash
npx github:zszdsze/metro-anything render map.metro --png
```

PNG export drives a local Chrome, Edge, Brave or Chromium in headless mode. Without one you still get the SVG and the interactive HTML (which has its own PNG button).

## The .metro format

A map is a short Markdown-like file. Lines are `##` headings, stations are list items with grid coordinates, and a station that appears on two lines is an interchange.

```markdown
# The AI Metro
> Seventy-five years of artificial intelligence

## Neural Networks [blue] | Learning from data
- Perceptron @2,7 | 1958
- Backprop @5,7 | 1986
- AlexNet @11,7 [major] | 2012
- Transformer @20,4 [major] | 2017

## Language Models [orange]
- word2vec @13,4 | 2013
- Transformer
- ChatGPT @27,4 [major] | 2022

river: -1,2.7 9,2.9 21,2.8 36,2.5 | THE DATA STREAM
```

- `@x,y` grid position (x right, y down). Give it once; repeat the name elsewhere to share the station. Leave it off and the station continues its line along the same row.
- `[red]` … `[grey]` or `#hex` colours, adapted to each theme. `[major]`, `[planned]`, `[n]`/`[se]`/… label sides.
- `| note` small text under a label. `+ Station` starts a branch. `- @x,y` is a waypoint.
- `zone:`, `river:`, `transfer:`, `theme:`, `footnote:` for the extras.

Full reference: [skills/metro/references/syntax.md](skills/metro/references/syntax.md). Layout craft: [layout.md](skills/metro/references/layout.md). Map recipes: [recipes.md](skills/metro/references/recipes.md).

## CLI

```text
metro render <map.metro> [-o out.svg|out.html|out.png] [--theme classic|night|paper] [--png] [--debug]
metro check  <map.metro> [--json] [--strict]
metro png    <map.metro> [-o out.png] [--scale 2]
metro new    roadmap|architecture|history|plan|story [--lang zh]
metro themes
```

`metro check` is the agent's feedback loop. It reports lines that pass through stations they don't serve, lines drawn on top of each other, crowded stations and labels that could not be placed, each with the fix:

```text
warn  banner.metro:27 "Stories" passes through "History of AI" (6,6) without stopping, between
      "Hero's Journey" and "Your Agent". Move the station off the track, or list it on that line. [through]
```

## How it works

1. **Parse.** The `.metro` file becomes lines, stations and edges. A station name used on several lines is one interchange.
2. **Route.** Every edge is drawn with horizontal, vertical and 45° segments only. Where two stations are not aligned, the router tries each one- or two-bend shape and keeps the one that makes every line run straightest through its stations, avoids other stations and avoids running on top of other lines.
3. **Bundle.** Lines that share stretches of track are drawn side by side. Their order on each stretch is chosen by trying the permutations and counting crossings where they split, so parallel lines peel off cleanly.
4. **Draw.** Corners become concentric arcs, crossings get a casing gap, interchanges become capsules or rings, and planned track is dashed.
5. **Label.** Each label tries eight positions around its station, then further out, and takes the one that touches no line, marker or other label.
6. **Lint and look.** `check` turns geometry problems into plain-language fixes; the skill tells the agent to render a PNG, look at it and iterate.

Because the agent only writes the `.metro` text, it produces about **10× less text than the SVG it gets back** (9× to 11× across the examples), which makes maps faster, cheaper and never syntactically broken.

## What it runs

Everything stays on your machine. The skill runs the readable, unminified, zero-dependency scripts in [`skills/metro/scripts`](skills/metro/scripts) with your local Node.js:

- `metro.mjs` (the CLI) reads the `.metro` file you name and writes `.svg`, `.html` and `.png` next to it, or where `-o` says.
- `png.mjs` makes PNGs by starting your installed Chrome, Edge, Brave or Chromium in headless mode with a throwaway profile in a temp folder, screenshotting a local page, then deleting the folder. Set `METRO_CHROME` to pick the browser.
- `--open` asks your operating system to open the result.

Nothing is downloaded, uploaded or sent anywhere, and the generated HTML page makes no network requests.

## FAQ

**Does it call an API or send my data anywhere?** No. Everything runs locally; the HTML page has no external requests.

**Can I edit the result?** Yes. The SVG is plain and clean (Figma, Illustrator, Inkscape, Keynote all open it), and the original `.metro` source is embedded inside it, so the map can be regenerated later.

**Which fonts?** System fonts (Helvetica Neue, Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK). Chinese, Japanese and Korean labels work.

**Can it lay out the stations by itself?** Partly. A station without `@x,y` continues its line along the same row, so you only place the stations where a line starts or changes row. The agent chooses those, guided by the layout rules in the skill and by `check`. That is what makes the maps look designed rather than generated.

**Mermaid already draws diagrams. Why this?** Flowcharts show boxes and arrows. A metro map shows several threads running in parallel and the exact places where they meet, in a form everybody already knows how to read.

## Also by zszdsze

The whole series, with a gallery of every example, is at **[zszdsze.github.io](https://zszdsze.github.io/)**.

<table>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/periodic-anything"><img src="https://raw.githubusercontent.com/zszdsze/periodic-anything/main/examples/ai-agents.png" alt="The Periodic Table of AI Agents, made with periodic-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/periodic-anything">periodic-anything</a></b>: turn anything into a periodic table. AI concepts, tool stacks, courses, teams and fandoms laid out as classic periodic-table posters, with the same zero-dependency, agent-first design.</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/iceberg-anything"><img src="https://raw.githubusercontent.com/zszdsze/iceberg-anything/main/examples/claude-code.webp" alt="The Claude Code Iceberg, made with iceberg-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/iceberg-anything">iceberg-anything</a></b>: turn anything into an iceberg chart. What everyone knows on the tip and the deep cuts in the abyss, with an explanation and a source for every item and the same zero-dependency, agent-first design.</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/tierlist-anything"><img src="https://raw.githubusercontent.com/zszdsze/tierlist-anything/main/examples/claude-code.webp" alt="The Claude Code Features Tier List, made with tierlist-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/tierlist-anything">tierlist-anything</a></b>: turn anything into a tier list. Ranked from S to D with a reason for every pick, on a page where readers drag the tiles to re-rank and share their own order.</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/alignment-chart-anything"><img src="https://raw.githubusercontent.com/zszdsze/alignment-chart-anything/main/examples/ai-alignment.webp" alt="The AI Alignment Alignment Chart, drawn with alignment-chart-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/alignment-chart-anything">alignment-chart-anything</a></b>: turn anything into an alignment chart. Lawful Good to Chaotic Evil, or any two axes, with a reason and a source in every cell, on a page where readers swap the cells to argue back.</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/tech-radar-anything"><img src="https://raw.githubusercontent.com/zszdsze/tech-radar-anything/main/examples/ai-coding.webp" alt="The AI Coding Radar, drawn with tech-radar-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/tech-radar-anything">tech-radar-anything</a></b>: turn anything into a tech radar. Adopt, Trial, Assess and Hold, with a reason and a source for every blip, on a page where readers drag blips to another ring to disagree and share their own radar.</td>
  </tr>
</table>

## Contributing

Issues and pull requests are welcome, especially new example maps, themes and layout improvements. Run `npm test` and `npm run check` before sending a change, and `npm run examples` to re-render the gallery.

If metro-anything drew something you like, a star helps other people find it.

## License

[MIT](LICENSE) © zszdsze

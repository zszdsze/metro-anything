# Recipes

Each recipe says what the lines, stations and interchanges stand for. Where a recipe has a skeleton, it passes `metro check`; for the others, `metro new roadmap|architecture|history|plan|story` prints a starter that does (`--lang zh` for Chinese). Copy one, rename, re-space, add stations.

## Learning path or curriculum

- Lines: tracks of study (Foundations, Theory, Practice, Tooling, a specialisation).
- Stations: topics in the order to learn them. Put a short "why" or a resource in the note.
- Interchanges: prerequisites shared by several tracks, capstone projects.
- Mark the entry point and the milestones `[major]`.

```
# Learn LLM Engineering
> From Python to production agents

## Foundations [blue] | Math and code
- Python @0,3 [major]
- Linear Algebra @3,3
- PyTorch @6,3
- Transformers @9,3 [major]

## Training [red] | Make a model
- Transformers
- Pretraining @12,0
- Fine-tuning @15,0
- RLHF @18,0

## Applications [green] | Use a model
- Transformers
- Prompting @12,6
- RAG @15,6
- Agents @18,6 [major]
```

## Codebase or system architecture

- Lines: request paths or data flows (Read path, Write path, Auth, Background jobs, Analytics), or one line per subsystem.
- Stations: components, services, modules, files. Notes: the tech (`Postgres 16`, `Redis`) or the responsibility.
- Interchanges: components that several flows pass through (gateway, database, queue).
- Use `zone:` for layers (Client, Edge, Services, Data) and keep each layer in its own column band.
- For a codebase, read the entry points and the main call paths first; trace two to four real flows, not a module list.

```
# How Checkout Works
zone: Web @ 0,1 3,3
zone: Services @ 6,0 9,4
zone: Data @ 12,1 12,3

## Order path [blue]
- Cart Page @0,2
- API @3,2 [major]
- Orders @6,0
- Database @12,2 [major]

## Payment path [green]
- Cart Page
- API
- Payments @6,4
- Stripe @9,4
- Database
```

For a codebase with several entry points that share one pipeline (a CLI, a web app and a build script all calling the same core), merge the entry lines into a trunk and fan out again:

```
# How a Request Becomes a Page
zone: Core @ 6,3 12,3

## CLI [red] | cli.ts
- main() @0,3
- parseArgs() @3,3
- run() @6,3 [major]
- load() @9,3
- render() @12,3 [major]
- write() @15,3

## Web [blue] | server.ts
- handler() @0,0
- auth() @3,0
- run()
- load()
- render()
- respond() @15,0

## Jobs [green] | worker.ts
- queue @0,6
- dequeue() @3,6
- run()
- load()
- render()
- upload() @15,6
```

## Product roadmap

- Lines: workstreams or teams.
- Stations: releases and milestones, with the quarter or date in the note.
- `[planned]` for anything not shipped yet: its marker and the track into it are dashed.
- Interchanges: launches that need several streams.
- Put "Today" at the far left as the shared origin, or use a `zone:` per quarter.

## History or timeline

- x is time, but not a ruler. Keep each line's stations in order and the lines roughly in step with each other; squeeze quiet decades and stretch busy years. Labels with notes still need 2 to 3 units, so a crowded year is a reason to drop a minor event, not to pack stations closer.
- Every change of row at 45° uses as much x (time) as it climbs, so plan row changes for quiet stretches.
- A line that starts late leaves its row empty at the start. Let another line's early stations use that stretch of row and then step aside, instead of leaving a band of nothing.
- Lines: schools of thought, technologies, countries, companies, people.
- Interchanges: the events where threads meet (a merger, a paper that joined two fields, a battle). Let one of the lines pass straight through.
- Notes: the year, optionally with three to five words of context: `1997 · beats Kasparov`. Pick one style for the whole map.
- Add `footnote:` with "Not to scale" or your sources.

## Process, pipeline or org

- Lines: the actors or stages (Customer, Support, Engineering), or alternative paths through the process (happy path, retry path, escalation).
- Stations: steps and hand-offs. Interchanges: the hand-offs between actors.
- Loops are good for retries and review cycles.

## Story or plot

- Lines: characters. Stations: scenes or chapters in order. Interchanges: scenes where characters meet.
- A line ends where the character leaves the story. Use `[major]` for turning points.
- A party that travels together (a quest, a band on tour) is a trunk: let each character join it where they join the story, so the bundle grows thicker as the group assembles. Keep the trunk to its turning points, about 8 to 14 stations even for a long book, and show a character's solo episodes as short V-shaped detours below or above the trunk.
- Where the story fans out at the end (each character's fate), send each line out of the last station in its own direction.
- Great for novels, films, game quests, historical campaigns. `examples/journey-to-the-west.zh.metro` is a worked example.

## Comparison or career paths

- Lines: options or paths (Frontend, Backend, ML, Management).
- Stations: steps, skills or job levels. Interchanges: the common steps where you can switch paths.
- The legend descriptions say who each path suits.

## Writing good labels

- Two to four words. Use the name people search for.
- Put numbers and dates in the note, not the name.
- Same language as the user. Chinese labels are about twice as wide per character as Latin letters, so give them a little more spacing or use `\n`.

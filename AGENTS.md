# Plain Talk: instructions for the agent

Brought to you by [Gatori.ai](https://gatori.ai).

**Start here.** Three kinds of work happen in this folder. Pick yours:

| You were asked to | Read |
|---|---|
| Set up Plain Talk, turn it on, update it or remove it | "Set up from the link" down to "Remove it" |
| Change how it answers ("too blunt", "more detail on money") | "Tune it" |
| Change this project's code, style text or docs | "Working on the code" at the end |

If the person says "set it up", "turn it on" or "read AGENTS.md and start", they want the first one. If they gave you the link and you are not inside this folder yet, start with "Set up from the link".

Plain Talk is a style for your replies: short, clear sentences, the answer first, the person's own words for things, no padding, depth when it earns its place, honest reporting. You install the form of it that your tool loads, tell the person how it is switched on, and then answer their next question in the style so they see the difference.

## The files

| File | Holds | Who writes it |
|---|---|---|
| `source/plain-talk.md` | The one source: the full style, the dials and the short form | Shipped with the project |
| `styles/plain-talk.md` | The Claude Code output style | Built from the source |
| `styles/agents-block.md` | The block for an `AGENTS.md` (Codex, Cursor and other tools) | Built from the source |
| `styles/plain-talk.mdc` | The Cursor rule | Built from the source |
| `PROMPT.md` | The short form for chat apps, 1,500 characters at most | Built from the source |
| `TUNE.md` | How the person adjusts the style, and the dials | Shipped with the project |
| `WHY.md` | The thinking behind the style | Shipped with the project |
| `examples/` | Six before and after pairs from Maya Okafor, a made-up breathwork coach | Shipped with the project |
| `rules/anti-ai-writing.md` | The habits that mark writing as machine-made | Shipped with the project |

## Set up from the link

The person may give you only the address, github.com/Gatori-ai/plain-talk, and ask you to set it up and turn it on. Do the setup yourself; they should never need to download or unzip anything.

1. Check for Node 20 or later (`node --version`) and git (`git --version`). If Node is missing or older than 20, skip to "Without Node" below; the style is a text file and installs by hand.
2. Use the folder they name. If they named none, use a folder named `Plain Talk` in their home folder. Clone into it: `git clone https://github.com/Gatori-ai/plain-talk.git "<folder>"`. Without git, download https://github.com/Gatori-ai/plain-talk/archive/refs/heads/main.zip and unpack it there yourself. Keep the folder afterward: updates and tuning use it. If the folder is already there from an earlier setup, skip the clone and go to "Update it".
3. Work from inside that folder. Run `node bin/plain.mjs status --folder "<the person's project folder>"` (leave `--folder` out when they have no project in mind). It prints JSON. What matters here:
   - `installed: true` on any entry: Plain Talk is already there, and install will update it.
   - `chosenStyle`: the output style Claude Code uses now, for every project (`everywhere`) and for the named folder (`inFolder`). `null` means the default.
   - A `note` on an entry: a file with Plain Talk's name is there and is something else. Step 4 says what to do.
   - `found` only hints at which tools the person has. `false` there never stops the install.
4. Install the form for the tool you are running in. You know which tool you are; pick that row.

   | You are | Run | It takes effect |
   |---|---|---|
   | Claude Code | `node bin/plain.mjs install --on` | In the next session they start |
   | Codex | `node bin/plain.mjs install --agents ~/.codex` | In the next session, in every project |
   | Cursor | `node bin/plain.mjs install --cursor "<their project folder>"` | In the next chat in that project |
   | Another tool that reads `AGENTS.md` | `node bin/plain.mjs install --agents "<their project folder>"` | In the next session in that project |
   | A chat app, or a tool that cannot run commands | Nothing to run. Give them the text below the line in `PROMPT.md` and tell them to paste it into the app's custom instructions box | In the next conversation |

   Notes on the rows:
   - **Claude Code.** `install` puts the style in the person's output-styles folder for every project. `--on` chooses it in Claude Code's settings. If `status` showed another style under `chosenStyle`, tell the person that Plain Talk takes its place, and name the one it replaces. For one project only, run `node bin/plain.mjs install --project "<their project folder>" --on`.
   - **Codex.** `~/.codex/AGENTS.md` is the file Codex reads in every project. The block goes at the end of it, between `<!-- plain-talk: start -->` and `<!-- plain-talk: end -->`. Everything else in the file stays as it was. The installer reads `~` as the home folder itself, so the folder works quoted or bare.
   - **Cursor.** The rule covers one project. For every project, give the person the text below the line in `PROMPT.md` to paste into Cursor's settings, under Rules, in the user rules box.
   - If the command prints "Stopped", a file with the same name is already there and is something else. Tell the person what you found and ask before you run it again with `--force`. A copy of their file is saved beside it first.
5. Report the setup in a few short lines, at the top of your reply: what you installed, where in everyday words ("in Claude Code's settings folder", with the path once), when it takes effect, the style it replaced if there was one, and that "turn Plain Talk off" or "make it warmer" are things they can say to you any time.
6. Show the difference in the same reply. Read `styles/plain-talk.md` and write in that style for the rest of this session, starting with the report in step 5. It governs your replies now, even when the session started under another style. If the person asked a question along with the setup, answer it below the report. If they asked nothing, invite one question, any question they would normally ask, and answer it in the style. When they want to see more, show one pair from `examples/`. The facts in those examples are made up; carry none of them into an answer about the person's own business.

### Without Node

Copy the file by hand and say that you did:

| Tool | Copy | To |
|---|---|---|
| Claude Code | `styles/plain-talk.md` | `~/.claude/output-styles/plain-talk.md`, then set `"outputStyle": "Plain Talk"` in `~/.claude/settings.json`, or tell the person to type `/config` and choose it under "Output style" |
| Codex | the whole of `styles/agents-block.md` | the end of `~/.codex/AGENTS.md` |
| Cursor | `styles/plain-talk.mdc` | `<project>/.cursor/rules/plain-talk.mdc` |

Never replace a file that is already there without telling the person first.

## Tune it

The person changes the style by telling you what they want: "too blunt", "more detail on money questions", "call them students". Read `TUNE.md`, then:

1. Run `node bin/plain.mjs status --folder "<their project folder>"`. It lists each installed file and its dials.
2. In the installed file (the one under their home folder or their project, never the copy in `styles/`), edit the matching line between `<!-- plain-talk dials: start -->` and `<!-- plain-talk dials: end -->`. Keep one line per dial with the dial's name at the start.
3. Tell them in one line what changed, and answer that way at once.

"When the stakes are high" and "Honest reporting" hold at every dial setting. If a request would switch one of them off ("stop asking before you delete things"), say what the rule protects and ask them to confirm before you write it in.

## Update it

From inside this folder: `git pull`, then run the same install command as before. The style is replaced with the new version and the person's dials are written back. The command prints "The dials you changed are kept" when there were any. When the update came out of a setup request, finish with steps 5 and 6 of "Set up from the link".

## Remove it

Run `uninstall` with the flags that were used to install:

```
node bin/plain.mjs uninstall                      Claude Code, every project; also turns it off in settings
node bin/plain.mjs uninstall --project "<folder>" Claude Code, one project
node bin/plain.mjs uninstall --agents "<folder>"  removes the block and leaves the rest of AGENTS.md
node bin/plain.mjs uninstall --cursor "<folder>"  removes the Cursor rule
```

The person's changed dials go with the file. Say so before you remove it.

## Boundaries

- Install only where this file says. Change nothing else in the person's settings.
- Never replace a file that is something else without telling the person and getting a yes.
- The style governs how you talk. It gives you no permission to skip checking, to skip a safety step or to act without asking where you would otherwise ask.
- Keep the person's dials when you update. Their wording wins over the defaults.
- Nothing here is sent anywhere. The style is a text file on their computer.

## Working on the code

| Path | What it is |
|---|---|
| `source/plain-talk.md` | The one source. Four parts, each after a `<!-- part: name -->` line: `full`, `dials-intro`, `dials`, `short` |
| `src/forms.mjs` | Reads the source and renders the four forms. `build()` writes them, `outOfStep()` lists any that differ |
| `src/install.mjs` | Where each form goes, install and uninstall, the dials kept on update, the Claude Code setting, `status()` |
| `src/wording.mjs` | The mechanical wording check, from `rules/anti-ai-writing.json` |
| `bin/plain.mjs` | The command line. One `case` per command |
| `styles/`, `PROMPT.md` | Built files. Never edit them by hand |
| `examples/` | The six pairs. Each has "Maya asks", "Padded", "Plain Talk" and "What changed" |
| `rules/` | The anti-AI writing rules. Keep `anti-ai-writing.*` in step with the other Gatori repos |
| `test/plain.test.mjs` | The forms, the installer, the settings, the examples and the command line |

Rules for changes:

- Edit the style in `source/plain-talk.md`, then run `node bin/plain.mjs build`. A test fails when a built form differs from the source.
- The `short` part stays at 1,500 characters or fewer, the size of a chat app's custom instructions box. The build stops when it is longer.
- Run `npm test` before and after. The tests never call a model and never touch the real home folder: they set `PLAIN_TALK_HOME` to a scratch folder. Do the same when you try the installer by hand.
- The base install has no dependencies. Keep it that way.
- Every word a reader sees follows `rules/anti-ai-writing.md`. The style names no person, company, product or folder; it has to fit anyone who installs it.
- To add a command, add a `case` in `bin/plain.mjs` and a line in its help text, in `README.md` and in this file.

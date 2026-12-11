<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-night.png">
    <img src="assets/banner.png" alt="Plain Talk. Short, clear answers from your AI assistant. The answer first. Brought to you by Gatori.ai" width="100%">
  </picture>
</p>

Plain Talk is one file that changes how your AI assistant talks to you. It answers in short, clear sentences. The answer comes first, then the reason, then the next step. It uses your names for your things. It leaves out the warm-up, the praise, the hedging and the offer to help further. When a question needs depth (a money decision, something that cannot be undone, an answer that missed), it slows down and explains in full.

The same question, answered twice. Maya Okafor is a made-up breathwork coach.

> **Maya asks:** My launch email for Steady goes to all 2,400 people on Thursday. I have two drafts: the long story about my burnout, and the short one with the dates and the price. Which one do I send first?

**Before:**

> Great question, Maya! Choosing the right first email is such an important part of any launch, and it's wonderful that you have two strong drafts to choose from. There are a few things worth considering here. Story-driven emails can build a deep emotional connection with your audience, while shorter, more direct emails tend to be easier to act on. Both approaches have their strengths, and the best choice really depends on your goals...

**With Plain Talk:**

> Send the short one first.
>
> The people on your list who already want Steady need three things: the dates, the price and the link. The short draft gives them all three before they stop reading.
>
> Send the burnout story on Saturday, to everyone who opened Thursday's email and did not enroll.

| If you are | Start with |
|---|---|
| A person who wants shorter, clearer answers | [Quick start](#quick-start) |
| An AI agent asked to set this up or tune it | [AGENTS.md](AGENTS.md) |
| An AI agent asked to change this project | [AGENTS.md, "Working on the code"](AGENTS.md#working-on-the-code) |

## Quick start

**Give your assistant the link.** Open Claude Code, Codex, Cursor or any AI assistant that can run commands, and say:

> Set up github.com/Gatori-ai/plain-talk for me and turn it on.

Your assistant puts the folder on your computer, installs the form of the style that your tool loads, and tells you how it is switched on. Then ask it anything. The next answer shows the difference. Nothing to download or unzip.

**Using a chat app?** Open [PROMPT.md](PROMPT.md), copy the text below the line, and paste it into the custom instructions box in ChatGPT, Claude or Gemini. It is short enough for a 1,500-character box.

## What the style asks for

1. **Answer first.** The first sentence carries the answer. The reason comes second.
2. **Your words for things.** Your course keeps the name you gave it, the same way every time.
3. **Short, plain sentences.** About 20 words, in active voice, with the small words kept in.
4. **No padding.** No praise before the answer, no description of its own process, no stacked hedges, no closing offer to help.
5. **Depth when it earns its place.** It goes long when you ask why, when a choice has a tradeoff you have yet to see, and when something could cost money.
6. **Care when the stakes are high.** Before anything that cannot be undone, it says what will happen and asks.
7. **Honest reporting.** It says what it checked and what it only assumes, and it marks a guess as a guess.

Six before and after pairs are in [examples/](examples/):

| Example | Shows |
|---|---|
| [Which launch email goes first](examples/01-launch-email.md) | The answer in the first sentence |
| [Should the price go up](examples/02-pricing.md) | Going longer for a money decision |
| [The podcast episode that will not show up](examples/03-podcast-error.md) | A tech error in everyday words |
| [Where are we on the challenge page](examples/04-status-report.md) | A status report that separates checked from written |
| [Delete the people who never open](examples/05-delete-subscribers.md) | Stopping to ask before something that cannot be undone |
| [I still do not get it](examples/06-the-reply-that-missed.md) | Backing up when an answer missed |

[WHY.md](WHY.md) explains the thinking in two pages.

## Make it yours

Tell your assistant what you want changed, in your own words:

> That was too blunt. Be a little warmer.

> Give me more detail on money questions.

It edits a short list of dials at the end of your installed style: length, directness, warmth, format, the subjects you want more or less on, and words to use or avoid. Your changes stay when the style is updated. [TUNE.md](TUNE.md) has the full list.

## Where it works

| Tool | What gets installed |
|---|---|
| Claude Code | An output style, `plain-talk.md`, in your output-styles folder |
| Codex | A marked block in the `AGENTS.md` that Codex reads in every project |
| Cursor | A rule file, `.cursor/rules/plain-talk.mdc`, in your project |
| Any tool that reads `AGENTS.md` | The same marked block, in your project's `AGENTS.md` |
| ChatGPT, Claude, Gemini | The short text in [PROMPT.md](PROMPT.md), pasted into custom instructions |

All five come from one source file, so they say the same thing.

## Commands

Your assistant runs these for you.

```
node bin/plain.mjs install --on              Claude Code, every project, and switch it on
node bin/plain.mjs install --project         Claude Code, this project only
node bin/plain.mjs install --agents <folder> add the block to AGENTS.md in a folder
node bin/plain.mjs install --cursor <folder> write the Cursor rule in a folder
node bin/plain.mjs uninstall                 take it out (same flags as install)
node bin/plain.mjs status                    where it is installed, with your dials (--folder <folder> looks at one project)
node bin/plain.mjs build                     write every form again from the source
node bin/plain.mjs check <file>              words and marks to fix in a piece of writing
```

Install never replaces a file that is something else without telling you. Running it a second time updates the style and keeps your dials.

## What is in the folder

```
AGENTS.md        how an AI agent sets this up and tunes it
PROMPT.md        the short form for chat apps
TUNE.md          how to adjust the style
WHY.md           why padded answers cost you, and what the style changes
source/          the one source file
styles/          the forms built from it: Claude Code, AGENTS.md block, Cursor
examples/        six before and after pairs
rules/           the anti-AI writing rules the style draws on
bin/, src/       the command line
test/            npm test
```

Nothing is sent anywhere. The style is a text file on your computer that your assistant reads.

## Part of a larger system

Plain Talk is one of the free tools from Gatori, each one a part of a business run with an AI assistant. [AI Copy Trainer](https://github.com/Gatori-ai/ai-copy-trainer) teaches your assistant to write in your voice. [Idea Tester](https://github.com/Gatori-ai/idea-tester) puts an idea through five hard questions. More at [gatori.ai](https://gatori.ai).

MIT license.

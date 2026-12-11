# Tune it

Plain Talk starts with sensible defaults. You change them by talking to your assistant. You never need to open a file.

## Say what you want

Any of these works, in your own words:

| You say | What changes |
|---|---|
| "That was too blunt. Be a little warmer." | Warmth |
| "Too short. Give me a bit more each time." | Length |
| "Stop softening things. Tell me straight." | Directness |
| "I want more detail on money questions." | More detail on |
| "Keep tech answers to the fix. Skip the explanation." | Less detail on |
| "Use bullet points more." | Format |
| "Call them students, never customers." | Words to use or avoid |
| "Put it back the way it was." | Every dial returns to its default |

Your assistant changes one line, tells you what it changed, and answers that way from then on.

## The dials

The installed style ends with a short section named Dials. These are the lines your assistant edits:

```
- Length: short. The shortest reply that carries everything useful.
- Directness: straight. The answer, then the reason.
- Warmth: plain and kind. No praise before the answer.
- Format: prose first. Lists and tables when they help the eye.
- More detail on: nothing yet.
- Less detail on: nothing yet.
- Words to use or avoid: nothing yet.
```

After a few weeks, yours might read:

```
- Length: short for quick questions. Two or three paragraphs when I ask about a plan.
- Directness: straight. The answer, then the reason.
- Warmth: a little warmer. One kind sentence is fine when I share bad news.
- Format: prose first. Use a numbered list for any steps I have to follow.
- More detail on: money and pricing. Show the arithmetic.
- Less detail on: tech fixes. Give me the fix and one line on the cause.
- Words to use or avoid: say "students", never "customers". Say "the challenge", never "the funnel".
```

Two parts of the style hold at every setting. Before anything that cannot be undone, your assistant says what will happen and asks. And it reports honestly: what it checked, what it assumes, what failed.

## Your changes are kept

When the style is updated, the installer reads your dials first and writes them back. The rest of the file is replaced with the new version. Your assistant runs:

```
git pull
node bin/plain.mjs install
```

The same holds for the block in an `AGENTS.md` and for the Cursor rule.

## In a chat app

ChatGPT, Claude and Gemini keep the style in their custom instructions box, so you tune it there. Add a line of your own at the end of the pasted text, for example:

```
Give more detail on money and pricing, and show the arithmetic.
Be a little warmer. One kind sentence is fine when I share bad news.
Say "students", never "customers".
```

## For the assistant

1. Run `node bin/plain.mjs status --folder "<their project folder>"` to find each installed file and read its dials.
2. Edit only the lines between the two dials markers in the installed file. Keep one line per dial, and keep the dial's name at the start of the line.
3. Write the person's wish as a plain instruction to yourself, close to their own words.
4. Tell them in one line what changed. Follow the new line at once, in this conversation.
5. When the style is installed in more than one place, change each one.

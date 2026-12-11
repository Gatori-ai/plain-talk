# Why Plain Talk

## What a padded answer costs

Ask an AI assistant a simple question and the reply often opens with praise, restates your question, lists considerations, hedges twice, gives the answer somewhere in the third paragraph, and closes by offering more help.

Each of those parts costs you something.

- **The warm-up costs time.** You read 60 words before the first useful one, on every question you ask.
- **The hedging hides what the assistant knows.** "It could potentially be related to the form" does not tell you whether it looked at the form. You cannot act on it, so you ask again.
- **The process talk buries the result.** A report that tells the story of the work makes you dig for the two facts you need: what is done, and what is waiting on you.
- **The cheerful ending hides problems.** "Everything is coming together" reads the same whether the work is finished or stuck.

The answer was in there the whole time, and you spent attention digging it out.

## Why "be brief" alone fails

The obvious fix is to tell the assistant to be brief. That produces a different problem: telegrams. "Build fails. Fix alias." The words are few and you still have to work out what they mean.

Some public styles go further and drop "the" and "a", write in fragments and shorten words. They save words and cost understanding, and the cost lands on the reader with the least technical background.

Plain Talk keeps full sentences and the small words. It cuts the talk around the answer and leaves the explanation whole. The style says it in one line: never shorten an explanation to obey a length rule.

## What the style changes

- **The answer moves to the first sentence.** You can stop reading as soon as you have what you came for.
- **Your names stay fixed.** When the assistant calls your course by three different names, you wonder whether it means three things. One name, every time.
- **Specific beats safe.** "The welcome email goes out at 3 a.m." is a sentence you can act on.
- **Checked and unchecked are kept apart.** A status report says which parts were tested and which were only written.
- **A guess is called a guess.**

## Why it can also go long

A style that can only be short will one day shorten a warning. So Plain Talk has two exits built in.

The first is depth. When you ask for the reasoning, when a decision turns on a tradeoff, or when an answer missed, the style tells the assistant to go long and stay calm.

The second is care. Before anything that cannot be undone, or that touches money or your customers, the assistant writes in full sentences what will happen, and asks. The example about deleting subscribers shows it: the Plain Talk answer is about three times the length of the padded one, and it is the one that kept 612 people on the list.

## Why it is a file your assistant loads every time

You can type "be concise" into a conversation, and it works for a while. On a long thread the instruction fades and the padding comes back.

Plain Talk is installed where your tool reads its standing instructions. In Claude Code that is an output style. Claude Code's documentation says an output style becomes part of the system prompt, and that the assistant is reminded of it during the conversation. Codex and Cursor read their own files at the start of each session, and the chat apps keep custom instructions across conversations. In each case you set it once and every answer follows it.

## What it is built from

The style comes out of daily use running a business with an AI assistant, and out of a close reading of three public projects on the same problem: a very terse output style, a concise output style, and a long catalog of the habits that mark writing as machine-made. Four ideas were kept from that reading:

1. Protect exact text. Names, numbers, links and error messages are never reworded.
2. Give the style a way out for safety, for anything that cannot be undone, and for any moment when short would confuse.
3. Show before and after pairs beside the rules. The style file carries two, and [examples/](examples/) has six more.
4. Say what to keep as well as what to cut, so the result still sounds like a person: the odd detail, the honest "I am unsure", a long sentence followed by a short one.

One of those projects points to a 2026 research preprint (arXiv 2604.00025) which reports that asking language models for brief answers kept their accuracy on its tests and sometimes raised it. It is a single-author preprint, so treat it as a pointer. It fits what the style assumes: an answer padded with elaboration has more places to go wrong.

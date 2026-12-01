# English Coach

A Claude Code mod that checks the English of each prompt you send and shows the fixes above the prompt box.

Your prompt goes to Claude unchanged. The check runs beside it, so you don't wait for it.

The coaching instructions are written for a software engineer whose first language is Vietnamese. To change that, edit `SYSTEM` in [`hooks/register.tsx`](hooks/register.tsx).

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install english-coach --marketplace emulatalk1/english-coach
```

Answer `y` to add the marketplace, then choose a scope.

From a shell:

```
claude plugin install english-coach --marketplace emulatalk1/english-coach
```

This mod needs a version of Claude Code that supports mods. Its tests pass on version 2.1.333.

## What you see

After you send a prompt, a box appears above the prompt box with:

- the sentences that have mistakes, with wrong words struck through and corrections next to them
- a short reason for each fix
- one tip to remember

At first it shows up to 3 sentences and 4 reasons. **Show all** opens the rest.

If there are no mistakes, you see "No mistakes" for a few seconds.

In the terminal, you can use these keys when the prompt box is empty:

| Key | Action |
| --- | --- |
| `8` | Show all / Show less |
| `9` | Dismiss |
| `7` | Turn off the coach (offered for a few seconds after Dismiss) |

## Commands

| Command | What it does |
| --- | --- |
| `/coach` | Shows the full rewrite and all fixes from the last check |
| `/coach check <text>` | Checks the text you give it |
| `/coach off` | Turns the coach off for this session |
| `/coach on` | Turns it back on |

## Which prompts are checked

The mod checks prompts you type, including those sent through Remote Control. It does not check a prompt automatically if it:

- starts with `/` or `!`
- contains Vietnamese letters with accents or marks
- has fewer than 3 words, not counting code in backticks
- is longer than 800 characters, not counting code in backticks (you see a "skipped" note)

If a check fails, the box shows no error. Run `/coach` to see the reason.

## Privacy and usage

The text of each checked prompt is sent to a Claude Haiku model through Claude Code. These calls are extra model usage.

Before sending, the mod replaces code in backticks (inline or in fenced blocks) with `…`. It does **not** remove code or secrets written without backticks. `/coach check` sends your text even if the rules above would skip it.

## Development

```
claude plugin validate .
claude plugin test .
```

To try your local copy:

```
claude --plugin-dir <path-to-this-folder>
```

## License

[MIT](LICENSE)

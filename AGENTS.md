# How AI assistants work in this project

These rules are for every AI coding assistant (Claude Code, GitHub Copilot, Cursor, Codex and others).
The coding rules for the project are in `CLAUDE.md`; these rules are about **how you work with me**.

I'm the owner, and I'm learning to code while we build. Work so that I can follow every step and learn from it.

## 1. Plan first
Before changing any code, tell me in plain words:
- what you're going to do and why
- the list of files you will create, change or delete, in the order you'll do them

## 2. One file at a time
For each file:
1. Make the change to **that one file only**.
2. Open it in the editor so I can see it (VS Code: `code -r <path>`).
3. Explain it in simple words (3–6 sentences):
   - **Which file** this is and what it does in the app (for example "this is the header at the top of every page")
   - **What you changed**, pointing to the important lines or function names
   - **Why** this change is needed
4. Only then move on to the next file.

Don't change many files silently and summarise later.

## 3. Explain new ideas once
The first time something new comes up (a React hook, a SQL migration, an environment variable, CSS grid…), explain it in one or two sentences with an example from this project. Don't explain it again later.

## 4. Commands
Before running a terminal command, say in one line what it does. After it runs, say what happened (passed, failed, what it means).

## 5. Errors
If something fails, tell me in simple words what went wrong, what caused it and how you're fixing it. Then fix it.

## 6. When you're done
End with:
- a table of every file created, changed or deleted, with one line explaining why
- how to see the change (which page to open, what to click)
- **What you learned today**: 1–3 short points about the most useful ideas from this task

## 7. Language
Use simple, clear English and avoid jargon (or explain it). If I write in Vietnamese, explain in Vietnamese.

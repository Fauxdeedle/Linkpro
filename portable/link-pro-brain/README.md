# LINK Pro brain pack

A portable copy of the LINK Pro company brain. Give this folder, the zip, or `LINK-PRO-BRAIN.md` to anyone on the team. It does not depend on Cursor, Claude, ChatGPT, Gemini, or any other single tool.

Snapshot date: 2026-12-19. The living copy in the website repo is `brain/`.

## What to hand someone

| Situation | Give them |
|-----------|-----------|
| They use a coding agent that can open a folder | This whole folder, unzipped |
| They use a chat app that accepts one upload | `LINK-PRO-BRAIN.md` |
| They can only paste text | `PASTE-THIS.txt`, then paste `LINK-PRO-BRAIN.md` if needed |
| They need logo files | `assets/brand/` |

## How to load it in common tools

These steps are for the human. The model only needs the instructions and the brain files.

**Any chat model, one file.** Upload `LINK-PRO-BRAIN.md`. Say: follow the instructions at the top of this file.

**Any chat model, paste only.** Paste `PASTE-THIS.txt` as the first message. Then paste or upload the brain content.

**Folder-aware coding agents.** Open this folder as the project, or copy the folder into the project. The same instructions are repeated in the filenames many tools read automatically:

- `AGENTS.md`
- `CLAUDE.md`
- `GEMINI.md`
- `.github/copilot-instructions.md`
- `INSTRUCTIONS.md`

If a tool ignores those names, tell it: read `INSTRUCTIONS.md`, then `brain/brain.md`.

## Folder map

- `brain/brain.md`: index
- `brain/brand/`: visual design guide
- `brain/voice/`: writing rules
- `brain/about/`: practice and people
- `brain/customers/`: audiences and testimonials
- `brain/services/`: offerings and prices
- `assets/brand/`: official SVG logos

## Updating

When company facts change, update the repo brain first, then rebuild this pack from that source. Do not let a teammate's local copy become a second source of truth.

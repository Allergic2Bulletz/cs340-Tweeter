# AI Attribution Log

## 2026-12-08: CLAUDE.md (new file)
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add project instructions telling the agent to keep this attribution log and mark AI-assisted TypeScript files.
- Review: Done

## 2026-12-08: tweeter-server/tsconfig.json
- Tool: Claude Code (Claude Opus 5.5)
- Task: Fix the "rootDir must be explicitly set" TypeScript error by setting rootDir to ./src in the tweeter-server tsconfig.
- Review: Done; VSCode didn't offer the option to switch its TS version to 5.x but whatever

## 2026-12-08: .gitignore, tweeter-server/package.json, tweeter-server/scripts/update-layer.mjs (new file), README.md
- Tool: Claude Code (Claude Opus 5.5)
- Task: Make node_modules ignored at any depth (including the Lambda layer copy) and ignore SAM build output; automate copying node_modules into the Lambda layer as part of the server build, and document it in the README.
- Review: RIP nested gitignores, thank you claude for moving a forward slash to the other side of the word for me.

## 2026-12-08: tweeter-server/package.json, README.md
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add a single npm command that builds the server, refreshes the layer, and runs sam build and sam deploy.
- Review: Done

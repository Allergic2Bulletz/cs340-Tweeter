# Tweeter (CS 340)

Monorepo: `tweeter-shared` (domain, DTOs, request/response types), `tweeter-web` (React client, MVP), and from M3 `tweeter-server` (AWS Lambda handlers + services, deployed with SAM). `tweeter-server` is intentionally NOT in the root npm workspaces.

## AI attribution

After each task that changes files, append an entry to
AI-ATTRIBUTION.md in the repository root, creating the file if it does
not exist. Use this format, with today's date:

## YYYY-MM-DD: <each file changed, with (new file) after new ones>
- Tool: <tool name>
- Task: <the task I gave you, in one or two sentences>
- Review: TODO

Leave the Review line as TODO. I fill it in after I review the change.
List every file you changed or created, including tests, and do not
list anything you did not change.

If a TypeScript file you created or changed does not already start
with this line, add it as the first line:
// AI-assisted: see AI-ATTRIBUTION.md

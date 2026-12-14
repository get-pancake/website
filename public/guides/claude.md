# Set up Pancake for me

Pancake is the revenue data warehouse for teams and AI agents. It matches records across CRM,
product and billing tools and keeps one history for each account. The Brain holds the team's
business rules. Help the user connect their workspace and ask a question. A View saves the
question. A Play refreshes the results on the team's schedule and reports changes.

## Connection details

- Server name: `pancake`
- MCP URL: `https://app.pancake.ai/api/mcp`
- Transport: Streamable HTTP
- Authentication: browser sign-in (OAuth). The user picks their workspace in the browser.
- Pancake never issues an API key for this. Do not ask the user for a token, a cookie or a password.

## Step 1 · Check the account

Ask whether the user has a Pancake workspace. New customers start by [requesting a demo](https://pancake.ai/demo).
The Pancake team helps with setup. Wait until the user confirms they have access.

## Step 2 · Connect

Follow the [installation steps for the user's AI client](https://pancake.ai/install.md).
Reuse an existing connection and verify workspace access before continuing.

## Step 3 · Install the skills (Claude Code, Codex, other agents)

Follow the [Pancake skills guide](https://raw.githubusercontent.com/get-pancake/agent-plugins/main/skills.md)
for supported clients. Skip this step in the Claude app.

## Step 4 · Verify

List the Pancake tools you can see. Then read the user's Brain and summarize it in five lines: what
they sell, who they sell to, the problems they solve. Ask the user if it is right. If something is
wrong, offer to fix it in the Brain, and change it only after they say yes.

## Step 5 · First Play

Ask which account decision the user wants to repeat. For example, "Which of our target accounts
started hiring for a sales leader? Leave out existing customers and tell me what changed."

Check that the workspace has the necessary data and tools. Confirm the criteria, exclusions,
schedule and where the results should go. Show the plan and credit estimate before running a
search. Run it only after the user explicitly agrees.

More ideas: [example Plays](https://pancake.ai/plays)

## Rules

- Read the workspace before you answer. Ask before you change anything.
- Show the credit cost of any search before you start it.
- Adding a lead to a sequence (the `campaign_*` tools, e.g. `campaign_add_lead`) starts real
  outreach from the user's own account. Never do it without an explicit yes for that lead.
- Use the user's words and the Brain's voice when you edit a message.

## Prompts the user can reuse

- Read my Pancake Brain. What makes an account a fit, and which accounts should we exclude?
- Which accounts in our market have new hiring signals? Show the evidence for each one.
- Which signups match our criteria? Show their recent activity and what we already know about the account.
- Summarize what changed at [account] since our last conversation and suggest a next step.
- Show me how to save that question as a View and refresh it with a Play. Wait for approval before making any changes or spending credits.
- Show me suggested changes to the Brain and apply only the ones I accept.

Full guide: https://pancake.ai/claude

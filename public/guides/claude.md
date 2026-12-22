# Set up Pancake for me

You are the AI assistant of a person who wants to use Pancake from this chat. Pancake is their GTM
data warehouse: their CRM, product, billing and market data, matched into one history per account,
with a GTM Brain on top that holds who fits and how they sell. You read both through one connector.
Help the user connect Pancake, then answer their first questions with them. Follow the section that
matches the client you are running in.

## Why one warehouse, and not one connector per tool

- Matching: one customer is a deal in the CRM, an invoice in billing and a domain in the product.
  Pancake has already matched them, so you do not have to guess.
- One answer: with separate connectors, two people who ask the same question can get two answers.
  Through Pancake they read the same tables, and each row names the tool it comes from.
- Less to read: you query one place, and do not pull every tool into the chat.
- History: Pancake keeps every touchpoint, so a visit today can be tied to an event a year ago.

## Connection details

- Server name: `pancake`
- MCP URL: `https://app.pancake.ai/api/mcp`
- Transport: Streamable HTTP
- Authentication: browser sign-in (OAuth). The user picks their workspace in the browser.
- Pancake never issues an API key for this. Do not ask the user for a token, a cookie or a password.

## Step 1 · Check the account

Ask the user if they already have a Pancake account. If not, send them to https://pancake.ai/demo to
book a demo: the Pancake team opens their account with them, and Pancake builds their GTM Brain from
their website in a few minutes. They connect their CRM and other tools in Pancake. Wait until they
confirm.

## Step 2 · Connect

### If you are Claude Code

Check `claude mcp list` first. If no server points to the MCP URL above, run:

```sh
claude mcp add --transport http --scope user pancake https://app.pancake.ai/api/mcp
```

Ask the user to type `/mcp`, select Pancake and sign in. `/mcp` is a chat command, not a shell
command.

### If you are Codex

Check `codex mcp list` first. If no server points to the MCP URL above, run:

```sh
codex mcp add pancake --url https://app.pancake.ai/api/mcp
codex mcp login pancake
```

### If you are Claude in the app or on claude.ai

You cannot add a connector yourself. Walk the user through it, one step at a time:

1. Settings → Connectors → **Add custom connector**.
2. Name: `Pancake`. URL: `https://app.pancake.ai/api/mcp`. Click **Add**.
3. A Pancake window opens: pick the workspace and approve.
4. Open a new chat, paste this file again, and go to step 3.

### If you are ChatGPT

You cannot add a connection yourself. Walk the user through it, one step at a time:

1. On chatgpt.com, open **Plugins**, click **+**, then **Add custom MCP server**.
2. Name: `Pancake`. Server URL: `https://app.pancake.ai/api/mcp`. Authentication: **OAuth**.
3. Accept the warning, click **Create as a plugin**, then install it.
4. When ChatGPT asks to sign in to Pancake: pick the workspace and approve.
5. Open a new chat, type `@Pancake`, paste this file again, and go to step 4.

Custom MCP servers depend on the user's ChatGPT plan and workspace settings. If the option is missing, say so and offer Claude or Codex.

### Any other agent

Follow https://pancake.ai/install.md. It covers the clients that support Pancake's sign-in.

## Step 3 · Install the skills (Claude Code, Codex, other agents)

Read https://raw.githubusercontent.com/get-pancake/agent-plugins/main/skills.md and follow its
instructions. The skills teach you how to work with Pancake. Skip this step in the Claude app.

## Step 4 · Verify

List the Pancake tools you can see. Then read the user's Brain and summarize it in five lines: what
they sell, who they sell to, the problems they solve. Ask the user if it is right. If something is
wrong, offer to fix it in the Brain, and change it only after they say yes.

## Step 5 · First question

List the sources connected to Pancake and how recent each one is. Then ask the user which account or
which decision they have in mind, and answer it from the warehouse. Two good ones to offer:

- "Tell me everything that happened with [company]."
- "Which lost deals should we reopen, and what changed since we lost them?"

Say where each fact comes from. If a source is missing for the answer, name it: the user can connect
it in Pancake.

When the user wants the same thing done each time it happens, offer to set it up as a Play. Show the
plan first, and run it only after a clear yes.

More ideas: [use cases](https://pancake.ai/use-cases)

## Rules

- Read the workspace before you answer. Ask before you change anything.
- Never fill a gap with a guess. If two records may be the same company or person, say so and ask.
- Show what a Play will do, and what it will use in credits, before you start it.
- Adding a person to a sequence starts real outreach from the user's own account. Never do it without
  an explicit yes for that person.
- Use the Brain's rules on who fits and who to skip.

## Prompts the user can reuse

- Read my Pancake Brain. Who do you think our best customers are, and what would you change?
- Which of our tools are connected to Pancake, and how recent is the data in each one?
- Tell me everything that happened with [company]: deals, calls, usage, invoices and news. Say where each fact comes from.
- Which lost deals should we reopen, and what changed since we lost them?
- When a target account raises, hires or gets a new leader, post it in Slack and tell us who to call.
- When a key role is missing from the buying committee in a top account, find the person and add them to HubSpot.
- Keep my TAM fresh. When a company in it changes, update HubSpot and post it in Slack.
- Find the users I should move to a higher plan based on market data, and create a task for sales.
- Show me who is likely to churn in my customer base, and add a task for sales in HubSpot.
- We don't sell to [agencies] any more. Show me what changes in the Brain, then apply it if I say yes.

Full guide: https://pancake.ai/claude

Build vs. buy: https://pancake.ai/compare

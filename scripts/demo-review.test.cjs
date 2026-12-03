// Run with node --test scripts/demo-review.test.cjs. Compiles the real contract
// and routes; the database, Attio, Slack and SendGrid are stubbed, so no test
// ever reaches a provider. Policy: docs/demo-policy.md.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { NextResponse } = require("next/server");
const root = path.resolve(__dirname, "..");
function runtime({
  db = null,
  session = null,
  fetchImpl = async () => {
    throw Error("Unexpected external request");
  },
  env = {},
  stubs = {},
  setTimeoutImpl = setTimeout,
} = {}) {
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const m = { exports: {} };
    cache.set(file, m);
    const js = ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
      fileName: file.replace(/\.mjs$/, ".ts"),
    }).outputText;
    const req = (n) => {
      if (n === "server-only" || n.endsWith(".css")) return {};
      if (n === "next/server") return { NextResponse };
      if (n in stubs) return stubs[n];
      if (n === "@/lib/supabase/admin")
        return { createSupabaseAdminClient: () => db };
      if (n === "@/lib/demo-review-auth")
        return { getDemoReviewer: () => session };
      if (n.startsWith("@/")) {
        const base = path.join(root, n.slice(2));
        return load([base, base + ".ts", base + ".tsx", base + ".mjs"].find(fs.existsSync));
      }
      return require(n);
    };
    vm.runInNewContext(js, {
      module: m,
      exports: m.exports,
      require: req,
      process: { env: { NODE_ENV: "development", ...env } },
      URL,
      URLSearchParams,
      Headers,
      Request,
      Response,
      Buffer,
      AbortController,
      AbortSignal,
      setTimeout: setTimeoutImpl,
      clearTimeout,
      fetch: fetchImpl,
      console: { ...console, error() {} },
    });
    return m.exports;
  }
  return (name) => load(path.join(root, name));
}
const contract = runtime()("lib/demo-qualification.ts");
const ID = "ca87f89e-e51f-4248-9900-fcf6d7e084fd";
/** A team of 11 or more: the calendar at once. */
const valid = {
  goal: "Track market signals",
  role: "Sales",
  business: "B2B (sells to businesses)",
  size: "11–50",
  email: "demo@example.com",
  submissionId: ID,
};
/** A small team without a GTM engineer: the team's review. */
const waits = { ...valid, size: "1–10" };
/** Values from the sandbox have other prototypes: compare them as JSON. */
const plain = (value) => JSON.parse(JSON.stringify(value));
function request(body, origin = "http://localhost:3018") {
  return new Request(origin + "/api/demo-request", {
    method: "POST",
    headers: {
      host: new URL(origin).host,
      origin,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
/** The demo_requests table, in memory: insert (crm_state has its default), select by id, update by id. */
function table({ insertError = null } = {}) {
  const rows = new Map();
  const db = {
    from(name) {
      assert.equal(name, "demo_requests");
      return {
        async insert(row) {
          if (insertError) return { error: insertError };
          if (rows.has(row.id)) return { error: { code: "23505" } };
          rows.set(row.id, { crm_state: "pending", ...plain(row) });
          return { error: null };
        },
        select: () => ({
          eq: (_column, id) => ({
            single: async () => ({ data: rows.get(id) ?? null }),
            maybeSingle: async () => ({ data: rows.get(id) ?? null }),
          }),
        }),
        update: (patch) => ({
          async eq(_column, id) {
            if (rows.has(id)) rows.set(id, { ...rows.get(id), ...plain(patch) });
            return { error: null };
          },
        }),
      };
    },
  };
  return { db, rows };
}
/** The two routes with the CRM and the alert recorded instead of called. */
function site({ db = null, env = { ATTIO_API_KEY: "test-only" }, setTimeoutImpl } = {}) {
  const notes = [];
  const alerts = [];
  const { demoRequestNote } = runtime()("lib/attio-demo-request.ts");
  const load = runtime({
    db,
    env,
    setTimeoutImpl,
    stubs: {
      "@/lib/attio-demo-request": {
        demoRequestNote,
        writeAttioNote: async (_token, email, note) => {
          notes.push({ email, ...plain(note) });
          return "sent";
        },
      },
      "@/lib/demo-alert": {
        alertDemoReview: async (alert) => {
          alerts.push(plain(alert));
          return "email";
        },
      },
    },
  });
  return {
    notes,
    alerts,
    send: (body) => load("app/api/demo-request/route.ts").POST(request(body)),
    sendDetails: (body) =>
      load("app/api/demo-request/details/route.ts").POST(request(body)),
  };
}

// ── the contract ──

test("who gets the calendar at once, for every role, company type and size", () => {
  // B2B teams; an agency or a company that sells to consumers always waits
  const b2b = {
    "Founder or CEO": ["review", "book", "book", "book"],
    Sales: ["review", "book", "book", "book"],
    "Marketing or growth": ["review", "book", "book", "book"],
    "GTM engineer or RevOps": ["book", "book", "book", "book"],
    Other: ["review", "book", "book", "book"],
  };
  const { DEMO_CHOICES, demoRoute } = contract;
  // An option added to the form has to be given its routes here.
  assert.deepEqual(plain(DEMO_CHOICES.role), Object.keys(b2b));
  assert.deepEqual(plain(DEMO_CHOICES.business), [
    "B2B (sells to businesses)",
    "Agency (works for clients)",
    "B2C (sells to consumers)",
  ]);
  assert.deepEqual(plain(DEMO_CHOICES.size), ["1–10", "11–50", "51–200", "201+"]);
  for (const business of DEMO_CHOICES.business)
    for (const [role, routes] of Object.entries(b2b))
      assert.deepEqual(
        plain(DEMO_CHOICES.size.map((size) => demoRoute({ role, business, size }))),
        business === "B2B (sells to businesses)" ? routes : ["review", "review", "review", "review"],
        `${role}, ${business}`,
      );
});
test("the review reason names what makes the request wait", () => {
  const { demoReviewReason } = contract;
  const gtm = "GTM engineer or RevOps";
  assert.equal(demoReviewReason({ role: gtm, business: "Agency (works for clients)", size: "201+" }), "Agency");
  assert.equal(demoReviewReason({ role: gtm, business: "B2C (sells to consumers)", size: "11–50" }), "Sells to consumers");
  assert.equal(
    demoReviewReason({ role: "Founder or CEO", business: "B2B (sells to businesses)", size: "1–10" }),
    "1–10 people, no GTM engineer",
  );
});
test("validation: four known options, a work email, a v4 id; nothing else is kept", () => {
  const { parseQualification } = contract;
  const ok = parseQualification({ ...valid, email: "  Demo@Example.com ", budget: "$1", name: "x" });
  assert.ok(ok.ok);
  assert.equal(ok.id, ID);
  assert.deepEqual(plain(ok.value), {
    goal: valid.goal,
    role: valid.role,
    business: valid.business,
    size: valid.size,
    email: "demo@example.com",
  });
  const personal = parseQualification({ ...valid, email: "demo@gmail.com" });
  assert.equal(personal.field, "email");
  assert.equal(personal.reason, "personal_email");
  for (const [patch, field] of [
    [{ goal: undefined }, "goal"],
    [{ goal: "Everything" }, "goal"],
    // a page loaded before 2026-12-03 sends the old answers: it is asked to reload
    [{ goal: "Scale our existing outbound", role: "Sales or growth team", business: undefined }, "goal"],
    [{ role: "Head of Growth" }, "role"],
    [{ role: "Agency" }, "role"],
    [{ business: undefined }, "business"],
    [{ business: "B2B" }, "business"],
    [{ size: "10–50" }, "size"],
    [{ email: "" }, "email"],
    [{ email: "demo@example" }, "email"],
    [{ email: "demo@example.com/about" }, "email"],
    [{ email: "demo@example.com/" }, "email"],
    [{ email: "demo@example.com:8080" }, "email"],
    // the team reads the address in an alert: it can never be a link
    [{ email: "https://example.com/login?@acme.com" }, "email"],
    [{ email: "example.com/login@acme.com" }, "email"],
    [{ email: "<https://example.com>@acme.com" }, "email"],
    [{ email: `${"a".repeat(200)}@example.com` }, "email"],
    [{ submissionId: "nope" }, "submissionId"],
  ]) {
    const parsed = parseQualification({ ...valid, ...patch });
    assert.equal(parsed.ok, false, JSON.stringify(patch));
    assert.equal(parsed.field, field, JSON.stringify(patch));
  }
  for (const email of ["jean-luc.o'neil+demo@mail.example.co.uk", "r&d_2@example.io", "demo@müller.example"])
    assert.equal(parseQualification({ ...valid, email }).ok, true, email);
  for (const input of [null, [], "x"]) assert.equal(parseQualification(input).ok, false);
});
test("the company website comes from the email's domain", () => {
  const { emailWebsite } = contract;
  assert.equal(emailWebsite("demo@example.com"), "https://example.com");
  assert.equal(emailWebsite("demo@mail.example.co.uk"), "https://mail.example.co.uk");
  for (const email of ["demo@example.com/x", "demo@u:p@", "demo@localhost"])
    assert.equal(emailWebsite(email), null, email);
});

// ── POST /api/demo-request ──

test("a clear fit gets the calendar: stored as handled, in the CRM, nobody to alert", async () => {
  const { db, rows } = table();
  const { send, notes, alerts } = site({ db });
  const r = await send(valid);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, route: "book" });
  const row = rows.get(ID);
  assert.equal(row.status, "approved");
  assert.equal(row.reviewed_by, "calendar (automatic)");
  assert.equal(row.crm_state, "sent");
  assert.deepEqual(row.answers, {
    name: "",
    email: "demo@example.com",
    website: "https://example.com",
    role: valid.role,
    business: valid.business,
    size: valid.size,
    goal: valid.goal,
    source: "https://pancake.ai/demo",
    route: "The calendar opened on the page",
  });
  assert.equal(notes.length, 1);
  assert.equal(notes[0].email, "demo@example.com");
  assert.match(
    notes[0].content,
    /^Status: The calendar opened on the page\nGoal: Track market signals\nRole: Sales\nCompany type: B2B \(sells to businesses\)\nCompany size: 11–50\n/,
  );
  assert.equal(alerts.length, 0);
});
test("a failed save or a missing database never costs a fit the calendar", async () => {
  for (const db of [null, table({ insertError: { code: "57014" } }).db]) {
    const { send, notes } = site({ db });
    const r = await send(valid);
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { ok: true, route: "book" });
    assert.equal(notes.length, 1);
  }
});
test("a database that hangs never costs a fit the calendar either", async () => {
  const never = () => new Promise(() => {});
  const { db } = table();
  for (const hanging of [
    { from: () => ({ insert: never }) },
    { from: (name) => ({ ...db.from(name), update: () => ({ eq: never }) }) },
  ]) {
    const { send, notes } = site({ db: hanging, setTimeoutImpl: (run) => setTimeout(run, 5) });
    const r = await send(valid);
    assert.deepEqual(await r.json(), { ok: true, route: "book" });
    assert.equal(notes.length, 1);
  }
});
test("a request that waits is in the queue first, then in the CRM and announced once", async () => {
  const { db, rows } = table();
  const { send, notes, alerts } = site({ db });
  const r = await send(waits);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, route: "review" });
  const row = rows.get(ID);
  // no status: the column's default is "pending"
  assert.equal(row.status, undefined);
  assert.equal(row.answers.reviewReason, "1–10 people, no GTM engineer");
  assert.match(notes[0].content, /Waiting for review at https:\/\/pancake\.ai\/demo\/review/);
  assert.deepEqual(alerts, [
    {
      email: "demo@example.com",
      reason: "1–10 people, no GTM engineer",
      facts: [
        "Goal: Track market signals",
        "Role: Sales",
        "Company type: B2B (sells to businesses)",
        "Company size: 1–10",
      ],
    },
  ]);
  // The same submission again (a retry after a timeout): same answer, announced once.
  const again = await send(waits);
  assert.deepEqual(await again.json(), { ok: true, route: "review" });
  assert.equal(alerts.length, 1);
  assert.equal(notes.length, 1);
  // Another request under the same id is refused, never merged.
  assert.equal((await send({ ...waits, business: "Agency (works for clients)" })).status, 503);
  assert.equal(alerts.length, 1);
});
test("a retry after a first try that stopped halfway still reaches the CRM and the team", async () => {
  const { db, rows } = table();
  const { send, notes, alerts } = site({ db });
  await send(waits);
  // what the first try leaves behind when it stops right after the save
  rows.set(ID, { ...rows.get(ID), crm_state: "pending" });
  notes.length = alerts.length = 0;
  assert.deepEqual(await (await send(waits)).json(), { ok: true, route: "review" });
  assert.equal(notes.length, 1);
  assert.equal(alerts.length, 1);
  assert.equal(rows.get(ID).crm_state, "sent");
});
test("a request that waits is refused when the queue cannot keep it", async () => {
  const { send, notes, alerts } = site();
  const r = await send(waits);
  assert.equal(r.status, 503);
  assert.equal((await r.json()).ok, false);
  assert.equal(notes.length + alerts.length, 0);
});
test("team addresses see both routes and write nothing", async () => {
  const db = {
    from() {
      throw Error("Must not write");
    },
  };
  const { send, sendDetails, notes, alerts } = site({ db });
  for (const [body, route] of [
    [valid, "book"],
    [waits, "review"],
  ]) {
    const r = await send({ ...body, email: "qa@pancake.ai" });
    assert.deepEqual(await r.json(), { ok: true, route });
  }
  assert.equal((await sendDetails({ submissionId: ID, email: "qa@pancake.ai", crm: "Attio" })).status, 200);
  assert.equal(notes.length + alerts.length, 0);
});
test("the hidden field stores nothing; a personal address gets the form's own words", async () => {
  const { db, rows } = table();
  const { send, alerts } = site({ db });
  assert.deepEqual(await (await send({ ...valid, nickname: "bot" })).json(), { ok: true, route: "review" });
  const r = await send({ ...valid, email: "demo@gmail.com" });
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), {
    ok: false,
    error: "Use your work email. Personal addresses can't book a demo.",
    field: "email",
  });
  assert.equal(rows.size + alerts.length, 0);
});

// ── POST /api/demo-request/details ──

test("the optional answers join the request with the same id and email", async () => {
  const { db, rows } = table();
  const { send, sendDetails, notes } = site({ db });
  await send(valid);
  const r = await sendDetails({ submissionId: ID, email: valid.email, crm: "HubSpot", sequencer: "", timing: "This month" });
  assert.equal(r.status, 200);
  assert.equal(rows.get(ID).answers.crm, "HubSpot");
  assert.equal(rows.get(ID).answers.timing, "This month");
  assert.equal(rows.get(ID).answers.goal, valid.goal);
  assert.equal("sequencer" in rows.get(ID).answers, false);
  assert.equal(rows.get(ID).status, "approved");
  assert.equal(notes[1].title, "Demo request: more details");
  assert.equal(notes[1].content, "Answered on pancake.ai/demo after booking\nCRM: HubSpot\nTiming: This month");
});
test("the optional answers are refused for someone else's request, unknown options or none", async () => {
  const { db, rows } = table();
  const { send, sendDetails, notes } = site({ db });
  await send(valid);
  for (const [body, status] of [
    [{ submissionId: ID, email: "other@example.com", crm: "HubSpot" }, 404],
    [{ submissionId: "da87f89e-e51f-4248-9900-fcf6d7e084fd", email: valid.email, crm: "HubSpot" }, 404],
    [{ submissionId: ID, email: valid.email, crm: "Excel" }, 400],
    [{ submissionId: ID, email: valid.email }, 400],
    [{ submissionId: ID, email: valid.email, crm: ["HubSpot"] }, 400],
  ])
    assert.equal((await sendDetails(body)).status, status, JSON.stringify(body));
  assert.equal("crm" in rows.get(ID).answers, false);
  assert.equal(notes.length, 1);
});

// ── the alert ──

const alert = {
  email: "demo@example.com",
  reason: "Agency",
  facts: ["Goal: <!channel> & more"],
};
test("a review alert goes to Slack when its webhook is set, with nothing left to format", async () => {
  const calls = [];
  const { alertDemoReview } = runtime({
    env: { SLACK_DEMO_WEBHOOK_URL: "https://slack.test/hook", SENDGRID_API_KEY: "test-only" },
    fetchImpl: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return new Response("ok");
    },
  })("lib/demo-alert.ts");
  assert.equal(await alertDemoReview(alert), "slack");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://slack.test/hook");
  assert.equal(
    calls[0].body.text,
    "New demo request: demo@example.com\nWhy it waits: Agency\nGoal: &lt;!channel&gt; &amp; more\nReview it: https://pancake.ai/demo/review",
  );
});
test("without a webhook, or when Slack refuses, the reviewers get an email they can answer", async () => {
  for (const env of [{}, { SLACK_DEMO_WEBHOOK_URL: "https://slack.test/hook" }]) {
    const emails = [];
    const { alertDemoReview } = runtime({
      env: { ...env, SENDGRID_API_KEY: "test-only", DEMO_REVIEWER_EMAILS: "a@pancake.ai, b@pancake.ai" },
      fetchImpl: async (url, init) => {
        if (url.startsWith("https://slack.test")) return new Response("no", { status: 403 });
        emails.push({ url, body: JSON.parse(init.body) });
        return new Response(null, { status: 202 });
      },
    })("lib/demo-alert.ts");
    assert.equal(await alertDemoReview(alert), "email");
    assert.equal(emails.length, 1);
    const { url, body } = emails[0];
    assert.equal(url, "https://api.sendgrid.com/v3/mail/send");
    assert.deepEqual(body.personalizations, [{ to: [{ email: "a@pancake.ai" }, { email: "b@pancake.ai" }] }]);
    assert.deepEqual(body.reply_to, { email: "demo@example.com" });
    assert.equal(body.subject, "Demo request to review: example.com");
    assert.equal(body.content.length, 1);
    assert.equal(body.content[0].type, "text/plain");
  }
});
test("the alert never throws, and does nothing when nothing is configured", async () => {
  assert.equal(await runtime()("lib/demo-alert.ts").alertDemoReview(alert), "none");
  const { alertDemoReview } = runtime({
    env: { SLACK_DEMO_WEBHOOK_URL: "https://slack.test/hook", SENDGRID_API_KEY: "test-only" },
    fetchImpl: async () => {
      throw Error("down");
    },
  })("lib/demo-alert.ts");
  assert.equal(await alertDemoReview(alert), "none");
});

// ── the calendar ──

test("the calendar's address carries the email and the answers, never a name", () => {
  const { demoCallEmbedUrl } = runtime()("lib/booking.ts");
  const { value } = contract.parseQualification(valid);
  const url = new URL(demoCallEmbedUrl(value.email, contract.demoContextLine(value), { compact: true }));
  assert.equal(url.origin + url.pathname, "https://calendly.com/getpancake/call-with-francois-20-minutes");
  assert.equal(url.searchParams.get("email"), "demo@example.com");
  assert.equal(
    url.searchParams.get("a1"),
    "Booked from pancake.ai/demo. Goal: Track market signals. Role: Sales. Company type: B2B (sells to businesses). Company size: 11–50.",
  );
  assert.equal(url.searchParams.has("name"), false);
});
test("an invitation opens the demo call, whichever page the request came from", async () => {
  const token = "a".repeat(64);
  for (const source of [
    "https://pancake.ai/demo",
    undefined, // a request from before 2026-12-02 has no source
    "https://pancake.ai/white-glove",
    "https://brain.pancake.ai/white-glove",
  ]) {
    const query = {
      select: () => query,
      eq: () => query,
      gt: () => query,
      maybeSingle: async () => ({ data: { answers: { service: "White Glove", source } } }),
    };
    const { GET } = runtime({ db: { from: () => query } })("app/demo/book/[token]/route.ts");
    const r = await GET(new Request("https://pancake.ai/demo/book/" + token), { params: { token } });
    assert.equal(r.status, 303);
    assert.equal(r.headers.get("location"), "https://calendly.com/getpancake/call-with-francois-20-minutes", String(source));
  }
});

// ── the form ──

test("a goal's button has no text: the ad tags record the text of what is clicked", () => {
  const nothing = () => null;
  const { default: DemoRequestFlow } = runtime({
    stubs: Object.fromEntries(
      ["AiSalesCall", "DemoCalendar", "DemoDetailsForm", "DemoTrustBand"].map((name) => [
        `@/components/sections/demo/${name}`,
        { [name]: nothing },
      ]),
    ),
  })("components/sections/demo/DemoRequestFlow.tsx");
  const html = renderToStaticMarkup(createElement(DemoRequestFlow));
  const buttons = [...html.matchAll(/<button([^>]*class="request-option"[^>]*)>(.*?)<\/button>/g)];
  assert.equal(buttons.length, contract.DEMO_CHOICES.goal.length);
  buttons.forEach(([, attributes, text], i) => {
    const option = contract.DEMO_CHOICES.goal[i];
    assert.equal(text, "");
    assert.ok(!attributes.includes(option));
    const [, id] = attributes.match(/aria-labelledby="([^"]+)"/);
    const [, detail] = attributes.match(/aria-describedby="([^"]+)"/);
    assert.ok(html.includes(`<span id="${id}" class="request-choice__name">${option}</span>`), option);
    assert.match(html, new RegExp(`<span id="${detail}" class="request-choice__detail">[^<]+</span>`));
    // both lie in one aria-hidden layer over the button
    assert.ok(html.includes(`<span class="request-choice__text" aria-hidden="true"><span id="${id}"`), option);
  });
  assert.ok(html.includes("Backed by"));
});
test("a list's field and options have no text either; ids hold numbers, never an answer", () => {
  const { DemoSelect } = runtime()("components/sections/demo/DemoSelect.tsx");
  const options = contract.DEMO_CHOICES.role;
  const render = (value) =>
    renderToStaticMarkup(
      createElement(DemoSelect, {
        id: "request-role",
        label: "Your role",
        placeholder: "Choose one",
        options,
        value,
        onChange() {},
      }),
    );
  for (const value of ["", options[3]]) {
    const html = render(value);
    const buttons = [...html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)];
    assert.equal(buttons.length, 1 + options.length);
    for (const [, attributes, text] of buttons) {
      assert.equal(text, "");
      for (const option of options) assert.ok(!attributes.includes(option), option);
      assert.match(attributes, /aria-labelledby="[^"]+"/);
    }
    const [field] = buttons;
    assert.match(field[1], /role="combobox"/);
    assert.match(field[1], /aria-expanded="false"/);
    assert.match(field[1], /aria-labelledby="request-role-label request-role-value"/);
    assert.ok(html.includes(`<span id="request-role-value" class="request-select__value"`));
    assert.ok(html.includes(`aria-hidden="true">${value || "Choose one"}</span>`));
    options.forEach((option, i) => {
      assert.ok(html.includes(`<span id="request-role-option-${i}-name" class="request-select__name" aria-hidden="true">${option}</span>`));
    });
    assert.equal((html.match(/aria-selected="true"/g) || []).length, value ? 1 : 0);
    // the list is closed until the field is used
    assert.match(html, /<div id="request-role-list" role="listbox" aria-labelledby="request-role-label"[^>]* hidden=""/);
  }
});

// ── the review queue ──

test("the queue lists every request that waits, then the 100 latest others", async () => {
  const stored = Array.from({ length: 150 }, (_, i) => ({
    id: i,
    created_at: new Date(Date.UTC(2026, 11, 1) + i * 60_000).toISOString(),
    // the two oldest requests still wait
    status: i < 2 ? "pending" : "approved",
  }));
  const db = {
    from() {
      let rows = [...stored];
      const query = {
        select: () => query,
        order(column, { ascending }) {
          rows.sort((a, b) => (a[column] < b[column] ? -1 : 1) * (ascending ? 1 : -1));
          return query;
        },
        eq: (column, value) => ((rows = rows.filter((row) => row[column] === value)), query),
        neq: (column, value) => ((rows = rows.filter((row) => row[column] !== value)), query),
        limit: (n) => ((rows = rows.slice(0, n)), query),
        then: (resolve) => resolve({ data: rows, error: null }),
      };
      return query;
    },
  };
  const { default: Page } = runtime({
    db,
    session: { email: "francois@pancake.ai" },
    stubs: { "./queue": { default: () => null } },
  })("app/demo/review/page.tsx");
  const { rows } = (await Page()).props;
  assert.deepEqual(plain(rows.slice(0, 4).map((row) => row.id)), [1, 0, 149, 148]);
  assert.equal(rows.length, 102);
});

test("cross-origin submissions and unauthenticated approvals are refused", async () => {
  const req = request(valid);
  req.headers.set("origin", "https://evil.example");
  assert.equal(
    (await runtime()("app/api/demo-request/route.ts").POST(req)).status,
    403,
  );
  assert.equal(
    (
      await runtime()("app/api/demo-review/[id]/route.ts").POST(
        request({ action: "approve" }),
        { params: { id: valid.submissionId } },
      )
    ).status,
    403,
  );
});
test("approval refuses to mutate without email configuration", async () => {
  const load = runtime({
    db: {
      from() {
        throw Error("Must not mutate");
      },
    },
  });
  assert.equal(
    (
      await load("lib/demo-invitation.ts").approveDemo(
        valid.submissionId,
        "francois@pancake.ai",
        "",
      )
    ).ok,
    false,
  );
});
test("concurrent approvals send once and persist email acceptance", async () => {
  let claimed = false,
    sends = 0;
  const updates = [];
  const db = {
    from: () => ({
      update(value) {
        updates.push(value);
        const query = {
          eq() {
            return query;
          },
          select() {
            return query;
          },
          async maybeSingle() {
            if (claimed) return { data: null };
            claimed = true;
            return { data: { answers: valid } };
          },
          then(resolve) {
            return Promise.resolve({ error: null }).then(resolve);
          },
        };
        return query;
      },
    }),
  };
  const load = runtime({
    db,
    env: { SENDGRID_API_KEY: "test-only" },
    fetchImpl: async () => {
      sends++;
      return new Response(null, { status: 202 });
    },
  });
  const results = await Promise.all([
    load("lib/demo-invitation.ts").approveDemo(
      valid.submissionId,
      "francois@pancake.ai",
      "",
    ),
    load("lib/demo-invitation.ts").approveDemo(
      valid.submissionId,
      "francois@pancake.ai",
      "",
    ),
  ]);
  assert.equal(sends, 1);
  assert.equal(results.filter((r) => r.ok).length, 1);
  assert.ok(updates.some((u) => u.email_state === "sent"));
  assert.ok(!JSON.stringify(updates).includes("/demo/book/"));
});

test("voice startup rejection is a failure even when remote disconnect looks normal", () => {
  const { aiSalesDisconnectPhase } = runtime()("lib/ai-sales.ts");
  assert.equal(aiSalesDisconnectPhase({ reason: "agent" }, { spoke: false, handedOff: false }), "failed");
  assert.equal(aiSalesDisconnectPhase({ reason: "user" }, { spoke: false, handedOff: false }), "failed");
  assert.equal(aiSalesDisconnectPhase({ reason: "agent" }, { spoke: true, handedOff: false }), "ended");
  assert.equal(aiSalesDisconnectPhase({ reason: "error", message: "network" }, { spoke: true, handedOff: false }), "failed");
  assert.equal(aiSalesDisconnectPhase({ reason: "error", message: "network" }, { spoke: true, handedOff: true }), "ended");
});

test("Juicy on /demo: knows the stage, never gets the email, a calendar or a sign-up to offer", () => {
  const { aiSalesDynamicVariables, demoRequestContext, demoRequestKnown } = runtime()("lib/ai-sales.ts");
  const { DEMO_CALL } = runtime()("lib/booking.ts");
  const meetingNames = { enterprise: "enterprise call", whiteGlove: "White Glove consultation" };
  const variables = (email) =>
    aiSalesDynamicVariables(demoRequestKnown(email), {
      sent: false,
      timeZone: "Europe/Paris",
      now: new Date("2026-12-02T18:00:00Z"),
      meetingNames,
    });
  const filled = variables(" ada@acme.com ");
  assert.equal(filled.email_known, "yes");
  assert.ok(!JSON.stringify(filled).includes("ada@acme.com"));
  assert.equal(filled.form_sent, "no");
  assert.equal(filled.booking_event_type, "");
  // ElevenLabs refuses to start when a variable the agent uses is missing.
  const empty = variables("");
  assert.deepEqual(Object.keys(empty).sort(), Object.keys(filled).sort());
  assert.equal(empty.email_known, "no");
  for (const stage of ["form", "calendar", "booked", "review"])
    assert.match(demoRequestContext(stage), /Do not offer a sign-up or a free trial, do not propose calendar times/);
  assert.match(demoRequestContext("form"), /picks a goal, then their role, company type and company size/);
  assert.match(demoRequestContext("calendar"), /The calendar is open on the page/);
  assert.match(demoRequestContext("booked"), new RegExp(`booked a ${DEMO_CALL.minutes}-minute call`));
  assert.match(demoRequestContext("review"), /already sent a demo request/);
});

// The example on the use case pages (components/sections/warehouse/use-cases/asks.ts): four jobs that no other page
// has, each with where it looked, its own picture and what was done; its numbers are the same wherever they are said;
// a phone gets the rows of a table in words; no company is in a line to pick; a typed line gets the nearest answer,
// and what it does not know, it says.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const test = require('node:test');

const root = process.cwd();
const ts = require(path.join(root, 'node_modules/typescript'));
for (const ext of ['.ts', '.tsx'])
  require.extensions[ext] = (module, file) =>
    module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { target: 'ES2020', module: 'CommonJS', jsx: 'react-jsx', esModuleInterop: true } }).outputText, file);
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...rest) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...rest);
};
const { USE_CASE_PAGES } = require(path.join(root, 'components/sections/warehouse/use-cases/data.ts'));
const { answerTo, figure, inWords, readsOf, UNKNOWN } = require(path.join(root, 'components/sections/warehouse/use-cases/asks.ts'));
const { jobOf } = require(path.join(root, 'components/sections/warehouse/use-cases.ts'));
const { COMPANIES } = require(path.join(root, 'components/sections/warehouse/data.ts'));
const { SOURCES } = require(path.join(root, 'components/sections/warehouse/Source.tsx'));

const pageOf = (slug) => USE_CASE_PAGES.find((one) => one.slug === slug);
const asksOf = (slug) => [...pageOf(slug).chat.asks, ...pageOf(slug).chat.more, ...pageOf(slug).roles];
const known = (slug, kind) => asksOf(slug).find(({ is }) => is === kind);
/** the picture of an answer */
const PICTURES = ['cross', 'signs', 'bars', 'versus', 'split', 'rows', 'letters', 'facts'];
const pictureOf = (ask) => {
  const has = PICTURES.filter((one) => ask[one]);
  assert.equal(has.length, 1, `${ask.q}: ${has}`);
  return has[0] === 'rows' ? ask.rows.kind : has[0];
};
const falls = (many, slug) => many.reduce((before, now) => (assert.ok(now < before, `${slug}: ${many}`), now));

test('every line of every page gets its own answer, however it is typed', () => {
  for (const { slug, chat } of USE_CASE_PAGES) {
    const asks = asksOf(slug);
    assert.ok(chat.asks.length === 4 && asks.length >= 8, slug);
    assert.equal(new Set(asks.map(({ q }) => q)).size, asks.length, slug);
    for (const ask of asks) {
      assert.equal(answerTo(ask.q, asks), ask, `${slug}: ${ask.q}`);
      assert.equal(answerTo(` ${ask.q.toUpperCase().replace(/[?.!,]/g, '')} `, asks), ask, `${slug}: ${ask.q}`);
    }
  }
});

test('what a page tells the agent once and for all, typed in its chat, gets its first job', () => {
  for (const { slug, prompt, chat } of USE_CASE_PAGES)
    for (const typed of [prompt, prompt.toLowerCase().replace(/\.$/, '')]) assert.equal(answerTo(typed, asksOf(slug), prompt), chat.asks[0], `${slug}: ${typed}`);
});

test('a page has four jobs that no other page has, and opens on a picture that no other page opens on', () => {
  const lines = USE_CASE_PAGES.flatMap(({ chat }) => chat.asks.map(({ q }) => q));
  assert.equal(new Set(lines).size, 40);
  assert.equal(new Set(USE_CASE_PAGES.map(({ chat }) => pictureOf(chat.asks[0]))).size, 10);
  for (const { slug, chat } of USE_CASE_PAGES) assert.equal(new Set(chat.asks.map(pictureOf)).size, 4, slug);
  // the same first words on ten pages would be a template
  assert.ok(new Set(lines.map((q) => q.split(' ')[0])).size >= 9);
});

test('a line to pick is a job over everyone: short, with no company in it', () => {
  const names = Object.keys(COMPANIES);
  assert.ok(names.length > 10);
  for (const { slug } of USE_CASE_PAGES)
    for (const { q } of asksOf(slug)) {
      assert.ok(q.length <= 46, `${slug}: ${q}`);
      for (const name of names) assert.ok(!new RegExp(`\\b${name}\\b`, 'i').test(q), `${slug}: ${q}`);
    }
});

test('its button has a few words, that no other button has, and what is typed the same way gets the same answer', () => {
  const buttons = USE_CASE_PAGES.flatMap(({ chat }) => chat.asks.map(({ short }) => short));
  assert.equal(new Set(buttons).size, 40);
  for (const { slug, chat } of USE_CASE_PAGES)
    for (const ask of chat.asks) {
      assert.ok(ask.short.length <= 26 && ask.short.length < ask.q.length && !/[.?!]$/.test(ask.short), `${slug}: ${ask.short}`);
      assert.equal(answerTo(ask.short, asksOf(slug)), ask, `${slug}: ${ask.short}`);
      for (const name of Object.keys(COMPANIES)) assert.ok(!ask.short.includes(name), `${slug}: ${ask.short}`);
    }
});

test('it answers as in any chat: where it looked, each tool by its name, then a sentence, then what was done, and where', () => {
  for (const { slug, chat } of USE_CASE_PAGES)
    for (const ask of chat.asks) {
      const at = `${slug}: ${ask.q}`;
      const reads = readsOf(ask);
      assert.ok(reads.length === 2 || reads.length === 3, at);
      assert.equal(new Set(reads).size, reads.length, at);
      // their names hold on one line of a phone, and the sentence on two
      const names = reads.map((from) => SOURCES[from].name).join(', ');
      assert.ok(names.length <= 36, `${at}: ${names}`);
      assert.ok(ask.say.length <= 81 && /[.:]$/.test(ask.say), `${at}: ${ask.say.length}`);
      assert.ok(['hubspot', 'slack', 'lemlist'].includes(ask.last.in), at);
      assert.ok(ask.last.text.length <= 36 && !/[.:]$/.test(ask.last.text), `${at}: ${ask.last.text}`);
    }
});

test('a phone has no room for columns: each row is said in words, in one short sentence', () => {
  const lines = USE_CASE_PAGES.flatMap(({ slug, chat }) =>
    chat.asks.flatMap(({ rows, found = [] }) => [
      ...(rows ? inWords(rows) : []).map((row) => ({ ...row, slug })),
      ...found.map(({ name, who, why }) => ({ slug, lead: `${name}, ${who}`, words: [why] })),
    ]),
  );
  assert.equal(lines.length, 69);
  for (const { slug, lead, end = '', words } of lines) {
    const said = words.map((one) => (typeof one === 'string' ? one : one.who)).join('');
    const at = `${slug}: ${lead}: ${said}`;
    assert.ok(said.length <= 42 && /^[A-Z“\d].*[.”]$/.test(said) && !/\.\.|undefined| {2}/.test(said), at);
    // only a number is at the other end of the line: words all start on the same edge
    assert.ok(!end || (/^\+?[$\d]/.test(end) && lead.length + end.length <= 36), at);
  }
});

test('what a page opens on says as much on a phone: who it is, and what to do about them', () => {
  let checked = 0;
  for (const { slug, chat } of USE_CASE_PAGES) {
    const { rows } = chat.asks[0];
    const told = rows ? rows.heads.map((head, n) => (/^(What to do|What to offer|What I did|Who to call|Why them)$/.test(head) ? n : -1)).filter((n) => n >= 0) : [];
    for (const [n, { lead, words }] of (rows ? inWords(rows) : []).entries()) {
      const said = `${lead} ${words.map((one) => (typeof one === 'string' ? one : one.who)).join('')}`;
      const { who, miss } = Object.assign({}, ...rows.rows[n].filter((cell) => typeof cell === 'object'));
      for (const one of [who, miss]) if (one) assert.ok(said.includes(one), `${slug}: ${said}: ${one}`);
      for (const cell of told) {
        const has = rows.rows[n][cell].match(/\w{3,}/g).filter((word) => !/^(the|and|for|your|you|their)$/i.test(word));
        assert.ok(has.some((word) => new RegExp(`\\b${word}\\b`, 'i').test(said)), `${slug}: ${said}: ${rows.rows[n][cell]}`);
        checked++;
      }
    }
  }
  assert.ok(checked >= 18, `${checked}`);
});

test('the list of the use cases has a small picture of each, for a phone', () => {
  for (const { slug } of USE_CASE_PAGES)
    for (const wide of [480, 1280]) assert.ok(fs.existsSync(path.join(root, `public/lp-scheme/still/${jobOf(slug).id}-${wide}.webp`)), `${slug}: ${wide}`);
});

test('there is little to read: a sentence, short values with their unit, and one line at the end', () => {
  for (const { slug } of USE_CASE_PAGES)
    for (const { q, say, found = [], letters, facts = [], last, signs, bars, rows, versus } of asksOf(slug)) {
      const at = `${slug}: ${q}`;
      assert.ok(say.length <= 125, `${at}: ${say.length}`);
      if (last) assert.ok(last.text.length <= 60, `${at}: ${last.text}`);
      for (const { has, name } of found) for (const one of has) assert.ok(one.length <= 12 && !name.endsWith(one) && !/^\d+$/.test(one), `${at}: ${one}`);
      for (const { text } of facts) assert.ok(text.length <= 40, `${at}: ${text}`);
      for (const { draft, who } of letters?.found ?? []) {
        const words = draft.replace(/\|\w+\]|\[/g, '');
        assert.ok(draft.match(/\[[^\]|]+\|\w+\]/g).length <= 3 && words.length <= 190, `${at}: ${words.length}`);
        assert.ok(!words.includes(who), `${at}: ${draft}`);
      }
      for (const cell of rows ? rows.rows.flat() : []) if (typeof cell === 'string') assert.ok(cell.length <= 44, `${at}: ${cell}`);
      if (rows) assert.ok(rows.rows.length === 3 && rows.rows.every((row) => row.length === rows.heads.length), at);
      for (const list of [signs, bars, versus]) if (list) assert.equal(list.rows.length, 3, at);
      if (last) assert.doesNotMatch(`${say} ${last.text}`, /\bwas [0-9$]/, at);
    }
});

test('the numbers are the same wherever they are said', () => {
  for (const { slug, find, act } of USE_CASE_PAGES) {
    for (const { q, say, cross, signs, bars } of asksOf(slug)) {
      // each number is among the one before, and the sentence is about the last one
      if (cross) {
        falls([cross.many, ...cross.checks.map((check) => check.many)], slug);
        assert.equal(new Set(cross.checks.map(({ from }) => from)).size, 3, `${slug}: ${q}`);
        assert.match(say, new RegExp(`\\b${cross.checks[2].many}\\b`), slug);
      }
      if (signs) {
        falls(signs.rows.map(({ share }) => share), slug);
        for (const { share, rest } of signs.rows) assert.ok(rest * 3 < share, `${slug}: ${share} and ${rest}`);
      }
      if (bars) falls(bars.rows.map(([, many]) => Number(many.replace(/[^\d.]/g, ''))), slug);
    }
    // the three moments, the top of the page and who to talk to say the same
    const { cross, found } = known(slug, 'who');
    const { letters, say, last } = known(slug, 'write');
    assert.deepEqual(jobOf(slug).reads, cross.checks.map(({ from }) => from), slug);
    assert.deepEqual(letters.found.map(({ name, who }) => [name, who]), found.map(({ name, who }) => [name, who]), slug);
    assert.ok(letters.at === 0 && /^I wrote |\. I wrote to each one:$/.test(say) && say.match(/\d+/)[0] === `${cross.checks[2].many}`, slug);
    assert.match(last.text, new RegExp(`^(All ${cross.checks[2].many} are set for|lemlist sends them) \\w+ at \\d+ [ap]m$`), slug);
    if (slug === 'account-story') continue; // its three moments are about one account
    assert.equal(find.many, cross.checks[2].many, slug);
    assert.ok(find.of.includes(` ${figure(cross.many)} `), `${slug}: ${find.of}`);
    assert.ok(act.done.startsWith(`${find.many} `), `${slug}: ${act.done}`);
    // and so does the first answer, which is what the page opens on
    const [first] = pageOf(slug).chat.asks;
    assert.match(`${first.say} ${first.last.text}`, new RegExp(`\\b${find.many}\\b`), `${slug}: ${first.say}`);
  }
  const sum = (slug, q) => asksOf(slug).find((ask) => ask.q === q).bars.rows.reduce((all, [, many]) => all + Number(many.replace(/[^\d.]/g, '')), 0);
  assert.equal(sum('account-story', 'Rank what blocks our deals.'), 1200);
  assert.equal(sum('bigger-plans', 'Rank customers by what they could buy.'), 730);
  for (const { slug, roles } of USE_CASE_PAGES) for (const { say, tally } of roles) assert.ok(say.includes(tally[0]) && tally[1].length <= 26, `${slug}: ${tally.join(' ')}`);
});

test('the page about churn is about the same three customers from the top to the end', () => {
  const page = pageOf('churn-alerts');
  const risk = page.chat.asks[0].rows.rows;
  const three = risk.map(([{ who }]) => who).sort();
  assert.equal(new Set(three).size, 3);
  for (const { q, found, letters, rows } of asksOf('churn-alerts'))
    for (const some of [found, letters?.found, rows?.kind === 'leaves' && rows.rows.map(([from]) => from)])
      if (some && some.length === 3) assert.deepEqual(some.map(({ who }) => who).sort(), three, q);
  assert.ok(three.includes(page.act.on));
  // what each of them pays is the same in the first answer and in the list of who to call
  for (const { who, has } of known('churn-alerts', 'who').found) assert.ok(risk.find(([at]) => at.who === who)[2].startsWith(`${has[2]} `), who);
});

test('a company is your customer on every page or on none, and you have as many customers on each', () => {
  const yours = ['Discord', 'Dropbox', 'Instacart', 'Netflix', 'Perplexity', 'Replit', 'Shopify', 'Twitch'];
  // the pages about customers, but for who is in a trial; and the tables that go from a customer to somebody else
  const about = ['market-upsell', 'bigger-plans', 'churn-alerts', 'ambassadors'];
  const across = ['moves', 'leaves', 'links', 'vouches'];
  for (const { slug } of USE_CASE_PAGES)
    for (const { q, rows, bars, cross, found = [], letters, about: one } of asksOf(slug)) {
      const customers = about.includes(slug) && cross?.what !== 'trials';
      const check = (who, is) => assert.equal(yours.includes(who), is, `${slug}: ${q}: ${who}`);
      for (const { who } of [...found, ...(letters?.found ?? []), ...(one ? [one] : [])]) check(who, customers);
      for (const [cell] of bars?.rows ?? []) if (cell.who) check(cell.who, customers);
      for (const row of rows?.rows ?? []) {
        const names = row.filter((cell) => cell.who).map(({ who }) => who);
        if (across.includes(rows.kind)) assert.deepEqual(names.map((who) => yours.includes(who)), [true, false], `${slug}: ${q}: ${names}`);
        else for (const who of names) check(who, customers || row.includes('Became a customer'));
      }
    }
  const text = (file) => fs.readFileSync(path.join(root, 'components/sections/warehouse', file), 'utf8');
  for (const scene of ['market', 'upsell', 'churn'])
    for (const [, who] of text(`cases/${scene}.js`).match(/co: (\[[^\]]+\]|"\w+")/g).join().matchAll(/"(\w+)"/g)) assert.ok(yours.includes(who), `${scene}: ${who}`);
  const counts = [...`${text('use-cases/data.ts')} ${text('product/Tour.tsx')}`.matchAll(/(\d[\d,]*) customers/g)].map(([, many]) => many).filter((many) => many.includes(','));
  assert.ok(counts.length >= 5);
  assert.deepEqual([...new Set(counts)], ['1,240']);
});

test('an answer says where each of its facts comes from', () => {
  for (const { slug } of USE_CASE_PAGES)
    for (const ask of asksOf(slug)) {
      const { q, facts = [], signs, versus, cross, letters } = ask;
      const reads = readsOf(ask);
      assert.ok(reads.length >= 1, `${slug}: ${q}`);
      for (const { from } of [...facts, ...(signs?.rows ?? []), ...(versus?.rows ?? []), ...(cross?.checks ?? [])]) assert.ok(reads.includes(from), `${slug}: ${q}: ${from}`);
      for (const { draft } of letters?.found ?? []) for (const [, from] of draft.matchAll(/\|(\w+)\]/g)) assert.ok(reads.includes(from), `${slug}: ${q}: ${from}: ${draft}`);
    }
});

test('a typed line gets the nearest answer', () => {
  const near = [
    ['churn-alerts', 'who might leave', 'who'],
    ['churn-alerts', 'why do customers churn?', 'Detect the first signs of churn.'],
    ['churn-alerts', 'where did our champions go', 'Find every champion who just left.'],
    ['churn-alerts', 'which big account renews soon', 'Warn me when a customer may leave.'],
    ['fresh-tam', 'remove the companies that closed', 'Keep our target companies up to date.'],
    ['hot-accounts', 'which accounts raised money', 'Show me which accounts are heating up.'],
    ['warm-contacts', 'who came to our last meetup', 'Find event guests who use us for free.'],
    ['who-to-reach-out-to', 'which champions moved', 'Find past users at new companies.'],
    ['who-to-reach-out-to', 'who should I reach out to', 'Tell me who to contact today, and why.'],
    ['who-to-reach-out-to', 'who told us to call them later', 'Find everyone who said “call me later”.'],
    ['warm-contacts', 'which leads did we forget', 'Catch the leads nobody answered.'],
    ['warm-contacts', 'route leads without an assignee', 'Give every lead an owner.'],
    ['fresh-tam', 'update our list of target companies', 'Keep our target companies up to date.'],
    ['fresh-tam', 'update our accounts', 'Keep our target companies up to date.'],
    ['fresh-tam', 'update the owners of our accounts', 'Give each rep their 20 best accounts.'],
    ['warm-contacts', 'who should I write to first', 'who'],
    ['fresh-tam', 'who can I call today', 'who'],
    ['fresh-tam', 'split accounts between reps', 'Give each rep their 20 best accounts.'],
    ['hot-accounts', 'who should I call first', 'who'],
    ['hot-accounts', 'which deals did we lose', 'Reopen lost deals if the reason is gone.'],
    ['hot-accounts', 'prepare my next call', 'before'],
    ['account-story', 'catch me up', 'before'],
    ['account-story', 'what did we promise', 'List every promise we made on calls.'],
    ['account-story', 'will we hit the quarter', 'Check our forecast against our calls.'],
    ['bigger-plans', 'who should upgrade', 'who'],
    ['bigger-plans', 'write the offers', 'write'],
    ['missing-roles', 'who can do an introduction', 'Get an intro to every decision maker.'],
    ['ambassadors', 'who is my biggest fan', 'who'],
    ['ambassadors', 'which users bring companies', 'Tell me who to ask for a referral.'],
    ['ambassadors', 'ask them for a g2 review', 'Find a reference for every open deal.'],
    ['ambassadors', 'who should we ask for a referral?', 'Tell me who to ask for a referral.'],
    ['ambassadors', 'who should we ask for a reference?', 'Find a reference for every open deal.'],
    ['ambassadors', 'who should i ask to speak at our event?', 'Find a speaker for every event.'],
    ['ambassadors', 'ask our customers to post a video', 'Rank posts about us by the trials they bring.'],
    ['ambassadors', 'who should i ask first?', 'Tell me who to ask for a referral.'],
    ['ambassadors', 'who else should i ask?', 'Tell me who to ask for a referral.'],
    ['ambassadors', 'who can speak at our conference?', 'Find a speaker for every event.'],
    ['warm-contacts', 'who signed up this month', 'who'],
    ['market-upsell', 'who has a new vp', 'Tell me when to upsell a customer.'],
    ['missing-roles', 'my champion went quiet', 'Compare the deals we won and lost.'],
    ['missing-roles', 'how do I get past procurement', 'On every deal, find who we have not met.'],
    ['hot-accounts', 'what should I do on Monday', 'who'],
    ['account-story', 'which deals will slip', 'Check our forecast against our calls.'],
    ['bigger-plans', 'who is still on a small plan', 'Flag who is ready for a bigger plan.'],
    ['bigger-plans', 'draft an email to the biggest one', 'write'],
    ['churn-alerts', 'what do I say to someone who wants to cancel', 'write'],
    ['churn-alerts', 'why did we lose that one', 'Detect the first signs of churn.'],
  ];
  for (const [slug, typed, to] of near) {
    const one = answerTo(typed, asksOf(slug));
    assert.ok(one.is === to || one.q === to, `${slug}: ${typed}: ${one.q}`);
  }
  assert.equal(answerTo('what are the next steps', asksOf('churn-alerts')).steps.length, 3);
});

test('who to talk to, asked in any words, gets the people to talk to, on every page', () => {
  for (const { slug, chat } of USE_CASE_PAGES)
    for (const typed of [
      'who should I call this week?',
      'who should I contact this week?',
      'who should I talk to first?',
      'who do I reach out to first?',
      'tell me who to call first',
      'tell me who to email',
      'update me on who to contact this week',
      'who are the people to contact?',
      'can you help me decide who to email?',
      'who should I email to follow up?',
      'I need to know who to contact',
    ]) {
      const one = answerTo(typed, asksOf(slug));
      assert.ok(one.is === 'who' || one === chat.asks[0], `${slug}: ${typed}: ${one.q}`);
    }
  // a line that says more about whom gets the answer about them
  for (const [slug, typed, to] of [
    ['warm-contacts', 'who should I email about the event?', 'Find event guests who use us for free.'],
    ['who-to-reach-out-to', 'which past users should I contact?', 'Find past users at new companies.'],
    ['bigger-plans', 'which trials should I call?', 'Find trials that act like top customers.'],
    ['account-story', 'who should I contact about follow-ups?', 'List every promise we made on calls.'],
  ])
    assert.equal(answerTo(typed, asksOf(slug)).q, to, typed);
  assert.match(answerTo('who should I contact at Netflix about billing?', asksOf('churn-alerts')).say, /at Netflix is on your list/);
  assert.match(answerTo('who should I contact at Lovable for support?', asksOf('bigger-plans')).say, /at Lovable is on your list/);
  assert.ok(answerTo('draft an email to the new admin asking who to contact', asksOf('churn-alerts')).letters);
});

test('somebody on the list, by their company or their role: their message, or why they are on it', () => {
  for (const [slug, q, at] of [
    ['churn-alerts', 'write an email to the new admin', 0],
    ['churn-alerts', 'write to netflix', 1],
    ['hot-accounts', 'draft an email for the COO at reddit', 1],
    ['hot-accounts', 'write to the new CISO', 2],
    ['market-upsell', 'send the offer to shopify', 2],
    ['market-upsell', 'write to my champion', 0],
    ['missing-roles', 'message the CISO', 1],
  ])
    assert.equal(answerTo(q, asksOf(slug)).letters?.at, at, `${slug}: ${q}`);
  const { say, cross, found } = answerTo('tell me about netflix', asksOf('churn-alerts'));
  assert.match(say, /^The Head of Sales at Netflix is on your list/);
  assert.ok(cross && found.length === 1 && found[0].who === 'Netflix');
});

test('about Pancake: the price is the one of the plans, and it says that it is an example', () => {
  const asks = asksOf('churn-alerts');
  const { WAREHOUSE_PLANS } = require(path.join(root, 'lib/offer.ts'));
  for (const q of ['how much does it cost?', 'pricing']) assert.ok(answerTo(q, asks).say.includes(WAREHOUSE_PLANS[1].price));
  assert.match(answerTo('is this real?', asks).say, /example/);
  for (const [q, says] of [
    ['does this plug into HubSpot', /^HubSpot, Salesforce/],
    ['do you read our call recordings', /^HubSpot, Salesforce/],
    ['does it work with ChatGPT', /^Claude, ChatGPT/],
    ['where does your data come from', /50\+ data providers/],
    ['where is our data hosted', /^Pancake hosts/],
    ['how often does it run', /schedule you pick/],
    ['is our data used to train anything', /does not train/],
    ['will this get our domain flagged', /sends no email itself/],
    ['who is this even for, sales or marketing', /^For everyone/],
    ['is this just a CRM', /one warehouse/],
    ['only Europe, over 200 people', /written in advance/],
    ['can you write it less salesy', /written in advance/],
    ['can you do renewals too', /^Ten jobs/],
  ])
    assert.match(answerTo(q, asks).say, says, q);
  // whatever the first word: some of them also start a line about their accounts
  for (const [says, lines] of [
    [/per credit/, ['show me the pricing', 'which plan is the cheapest', 'compare your plans', 'how much would it cost us', 'is there a free plan', 'how much for 10 people', 'how are you priced', 'price for a team of eight', 'how does pricing work']],
    [/minutes with/, ['who do I contact for support', 'who can I talk to at Pancake', 'show me a demo', 'book a demo', 'how long is the demo', 'can someone from your team call me', 'can you show it on our own numbers']],
    [/^HubSpot, Salesforce/, ['show me your integrations', 'list integrations', 'which tools can I connect', 'show me how to connect HubSpot', 'show me how it works with Salesforce', 'does it work with our CRM']],
    [/^Claude, ChatGPT/, ['which AI assistants can read it', 'how does it work with Claude']],
    [/privacy page/, ['who can see the contacts we upload', 'how is my data protected']],
    [/^From your own tools/, ['which data providers', 'list your data sources']],
    [/^Pancake hosts/, ['who hosts the warehouse', 'what about security', 'is our customer data safe', 'show me where the data is hosted']],
    [/^Connect your tools/, ['how do I set it up', 'show me how to set it up', 'how fast can we be up and running']],
    [/one warehouse/, ['show me how it works', 'who are you', 'compare this to just asking Claude', 'what makes this different from a CRM']],
  ])
    for (const q of lines) assert.match(answerTo(q, asks).say, says, q);
});

test('a line about their own accounts never gets an answer about Pancake', () => {
  assert.equal(answerTo('How much is our forecast?', asksOf('account-story')).q, 'Check our forecast against our calls.');
  for (const [slug, q] of [
    ['market-upsell', 'how much upsell is in here'],
    ['account-story', 'how much will we close this quarter'],
    ['account-story', 'which deals are safe'],
    ['account-story', 'who asked for a discount'],
    ['account-story', 'how long do our deals take'],
    ['bigger-plans', 'who added seats'],
    ['bigger-plans', 'who is on the free plan'],
    ['warm-contacts', 'who booked a demo'],
    ['warm-contacts', 'who set up their account'],
    ['churn-alerts', 'how much does churn cost us'],
    ['hot-accounts', 'who said we cost too much'],
    ['hot-accounts', 'schedule follow ups for accounts flagged hot'],
    ['missing-roles', 'what security contacts are we missing?'],
    ['missing-roles', 'deals where only one person saw the demo'],
    ['missing-roles', 'write to the IT lead about data privacy'],
    ['churn-alerts', 'which CRM did Netflix switch to?'],
    ['churn-alerts', 'how often do they log in'],
    ['churn-alerts', 'can you tell me what tools they use'],
    ['account-story', 'prepare my next demo'],
    ['fresh-tam', 'companies using Snowflake'],
    ['bigger-plans', 'draft an offer to Netflix, no discount'],
    ['account-story', 'is our december forecast safe to share with the board'],
    ['ambassadors', 'do any referrers get a credits reward'],
  ])
    assert.doesNotMatch(
      answerTo(q, asksOf(slug)).say,
      /per credit|minutes with|^Pancake hosts|^Connect your tools|^HubSpot, Salesforce|^Claude, ChatGPT|schedule you pick|sends no email|does not train/,
      `${slug}: ${q}`,
    );
  // and a company that is on the page, in a table: the answer that has it
  assert.equal(answerTo('does anyone know the Dropbox CFO', asksOf('missing-roles')).rows.kind, 'links');
});

test('it does not make up an answer', () => {
  for (const { slug } of USE_CASE_PAGES)
    for (const q of ['what is the weather in Paris', 'asdfgh', 'show me revenue by region', 'add France'])
      assert.equal(answerTo(q, asksOf(slug)).say, UNKNOWN.say, `${slug}: ${q}`);
});

// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createCounter, stateOf } from '../src/lib/server/counter.js';
import { createProposals, cleanProposal, slugFor, MAX_WAITING } from '../src/lib/server/proposals.js';

const TODAY = '2026-11-28';
const GOOD = { title: 'One day off Instagram', ask: "Don't open Instagram for one day.", calledBy: 'Some Group', url: 'https://example.org/call', company: 'meta', kind: 'day', date: '2026-12-10' };
function fresh() {
	const db = new DatabaseSync(':memory:');
	const counter = createCounter(db, { batchSeconds: 0 });
	return { db, counter, proposals: createProposals(db) };
}

test('a proposal waits and is not an action until it is accepted', () => {
	const { counter, proposals } = fresh();
	const before = counter.listActions().length;
	assert.equal(proposals.propose(GOOD, { today: TODAY }), 'waiting');
	assert.equal(counter.listActions().length, before);
	assert.equal(proposals.waiting().length, 1);
});

test('accepting makes an action people can count in on, and empties the waiting list', () => {
	const { counter, proposals } = fresh();
	proposals.propose(GOOD, { today: TODAY });
	const { slug } = proposals.accept(proposals.waiting()[0].id);
	assert.equal(slug, 'one-day-off-instagram-2026');
	const a = counter.getAction(slug);
	assert.equal(a.called_by, 'Some Group');
	assert.equal(a.called_by_url, 'https://example.org/call');
	assert.equal(stateOf(a, TODAY), 'upcoming');
	assert.equal(counter.join(slug, 'a'.repeat(64), { today: TODAY }), 'counted');
	assert.equal(proposals.waiting().length, 0);
});

test('an accepted action survives a restart', () => {
	const { db, proposals } = fresh();
	proposals.propose(GOOD, { today: TODAY });
	const { slug } = proposals.accept(proposals.waiting()[0].id);
	assert.ok(createCounter(db, { batchSeconds: 0 }).getAction(slug));
});

test('refusing deletes it; an unknown number changes nothing', () => {
	const { proposals } = fresh();
	proposals.propose(GOOD, { today: TODAY });
	assert.equal(proposals.refuse(999), false);
	assert.equal(proposals.accept(999), null);
	assert.equal(proposals.refuse(proposals.waiting()[0].id), true);
	assert.equal(proposals.waiting().length, 0);
});

test('the same name and day cannot wait twice', () => {
	const { proposals } = fresh();
	proposals.propose(GOOD, { today: TODAY });
	assert.equal(proposals.propose({ ...GOOD, title: 'ONE DAY OFF INSTAGRAM' }, { today: TODAY }), 'already');
	assert.equal(proposals.propose({ ...GOOD, date: '2026-12-11' }, { today: TODAY }), 'waiting');
});

test('two accepted actions with the same name get different addresses; a taken slug is refused', () => {
	const { proposals } = fresh();
	proposals.propose(GOOD, { today: TODAY });
	const a = proposals.accept(proposals.waiting()[0].id);
	proposals.propose(GOOD, { today: TODAY });
	const b = proposals.accept(proposals.waiting()[0].id);
	assert.equal(b.slug, a.slug + '-2');
	proposals.propose(GOOD, { today: TODAY });
	assert.throws(() => proposals.accept(proposals.waiting()[0].id, { slug: 'x-leave' }));
	assert.throws(() => proposals.accept(proposals.waiting()[0].id, { slug: 'Bad Slug' }));
	assert.equal(proposals.waiting().length, 1);
});

test('what is refused at the door', () => {
	const bad = (over, field) => assert.deepEqual(cleanProposal({ ...GOOD, ...over }, TODAY), { ok: false, field });
	bad({ title: 'abc' }, 'title');
	bad({ title: 'x'.repeat(61) }, 'title');
	bad({ ask: 'short' }, 'ask');
	bad({ ask: 'x'.repeat(201) }, 'ask');
	bad({ calledBy: '' }, 'calledBy');
	bad({ url: 'http://example.org' }, 'url');
	bad({ url: 'javascript:alert(1)' }, 'url');
	bad({ url: 'https://localhost/x' }, 'url');
	bad({ url: 'https://user:pass@example.org/' }, 'url');
	bad({ company: 'nobody' }, 'company');
	bad({ kind: 'weekly' }, 'kind');
	bad({ date: '2026-11-27' }, 'date'); // yesterday
	bad({ date: '2026-02-31' }, 'date');
	bad({ date: '2029-01-01' }, 'date');
	bad({ date: undefined }, 'date');
	bad({ title: 12345 }, 'title');
});

test('text is tidied: one line, no hidden characters; a step has no date', () => {
	const c = cleanProposal({ ...GOOD, title: '  One  day\n off​ Instagram ', kind: 'step', date: '2026-12-10' }, TODAY);
	assert.equal(c.value.title, 'One day off Instagram');
	assert.equal(c.value.date, null);
});

test('a flood stops at the limit', () => {
	const { proposals } = fresh();
	for (let i = 0; i < MAX_WAITING; i++) assert.equal(proposals.propose({ ...GOOD, title: `Action number ${i}` }, { today: TODAY }), 'waiting');
	assert.equal(proposals.propose({ ...GOOD, title: 'One more action' }, { today: TODAY }), 'full');
});

test('slugs hold only letters, digits and dashes', () => {
	assert.equal(slugFor('Leave X together!', '2027-01-20'), 'leave-x-together-2027');
	assert.equal(slugFor('Ünïcode / ../ <b>', null), 'unicode-b');
	assert.equal(slugFor('مقاطعة', '2027-01-01'), 'action-2027');
});

test('a proposal keeps nothing about the sender', () => {
	const { db, proposals } = fresh();
	proposals.propose({ ...GOOD, ticket: 'a'.repeat(64), email: 'x@example.org', ip: '1.2.3.4' }, { today: TODAY });
	const cols = db.prepare('PRAGMA table_info(proposals)').all().map((c) => c.name);
	// effect and effect_url are about the campaign (Dec 1, 2026), not about who sent it
	assert.deepEqual(cols, ['id', 'title', 'ask', 'company', 'company_new', 'kind', 'date', 'called_by', 'url', 'effect', 'effect_each', 'effect_unit', 'effect_per', 'effect_url', 'day']);
});

// The effect: what one person's part is worth (Dec 1, 2026)
test('an effect is optional, needs a source, and goes with the action when accepted', () => {
	const { counter, proposals } = fresh();
	assert.equal(proposals.propose({ ...GOOD, title: 'No effect given' }, { today: TODAY }), 'waiting');
	assert.equal(proposals.propose({ ...GOOD, title: 'Too short', effectEach: 'a lot', effectUnit: 'dollars', effectPer: 'year' }, { today: TODAY }), 'bad:effect');
	assert.equal(proposals.propose({ ...GOOD, title: 'No unit', effectEach: 56, effectUnit: 'gold', effectPer: 'year' }, { today: TODAY }), 'bad:effect');
	assert.equal(proposals.propose({ ...GOOD, title: 'Nothing', effectEach: 0, effectUnit: 'dollars', effectPer: 'year' }, { today: TODAY }), 'bad:effect');
	assert.equal(proposals.propose({ ...GOOD, title: 'No source', effectEach: 56, effectUnit: 'dollars', effectPer: 'year' }, { today: TODAY }), 'bad:effectUrl');
	assert.equal(proposals.propose({ ...GOOD, title: 'Bad source', effectEach: 56, effectUnit: 'dollars', effectPer: 'year', effectUrl: 'http://example.org' }, { today: TODAY }), 'bad:effectUrl');
	const withEffect = { ...GOOD, title: 'With an effect', effectEach: 56, effectUnit: 'dollars', effectPer: 'year', effectUrl: 'https://example.org/report' };
	assert.equal(proposals.propose(withEffect, { today: TODAY }), 'waiting');
	const p = proposals.waiting().find((x) => x.title === 'With an effect');
	assert.equal(p.effect_each, 56);
	const { slug } = proposals.accept(p.id);
	const a = counter.getAction(slug);
	assert.equal(a.effect_each, 56);
	assert.equal(a.effect_unit, 'dollars');
	assert.equal(a.effect_per, 'year');
	assert.equal(a.effect_url, 'https://example.org/report');
});

test('a proposals table from before the effect gets its new columns', () => {
	const db = new DatabaseSync(':memory:');
	createCounter(db, { batchSeconds: 0 });
	db.exec("CREATE TABLE proposals (id INTEGER PRIMARY KEY, title TEXT NOT NULL, ask TEXT NOT NULL, company TEXT NOT NULL, kind TEXT NOT NULL, date TEXT, called_by TEXT NOT NULL, url TEXT NOT NULL, day TEXT NOT NULL)");
	const proposals = createProposals(db);
	assert.equal(proposals.propose({ ...GOOD, effectEach: 56, effectUnit: 'dollars', effectPer: 'year', effectUrl: 'https://example.org/report' }, { today: TODAY }), 'waiting');
});

// A company that is not on the list (Youssef, Dec 2, 2026)
test('a new company waits with the proposal and joins the list only when it is accepted', () => {
	const { db, counter, proposals } = fresh();
	const before = counter.listCompanies().length;
	assert.equal(proposals.propose({ ...GOOD, title: 'Leave Spotify', company: 'other', companyNew: '  Spotify ' }, { today: TODAY }), 'waiting');
	assert.equal(proposals.waiting()[0].company_new, 'Spotify');
	assert.equal(counter.listCompanies().length, before);
	const { slug } = proposals.accept(proposals.waiting()[0].id);
	assert.equal(counter.getAction(slug).company, 'spotify');
	assert.deepEqual(counter.listCompanies().at(-1), { id: 'spotify', name: 'Spotify' });
	// the next proposal can pick it from the list, or type it again: no second Spotify
	assert.equal(proposals.propose({ ...GOOD, title: 'A day off Spotify', company: 'spotify' }, { today: TODAY }), 'waiting');
	assert.equal(proposals.propose({ ...GOOD, title: 'Cancel Spotify', company: 'other', companyNew: 'SPOTIFY' }, { today: TODAY }), 'waiting');
	for (const p of proposals.waiting()) proposals.accept(p.id);
	assert.equal(db.prepare('SELECT COUNT(*) AS n FROM companies').get().n, 1);
});

test('a new company needs a name, a refused one leaves nothing, and a known name is that company', () => {
	const { db, proposals } = fresh();
	assert.equal(proposals.propose({ ...GOOD, company: 'other' }, { today: TODAY }), 'bad:company');
	assert.equal(proposals.propose({ ...GOOD, company: 'other', companyNew: 'P' }, { today: TODAY }), 'bad:company');
	assert.equal(proposals.propose({ ...GOOD, company: 'other', companyNew: 'x'.repeat(41) }, { today: TODAY }), 'bad:company');
	assert.equal(cleanProposal({ ...GOOD, company: 'other', companyNew: 'amazon' }, TODAY).value.company, 'amazon');
	proposals.propose({ ...GOOD, company: 'other', companyNew: 'Palantir' }, { today: TODAY });
	proposals.refuse(proposals.waiting()[0].id);
	assert.equal(db.prepare('SELECT COUNT(*) AS n FROM companies').get().n, 0);
	// a name without Latin letters still gets an id
	proposals.propose({ ...GOOD, company: 'other', companyNew: 'شركة' }, { today: TODAY });
	const { slug } = proposals.accept(proposals.waiting()[0].id);
	assert.equal(db.prepare('SELECT company FROM actions WHERE slug = ?').get(slug).company, 'company');
});

// Campaigns proposed by other people (Youssef, Nov 28, 2026: "make people able to add their campaigns ..
// which has to be accepted by me"). A proposal is a few lines of text about a campaign and nothing about
// the person who sent it: no ticket, no email, no IP address. Nothing is shown until it is accepted with
// scripts/review.js on the server; a refused proposal is deleted.

import { UNITS, PERS } from '../milestones.js';
import { COMPANIES, dayOf } from './counter.js';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS proposals (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  ask TEXT NOT NULL,
  company TEXT NOT NULL,          -- a known company's id, or 'other' with the name in company_new
  company_new TEXT,               -- a company that is not on the list yet; it is added only when the campaign is accepted
  kind TEXT NOT NULL,             -- 'day' (a strike, a shutdown, a day to leave together) or 'step' (any day)
  date TEXT,                      -- YYYY-MM-DD for a day
  called_by TEXT NOT NULL,        -- the group or the name the call goes out under
  url TEXT NOT NULL,              -- where the call can be read, so it can be checked
  effect TEXT,                    -- not used since the evening of Dec 1, 2026: the figure is a number now, see effect_each
  effect_each REAL,               -- optional: roughly what the company earns from one person, in a year (a step) or in one day (a day)
  effect_unit TEXT,               -- 'dollars' or 'euros'
  effect_per TEXT,                -- 'day' or 'year': a day off counts for a day, leaving counts for a year
  effect_url TEXT,                -- the source of that figure; needed when a figure is given
  day TEXT NOT NULL               -- the day it was sent; not the hour
);
`;

/** How many proposals may wait at once. A flood fills this and stops; it cannot fill the disk. */
export const MAX_WAITING = 200;
export const LIMITS = { title: [4, 60], ask: [10, 200], calledBy: [2, 60], url: [12, 200], company: [2, 40] };
/** The choice in the form for a company that is not on the list (Youssef, Dec 2, 2026: "they can enter a new company and then I can add it or not"). */
export const OTHER = 'other';
/** One person's part, in dollars or euros: more than nothing, and not a fantasy. */
export const EFFECT_MAX = 100000;

/** One line of plain text: no control characters, single spaces. */
function line(s) {
	return typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim() : '';
}

function addDays(day, n) {
	const d = new Date(day + 'T00:00:00Z');
	d.setUTCDate(d.getUTCDate() + n);
	return dayOf(d);
}

/** A real calendar day, written YYYY-MM-DD. */
function realDay(s) {
	if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
	const d = new Date(s + 'T00:00:00Z');
	return !Number.isNaN(d.getTime()) && dayOf(d) === s;
}

/** An address for a web page, https only, with a real host. */
function cleanUrl(s) {
	const text = line(s);
	let u;
	try {
		u = new URL(text);
	} catch {
		return '';
	}
	if (u.protocol !== 'https:' || !u.hostname.includes('.') || u.username || u.password) return '';
	return u.href;
}

/**
 * Checks a proposal and tidies it. Returns { ok: true, value } or { ok: false, field }.
 * @param {any} input
 * @param {string} today YYYY-MM-DD
 * @param {{ id: string, name: string }[]} companies the companies known now
 */
export function cleanProposal(input, today = dayOf(), companies = COMPANIES) {
	const title = line(input?.title);
	const ask = line(input?.ask);
	const calledBy = line(input?.calledBy);
	const url = cleanUrl(input?.url);
	let company = companies.some((c) => c.id === input?.company) ? input.company : '';
	let companyNew = null;
	if (input?.company === OTHER) {
		const name = line(input?.companyNew);
		// Someone who types a name that is already on the list means that company.
		const known = companies.find((c) => c.name.toLowerCase() === name.toLowerCase());
		if (known) company = known.id;
		else if (name.length >= LIMITS.company[0] && name.length <= LIMITS.company[1]) {
			company = OTHER;
			companyNew = name;
		}
	}
	const kind = input?.kind === 'step' ? 'step' : input?.kind === 'day' ? 'day' : '';
	const between = (s, [min, max]) => s.length >= min && s.length <= max;
	if (!between(title, LIMITS.title)) return { ok: false, field: 'title' };
	if (!between(ask, LIMITS.ask)) return { ok: false, field: 'ask' };
	if (!between(calledBy, LIMITS.calledBy)) return { ok: false, field: 'calledBy' };
	if (!url || !between(url, LIMITS.url)) return { ok: false, field: 'url' };
	if (!company) return { ok: false, field: 'company' };
	if (!kind) return { ok: false, field: 'kind' };
	// The effect is optional. When it is given, it needs a source: no figure without a link (Youssef, Dec 1, 2026).
	// It is a number for one person, so the page can say what the next milestone is worth, and a million.
	const given = input?.effectEach !== undefined && input?.effectEach !== null && input?.effectEach !== '';
	let effectEach = null;
	let effectUnit = null;
	let effectPer = null;
	let effectUrl = null;
	if (given) {
		effectEach = Number(input.effectEach);
		if (!Number.isFinite(effectEach) || effectEach <= 0 || effectEach > EFFECT_MAX) return { ok: false, field: 'effect' };
		if (!UNITS.includes(input?.effectUnit)) return { ok: false, field: 'effect' };
		effectUnit = input.effectUnit;
		if (!PERS.includes(input?.effectPer)) return { ok: false, field: 'effect' };
		effectPer = input.effectPer;
		effectUrl = cleanUrl(input?.effectUrl);
		if (!effectUrl || !between(effectUrl, LIMITS.url)) return { ok: false, field: 'effectUrl' };
	}
	let date = null;
	if (kind === 'day') {
		// Not a day that is over, and not further away than two years.
		if (!realDay(input?.date) || input.date < today || input.date > addDays(today, 731)) return { ok: false, field: 'date' };
		date = input.date;
	}
	return { ok: true, value: { title, ask, calledBy, url, company, companyNew, kind, date, effectEach, effectUnit, effectPer, effectUrl } };
}

/** "Leave X together", 2027 -> "leave-x-together-2027". Letters and digits only, so it is safe in an address. */
export function slugFor(title, date) {
	const base = title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
	const year = date ? date.slice(0, 4) : '';
	return [base || 'action', year].filter(Boolean).join('-');
}

/** @param {import('node:sqlite').DatabaseSync} db the counter's file; createCounter must have run on it first */
export function createProposals(db) {
	db.exec(SCHEMA);
	// A file from before Dec 1, 2026 has no effect columns.
	const have = db.prepare('PRAGMA table_info(proposals)').all().map((c) => c.name);
	if (!have.includes('effect')) db.exec('ALTER TABLE proposals ADD COLUMN effect TEXT');
	if (!have.includes('effect_url')) db.exec('ALTER TABLE proposals ADD COLUMN effect_url TEXT');
	if (!have.includes('effect_each')) db.exec('ALTER TABLE proposals ADD COLUMN effect_each REAL');
	if (!have.includes('effect_unit')) db.exec('ALTER TABLE proposals ADD COLUMN effect_unit TEXT');
	if (!have.includes('effect_per')) db.exec('ALTER TABLE proposals ADD COLUMN effect_per TEXT');
	if (!have.includes('company_new')) db.exec('ALTER TABLE proposals ADD COLUMN company_new TEXT');
	const q = {
		count: db.prepare('SELECT COUNT(*) AS n FROM proposals'),
		same: db.prepare('SELECT 1 FROM proposals WHERE lower(title) = lower(?) AND COALESCE(date, \'\') = ?'),
		insert: db.prepare('INSERT INTO proposals (title, ask, company, kind, date, called_by, url, day, effect_each, effect_unit, effect_per, effect_url, company_new) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'),
		companies: db.prepare('SELECT id, name FROM companies'),
		addCompany: db.prepare('INSERT INTO companies (id, name) VALUES (?, ?)'),
		all: db.prepare('SELECT * FROM proposals ORDER BY id'),
		one: db.prepare('SELECT * FROM proposals WHERE id = ?'),
		del: db.prepare('DELETE FROM proposals WHERE id = ?'),
		slug: db.prepare('SELECT 1 FROM actions WHERE slug = ?'),
		maxSort: db.prepare('SELECT COALESCE(MAX(sort), 0) AS n FROM actions'),
		addAction: db.prepare(`INSERT INTO actions (slug, title, ask, company, kind, called_by, called_by_url, date, next, sort, repeat, until, days, effect_each, effect_unit, effect_per, effect_url)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, NULL, NULL, 1, ?, ?, ?, ?)`)
	};

	function allCompanies() {
		return [...COMPANIES, ...q.companies.all()];
	}

	/** The id for a company that comes in with an accepted campaign: the one it has, or a new one made from its name. */
	function companyFor(name) {
		const all = allCompanies();
		const known = all.find((c) => c.name.toLowerCase() === name.toLowerCase());
		if (known) return known.id;
		const base = slugFor(name, null);
		let id = base === 'action' ? 'company' : base;
		for (let n = 2; id === OTHER || all.some((c) => c.id === id); n++) id = `${base === 'action' ? 'company' : base}-${n}`;
		q.addCompany.run(id, name);
		return id;
	}

	/**
	 * Put a proposal on the waiting list.
	 * Returns 'waiting' (kept), 'already' (the same title and day is waiting), 'full' or 'bad:<field>'.
	 */
	function propose(input, { today = dayOf() } = {}) {
		const c = cleanProposal(input, today, allCompanies());
		if (!c.ok) return `bad:${c.field}`;
		const v = c.value;
		if (q.same.get(v.title, v.date ?? '')) return 'already';
		if (Number(q.count.get().n) >= MAX_WAITING) return 'full';
		q.insert.run(v.title, v.ask, v.company, v.kind, v.date, v.calledBy, v.url, today, v.effectEach, v.effectUnit, v.effectPer, v.effectUrl, v.companyNew);
		return 'waiting';
	}

	function waiting() {
		return q.all.all();
	}

	/**
	 * Accept one: it becomes an action and leaves the waiting list.
	 * @param {number} id
	 * @param {{ slug?: string }} [opts] the address under /a/, if the made one is not wanted
	 * @returns {{ slug: string } | null} null when there is no such proposal
	 */
	function accept(id, opts = {}) {
		const p = q.one.get(id);
		if (!p) return null;
		let slug = opts.slug ?? slugFor(p.title, p.date);
		if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60) throw new Error('A slug is lower-case letters, digits and single dashes, 60 characters at most.');
		if (opts.slug && q.slug.get(slug)) throw new Error(`There is already an action at /a/${slug}.`);
		for (let n = 2; q.slug.get(slug); n++) slug = `${slugFor(p.title, p.date)}-${n}`;
		db.exec('BEGIN');
		try {
			// A new company goes on the list only now, with the yes.
			const company = p.company === OTHER ? companyFor(p.company_new) : p.company;
			q.addAction.run(slug, p.title, p.ask, company, p.kind, p.called_by, p.url, p.date, Number(q.maxSort.get().n) + 10, p.effect_each ?? null, p.effect_unit ?? null, p.effect_per ?? null, p.effect_url ?? null);
			q.del.run(id);
			db.exec('COMMIT');
		} catch (e) {
			db.exec('ROLLBACK');
			throw e;
		}
		return { slug };
	}

	/** Refuse one: it is deleted. @returns {boolean} */
	function refuse(id) {
		return Number(q.del.run(id).changes) > 0;
	}

	return { propose, waiting, accept, refuse };
}

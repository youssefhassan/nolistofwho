import { counter, now } from '#lib/server/db.js';
import { stateOf, currentRound } from '#lib/server/counter.js';
import { milestone } from '#lib/milestones.js';

export function load() {
	const at = now();
	const { all } = counter.numbers();
	const actions = counter.listActions().map((a) => {
		const r = currentRound(a, at);
		const c = counter.countOf(a.slug, r?.key ?? '');
		return {
			slug: a.slug, title: a.title, company: a.company, kind: a.kind, repeat: a.repeat,
			date: r?.start ?? a.date, calledBy: a.called_by, state: stateOf(a, at),
			in: c.in, did: c.did,
			// every round added up, and the next mark on the ladder
			all: all[a.slug] ?? 0, nextMark: milestone(all[a.slug] ?? 0).next
		};
	});
	// A clean list (Youssef, Nov 28): what is over moves to its own section at the end. In each group the
	// dated actions come first, soonest first, then the steps in their own order.
	const open = actions.filter((a) => a.state !== 'past');
	const step = (a) => (a.kind === 'step' ? 1 : 0);
	const order = (a, b) => step(a) - step(b) || (step(a) ? 0 : a.date.localeCompare(b.date));
	return {
		groups: counter.listCompanies().map((c) => ({ ...c, actions: open.filter((a) => a.company === c.id).sort(order) })),
		past: actions.filter((a) => a.state === 'past').sort((a, b) => b.date.localeCompare(a.date))
	};
}

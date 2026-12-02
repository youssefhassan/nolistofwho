import { LIMITS, OTHER } from '#lib/server/proposals.js';
import { counter, today } from '#lib/server/db.js';

export function load() {
	return { companies: counter.listCompanies(), other: OTHER, limits: LIMITS, today: today() };
}

import { COMPANIES } from '#lib/server/counter.js';
import { LIMITS } from '#lib/server/proposals.js';
import { today } from '#lib/server/db.js';

export function load() {
	return { companies: COMPANIES, limits: LIMITS, today: today() };
}

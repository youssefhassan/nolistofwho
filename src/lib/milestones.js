// Milestones (Youssef, Dec 1, 2026): a small number reads as progress when the next mark is close.
// "6 of 10. 4 to go." The ladder is short at the start on purpose. Runs in the browser and on the server.

export const LADDER = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];

/**
 * Where a total stands on the ladder.
 * @param {number} total
 * @returns {{ reached: number | null, next: number | null, toGo: number, part: number }}
 *   reached: the highest mark at or under the total; next: the first mark above it; part: 0 to 1 of the way to next.
 */
export function milestone(total) {
	const t = Math.max(0, Math.floor(Number(total) || 0));
	const next = LADDER.find((m) => m > t) ?? null;
	let reached = null;
	for (const m of LADDER) if (m <= t) reached = m;
	return { reached, next, toGo: next ? next - t : 0, part: next ? t / next : 1 };
}

/** The units a rough figure can be given in. */
export const UNITS = ['dollars', 'euros'];
/** One person's part is counted for one day (a strike, a day off) or for a year (leaving, cancelling). */
export const PERS = ['day', 'year'];

/**
 * A rough amount, said roughly: two figures at most, so nobody reads it as exact.
 * 560 -> "560", 56000 -> "56,000", 56000000 -> "56 million", 1.5 -> "1.50".
 * @param {number} v
 */
export function roughly(v) {
	if (!(v > 0)) return '0';
	const two = Number(v.toPrecision(2));
	if (two >= 1e9) return `${+(two / 1e9).toPrecision(2)} billion`;
	if (two >= 1e6) return `${+(two / 1e6).toPrecision(2)} million`;
	if (two >= 100) return two.toLocaleString('en-US', { maximumFractionDigits: 0 });
	return two.toLocaleString('en-US', { minimumFractionDigits: two % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

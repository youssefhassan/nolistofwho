// A campaign sent in by someone else. It waits until Youssef accepts it (scripts/review.js); nothing is shown before.
// Nothing about the sender is kept or logged: the IP address is used only by the in-memory rate limit (see guard.js).
import { json } from '@sveltejs/kit';
import { guard, pause, proposals, proposalWaiting, today } from '#lib/server/db.js';

export async function POST({ request, getClientAddress }) {
	if (pause.paused()) return json({ status: 'paused' }, { status: 503 });
	if (!guard.allow(getClientAddress())) return json({ status: 'slow_down' }, { status: 429 });
	let body;
	try {
		body = await request.json();
	} catch {
		return json({ status: 'bad_request' }, { status: 400 });
	}
	if (!guard.checkPuzzle(body?.puzzle)) return json({ status: 'bad_puzzle' }, { status: 400 });
	const status = proposals.propose(body, { today: today() });
	if (status.startsWith('bad:')) return json({ status: 'bad_field', field: status.slice(4) }, { status: 400 });
	if (status === 'full') return json({ status }, { status: 503 });
	// The note says that something is waiting, and none of its text (see notify.js).
	if (status === 'waiting') proposalWaiting(proposals.waiting().length);
	return json({ status });
}

// A note to the organiser the moment a campaign is proposed (Youssef, Nov 29, 2026: "I want the proposal to
// come immediately... just to notify me and then we can check it together").
// The note says only that something is waiting, and how many. It carries no text of the proposal: the mailbox
// it goes to may sit at a big mail company, and the proposal is read on the server with scripts/review.js.
// The address lives only on the server, in ~/counter/notify-to. No file there, no mail.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

function addressFrom(file) {
	try {
		const first = readFileSync(file, 'utf8').split('\n')[0].trim();
		return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(first) ? first : '';
	} catch {
		return '';
	}
}

function sendmail(text) {
	try {
		const p = spawn('sendmail', ['-t'], { stdio: ['pipe', 'ignore', 'ignore'] });
		p.on('error', () => {}); // no sendmail on this machine: say nothing, the daily note still comes
		p.stdin.on('error', () => {});
		p.stdin.end(text);
	} catch {
		// never let a failed note break the form
	}
}

/**
 * @param {{ file?: string, everyMs?: number, send?: (text: string) => void, now?: () => number }} [opts]
 * everyMs: at most one note in this time, so a flood of proposals cannot become a flood of mail.
 */
export function createNotifier({
	file = process.env.COUNTER_NOTIFY_FILE ?? `${process.env.HOME ?? ''}/counter/notify-to`,
	everyMs = 10 * 60 * 1000,
	send = sendmail,
	now = Date.now
} = {}) {
	let last = -Infinity;
	/** @param {number} waiting how many proposals wait now. Returns true when a note was sent. */
	return function proposalWaiting(waiting) {
		const to = addressFrom(file);
		if (!to || now() - last < everyMs) return false;
		last = now();
		send(`To: ${to}\nSubject: Counter: a campaign proposal is waiting\n\nWaiting now: ${Number(waiting) || 1}.\n\nNothing is shown on the site until you accept it. Read it on the server:\n  node scripts/review.js\n\nhttps://nolistofwho.org\n`);
		return true;
	};
}

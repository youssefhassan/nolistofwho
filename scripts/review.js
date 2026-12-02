// Campaigns sent in through /propose wait here until Youssef says yes. Run on the server, next to the database.
// There is no admin page on the web, so there is no admin login to attack.
//
//   node scripts/review.js                          lists what is waiting
//   node scripts/review.js accept <id> [slug]       makes it an action at /a/<slug> and takes it off the list
//   node scripts/review.js refuse <id>              deletes it
//
// To change the wording before accepting: refuse it and add the action to SEED in src/lib/server/counter.js.
import { DatabaseSync } from 'node:sqlite';
import { createCounter } from '../src/lib/server/counter.js';
import { createProposals } from '../src/lib/server/proposals.js';
import { stageFrom, checkStage } from '../src/lib/server/stage.js';

const [cmd, idText, slug] = process.argv.slice(2);
const stage = stageFrom();
const db = new DatabaseSync(process.env.COUNTER_DB ?? (stage === 'live' ? './data/counter.db' : './data/staging.db'));
checkStage(db, stage);
createCounter(db, { clock: false });
const proposals = createProposals(db);
const id = Number(idText);

if (!cmd) {
	const rows = proposals.waiting();
	if (!rows.length) console.log('Nothing is waiting.');
	for (const p of rows) {
		console.log(`#${p.id}  ${p.title}`);
		console.log(`    ${p.kind === 'day' ? p.date : 'a step, any day'} · aimed at ${p.company === 'other' ? `a NEW company: ${p.company_new} (added if you accept)` : p.company} · sent ${p.day}`);
		console.log(`    Ask: ${p.ask}`);
		console.log(`    Called by: ${p.called_by}`);
		if (p.effect_each) console.log(`    One person's part, as they say: about ${p.effect_each} ${p.effect_unit} ${p.effect_per === 'year' ? 'a year' : 'on one day'}\n    Their source for it: ${p.effect_url}`);
		console.log(`    Read it at: ${p.url}\n`);
	}
} else if (cmd === 'accept' && Number.isInteger(id)) {
	const done = proposals.accept(id, slug ? { slug } : {});
	console.log(done ? `Accepted. It is at /a/${done.slug}; the front page shows it at once.` : `No proposal #${id}.`);
} else if (cmd === 'refuse' && Number.isInteger(id)) {
	console.log(proposals.refuse(id) ? 'Refused and deleted.' : `No proposal #${id}.`);
} else {
	console.log('Usage: node scripts/review.js [accept <id> [slug] | refuse <id>]');
	process.exit(1);
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createNotifier } from '../src/lib/server/notify.js';

function setup(address) {
	const dir = mkdtempSync(join(tmpdir(), 'notify-'));
	const file = join(dir, 'notify-to');
	if (address !== null) writeFileSync(file, address + '\n');
	const sent = [];
	let t = 0;
	const notify = createNotifier({ file, everyMs: 600_000, send: (m) => sent.push(m), now: () => t });
	return { notify, sent, tick: (ms) => (t += ms) };
}

test('a proposal sends one note, with the number waiting and no text of the proposal', () => {
	const { notify, sent } = setup('organiser@example.org');
	assert.equal(notify(3), true);
	assert.equal(sent.length, 1);
	assert.match(sent[0], /^To: organiser@example\.org\nSubject: Counter: a campaign proposal is waiting\n\n/);
	assert.match(sent[0], /Waiting now: 3\./);
});

test('a flood of proposals is one note in ten minutes', () => {
	const { notify, sent, tick } = setup('organiser@example.org');
	notify(1);
	for (let i = 2; i < 50; i++) assert.equal(notify(i), false);
	assert.equal(sent.length, 1);
	tick(600_001);
	assert.equal(notify(50), true);
	assert.equal(sent.length, 2);
});

test('no address file, or a broken one, means no mail', () => {
	assert.equal(setup(null).notify(1), false);
	const bad = setup('not an address\nBcc: someone@example.org');
	assert.equal(bad.notify(1), false);
	assert.equal(bad.sent.length, 0);
});

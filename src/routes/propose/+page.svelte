<script>
	import { UNITS } from '#lib/milestones.js';
	import { niceDate } from '#lib/format.js';
	let { data } = $props();
	const L = data.limits;

	let title = $state('');
	let ask = $state('');
	let calledBy = $state('');
	let url = $state('');
	let company = $state('bigtech');
	let companyNew = $state('');
	let kind = $state('day');
	let date = $state('');
	let effect = $state('');
	let effectUnit = $state('dollars');
	let effectPer = $state('year');
	let effectUrl = $state('');
	let busy = $state(false);
	let step = $state('');
	let result = $state(null); // 'waiting' | 'already' | 'full' | 'slow_down' | 'paused' | 'error' | { field }

	const FIELD = {
		title: `The name needs ${L.title[0]} to ${L.title[1]} characters.`,
		ask: `The ask needs ${L.ask[0]} to ${L.ask[1]} characters.`,
		calledBy: `Say who is calling it, in ${L.calledBy[0]} to ${L.calledBy[1]} characters.`,
		url: 'The link has to start with https:// and lead to a page where the call can be read.',
		company: `Pick who it is aimed at. A company that is not on the list needs a name of ${L.company[0]} to ${L.company[1]} characters.`,
		kind: 'Pick a day or a step.',
		date: 'Pick a day from today on, at most two years away.',
		effect: 'The figure has to be a number above zero, for one person. Or leave it empty.',
		effectUrl: 'A figure needs its source: a link that starts with https://. Or leave the guess empty.'
	};

	async function send(e) {
		e.preventDefault();
		busy = true;
		result = null;
		try {
			const { solvePuzzle } = await import('#lib/ticket.js');
			const body = { title, ask, calledBy, url, company, companyNew: company === data.other ? companyNew : undefined, kind, date: kind === 'day' ? date : undefined, effectEach: String(effect).trim() ? Number(effect) : undefined, effectUnit, effectPer, effectUrl: String(effect).trim() ? effectUrl : undefined };
			let res, out;
			// A puzzle made before a server restart is refused once; then a fresh one is fetched and solved.
			for (let attempt = 0; attempt < 2; attempt++) {
				step = 'Proving you are not a bot, with a little work on your device…';
				const puzzle = await (await fetch('/puzzle')).json();
				body.puzzle = { ...puzzle, answer: await solvePuzzle(puzzle) };
				step = 'Sending…';
				res = await fetch('/propose', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
				out = await res.json();
				if (out.status !== 'bad_puzzle') break;
			}
			result = out.status === 'bad_field' ? { field: out.field } : ['waiting', 'already', 'full', 'slow_down', 'paused'].includes(out.status) ? out.status : 'error';
		} catch {
			result = 'error';
		}
		busy = false;
	}
</script>

<svelte:head><title>Propose a campaign · The Counter</title></svelte:head>

<section class="head">
	<div class="label">For organisers</div>
	<h1>Propose a campaign</h1>
	<p class="ask">A strike, a shutdown day, a day to leave a platform together, or a step people can take any day. If it is against big tech, it can be counted here.</p>
</section>

<div class="cols">
	<div class="col">
		{#if result === 'waiting' || result === 'already'}
			<section class="receipt" role="status">
				<h2>{result === 'waiting' ? 'Sent.' : 'Already waiting.'}</h2>
				<p>{result === 'waiting' ? 'Your campaign is waiting.' : 'A campaign with this name and day is already waiting.'} I read every one myself and check the link. When it is accepted, it shows up on the <a href="/">front page</a> and in the calendar.</p>
				<p class="muted small">I kept no way to reach you, so there is no answer by mail. Look at the front page in a few days, or write to contact@nolistofwho.org if you want a reply.</p>
			</section>
		{:else}
			<form class="join" onsubmit={send}>
				<label for="p-title">Name of the action</label>
				<input id="p-title" bind:value={title} required minlength={L.title[0]} maxlength={L.title[1]} placeholder="A short name for the action" />

				<label for="p-ask">What do people do?</label>
				<textarea id="p-ask" bind:value={ask} required minlength={L.ask[0]} maxlength={L.ask[1]} rows="3" placeholder="One or two short sentences."></textarea>
				<p class="muted small">{ask.length} of {L.ask[1]} characters.</p>

				<label for="p-kind">When</label>
				<select id="p-kind" bind:value={kind}>
					<option value="day">On one day: a strike, a shutdown, a day to leave together</option>
					<option value="step">Any day: a step, like deleting an account</option>
				</select>
				{#if kind === 'day'}
					<label for="p-date">The day</label>
					<input id="p-date" type="date" bind:value={date} required min={data.today} />
					<p class="muted small">It counts as your own day, wherever you live.</p>
				{/if}

				<label for="p-company">Aimed at</label>
				<select id="p-company" bind:value={company}>
					{#each data.companies as c}<option value={c.id}>{c.name}</option>{/each}
					<option value={data.other}>Another company (not on the list)</option>
				</select>
				{#if company === data.other}
					<label for="p-company-new">Which company?</label>
					<input id="p-company-new" bind:value={companyNew} required minlength={L.company[0]} maxlength={L.company[1]} placeholder="The company's name" />
					<p class="muted small">It is added to the counter only if I accept the campaign.</p>
				{/if}

				<label for="p-by">Who is calling it?</label>
				<input id="p-by" bind:value={calledBy} required minlength={L.calledBy[0]} maxlength={L.calledBy[1]} placeholder="The group's name, or yours" />
				<p class="muted small">This is shown on the page as "Called by …". Leave your own name out if you don't want it public.</p>

				<label for="p-url">Where can the call be read?</label>
				<input id="p-url" type="url" bind:value={url} required maxlength={L.url[1]} placeholder="https://" />
				<p class="muted small">A page or a post of yours about it. I use it to check that the campaign is real, and the action links to it.</p>

				<label for="p-effect">Roughly how much does the company earn from one person? (optional)</label>
				<div class="row2">
					<input id="p-effect" type="number" min="0" step="any" inputmode="decimal" bind:value={effect} placeholder="0" />
					<select aria-label="In" bind:value={effectUnit}>{#each UNITS as u}<option value={u}>{u}</option>{/each}</select>
					<select aria-label="For" bind:value={effectPer}><option value="year">in a year (leaving, cancelling)</option><option value="day">on one day (a strike, a day off)</option></select>
				</div>
				<p class="muted small">A rough guess is enough. The page multiplies it: what the next milestone would mean, and what a million would mean. It is shown with the word "roughly". No figure without a source.</p>
				{#if String(effect ?? '').trim()}
					<label for="p-effect-url">Where does that figure come from?</label>
					<input id="p-effect-url" type="url" bind:value={effectUrl} maxlength={L.url[1]} placeholder="https://" />
				{/if}

				{#if result?.field}<p class="removed" role="alert">{FIELD[result.field]}</p>{/if}
				{#if result === 'full'}<p class="removed" role="alert">Too many campaigns are waiting right now. Try again in a few days, or write to contact@nolistofwho.org.</p>{/if}
				{#if result === 'slow_down'}<p class="removed" role="alert">Too many tries from your network in the last minutes. Wait ten minutes and send it again.</p>{/if}
				{#if result === 'paused'}<p class="removed" role="alert">The counter is paused for a short while. Your text is still here; send it again in a few minutes.</p>{/if}
				{#if result === 'error'}<p class="removed" role="alert">That did not go through. Your text is still here; try once more.</p>{/if}

				<button class="go" type="submit" disabled={busy}>{busy ? 'Working…' : 'Send it in'}</button>
				{#if busy}<p class="muted small" role="status">{step} A few seconds. This small effort is what keeps bots out.</p>{/if}
			</form>
		{/if}
	</div>

	<div class="col">
		<section class="hero">
			<div class="label">How it will look</div>
			<span class="when dated">{kind === 'step' ? 'A step · any day' : date ? niceDate(date) : 'The day'}</span>
			<span class="title">{title || 'Name of the action'}</span>
			<p>{ask || 'What people do.'}</p>
			<p class="muted small">Called by {calledBy || '…'}</p>
		</section>
		<section class="prose">
			<h2>What happens next</h2>
			<ul>
				<li><b>I read it.</b> Nothing appears until I, Youssef, have accepted it. I check the link, and I may shorten the wording.</li>
				<li><b>What fits:</b> direct actions against big tech and its owners, open to anyone, with a clear day or a clear step.</li>
				<li><b>What does not:</b> ads, anything aimed at people for their religion, origin or nationality, anything that asks people to break things or hurt someone.</li>
				<li><b>What I keep from you:</b> the text in this form and the day you sent it. No name, no email, no IP address. A campaign I refuse is deleted.</li>
			</ul>
		</section>
	</div>
</div>

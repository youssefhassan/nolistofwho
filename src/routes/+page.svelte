<script>
	import { niceDate, n, weekday } from '#lib/format.js';
	import Words from '#lib/Words.svelte';
	let { data } = $props();
</script>

<svelte:head><title>The Counter</title></svelte:head>

<div class="homehead">
<section class="intro">
	<h1>Many people.<br />One action.<br /><span class="g">No list of who.</span></h1>
	<p class="maker">There are many sporadic efforts to put pressure on social media and the tech oligarchs: shutdowns, strikes, the exodus. So I built a counter that takes no data from you. We can measure the force we have, and encourage more people to use it.</p>
	<p class="maker-by">Youssef Hassan, Berlin. <a href="https://substack.com/@youssefhassan13" rel="noreferrer">Why I'm doing this</a>.</p>
	<p class="small"><a href="/calendar">Get a reminder before each action, in your own calendar.</a> No email.</p>
</section>

<section id="words" class="keybox">
	<h2>Your six words</h2>
	<p>No email. No account. Your device makes six random words. They are your key, and we never see them. Make them once here, then every action below is one button.</p>
	<Words />
</section>
</div>

<nav class="chips" aria-label="Jump to a company">
	{#each data.groups as g}<a href="#{g.id}">{g.name}</a>{/each}
</nav>

<div class="groups">
{#each data.groups as g}
	<section id={g.id} class="group">
		<h2>{g.name}</h2>
		{#if g.actions.length === 0}
			<p class="muted">{g.id === 'google' ? 'No action yet. Its turn comes.' : 'No action open right now.'}</p>
		{/if}
		{#each g.actions as a}
			<a class="row" href="/a/{a.slug}">
				<span>
					<span class="when" class:dated={a.kind === 'day'}>
						{#if a.kind === 'step'}A step · any day{:else if a.repeat === 'weekly'}Every {weekday(a.date)}{' '}· {a.state === 'upcoming' ? 'next' : 'now'}: {niceDate(a.date)}{:else}{niceDate(a.date)}{/if}
					</span>
					<span class="title">{a.title}</span>
					{#if a.calledBy}<span class="muted small">Called by {a.calledBy}</span>{/if}
				</span>
				<span class="numbox">
					<span class="num">{n(a.kind === 'step' ? a.did : a.in)}</span>
					{#if a.nextMark}<span class="of">{a.repeat === 'weekly' ? `${n(a.all)} in all, ` : ''}of {n(a.nextMark)}</span>{/if}
				</span>
			</a>
		{/each}
	</section>
{/each}
</div>

<div class="below">
	<section class="group propose-box">
		<h2>Your campaign here</h2>
		<p>Are you calling a strike, a shutdown day or a day to leave a platform together? Send it in. I read every one, and it goes on this page when I have checked it.</p>
		<a class="go" href="/propose">Propose a campaign</a>
	</section>
	{#if data.past.length}
		<section id="past" class="group">
			<h2>Past actions</h2>
			{#each data.past as a}
				<a class="row" href="/a/{a.slug}">
					<span>
						<span class="when">{#if a.repeat === 'weekly'}Every {weekday(a.date)} · ended{:else}{niceDate(a.date)}{/if}</span>
						<span class="title">{a.title}</span>
						{#if a.calledBy}<span class="muted small">Called by {a.calledBy}</span>{/if}
					</span>
					{#if a.repeat !== 'weekly'}<span class="num">{n(a.in)}</span>{/if}
				</a>
			{/each}
		</section>
	{/if}
</div>

<script>
	// The one place where six words are made, typed in, shown and forgotten.
	// On the front page it sits at the top; on an action page it only appears when there are no words yet.
	import { onMount } from 'svelte';
	import { key, initKey, setKey, clearKey } from '#lib/words.svelte.js';
	import { loadMine } from '#lib/device.js';
	let { onforget = () => {} } = $props();

	let mode = $state(null); // null | 'new' | 'back'
	let fresh = $state([]);
	let wroteDown = $state(false);
	let remember = $state(false); // off unless ticked (SPEC): the words are a key
	// Typing words back in: six numbered boxes, one word each, like a serial number (Youssef, Dec 2, 2026).
	// Each box is checked on its own, so a wrong word or a wrong order shows before the button, not after.
	let boxes = $state(['', '', '', '', '', '']);
	let left = $state([false, false, false, false, false, false]); // a box is checked once you leave it
	let known = $state(/** @type {Set<string> | null} */ (null));
	let typedError = $state('');
	const clean = (w) => w.toLowerCase().replace(/[^a-z-]/g, '');
	const okAt = (i) => known !== null && known.has(clean(boxes[i]));
	const allOk = $derived(known !== null && boxes.every((w) => known.has(clean(w))));
	/** @type {HTMLInputElement[]} */
	let inputs = [];
	async function loadList() {
		if (known) return;
		const { WORDS } = await import('#lib/wordlist.js');
		known = new Set(WORDS);
	}
	// Space, comma, or a pasted line: spread the words over the boxes from this one on.
	function spread(i, text) {
		const parts = String(text).toLowerCase().split(/[\s,.;·/]+/).filter(Boolean);
		if (parts.length < 2) return false;
		const next = [...boxes];
		parts.slice(0, 6 - i).forEach((w, k) => (next[i + k] = w));
		boxes = next;
		left = left.map((v, k) => v || (k >= i && k < i + parts.length));
		inputs[Math.min(5, i + parts.length)]?.focus();
		return true;
	}
	function onInput(i, e) {
		typedError = '';
		const v = e.currentTarget.value;
		if (/[\s,.;·/]/.test(v)) {
			if (!spread(i, v)) { boxes[i] = clean(v); inputs[i + 1]?.focus(); }
			return;
		}
		boxes[i] = v;
	}
	function onPaste(i, e) {
		const text = e.clipboardData?.getData('text') ?? '';
		if (spread(i, text)) e.preventDefault();
	}
	function onKey(i, e) {
		if (e.key === 'Backspace' && boxes[i] === '' && i > 0) { e.preventDefault(); inputs[i - 1]?.focus(); }
		if (e.key === 'Enter') { e.preventDefault(); if (allOk) useTyped(); else inputs[Math.min(5, i + 1)]?.focus(); }
	}
	let copied = $state(false);
	let show = $state(false);
	let askForget = $state(false);

	onMount(initKey);

	async function make() {
		const [{ makeWords }, { WORDS }] = await Promise.all([import('#lib/ticket.js'), import('#lib/wordlist.js')]);
		fresh = makeWords(WORDS);
		wroteDown = false;
		copied = false;
		mode = 'new';
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(fresh.join(' '));
			copied = true;
		} catch {
			copied = false;
		}
	}

	async function useTyped() {
		const [{ readWords }, { WORDS }] = await Promise.all([import('#lib/ticket.js'), import('#lib/wordlist.js')]);
		const w = readWords(boxes.map(clean).join(' '), new Set(WORDS));
		if (!w) {
			typedError = 'Some boxes are not words from the list. Check the ones marked in red.';
			return;
		}
		typedError = '';
		done(w);
	}

	function done(w) {
		setKey(w, remember);
		fresh = [];
		boxes = ['', '', '', '', '', ''];
		left = [false, false, false, false, false, false];
		mode = null;
		show = false;
	}

	function other() {
		key.words = null;
		key.remembered = false;
		mode = 'back';
		loadList();
	}

	function forget() {
		clearKey();
		askForget = false;
		mode = null;
		onforget();
	}
</script>

{#if !key.ready}
	<noscript><p class="closed">Making the words needs JavaScript, because it happens on your device and not on our server.</p></noscript>
{:else if key.words && !mode}
	<p class="saved"><b>Your words are ready.</b> {key.remembered ? 'Remembered in this browser, on this device only.' : 'Held in this tab only. Close it and they are gone, so keep your paper.'} Every action is now one button.</p>
	<div class="row2">
		<button type="button" class="ghost small-btn" onclick={() => (show = !show)}>{show ? 'Hide my words' : 'Show my words'}</button>
		<button type="button" class="ghost small-btn" onclick={other}>Use other words</button>
	</div>
	{#if show}
		<ol class="words" aria-label="Your six words">{#each key.words as w}<li>{w}</li>{/each}</ol>
		<p class="muted small">Write them down to use them on another phone or computer.</p>
	{/if}
	{#if askForget}
		<p class="closed" role="alert"><b>This removes your six words and your record from this device.</b> If you did not write the words down, you count as someone new next time.</p>
		<div class="row2">
			<button type="button" class="ghost small-btn" onclick={forget}>Yes, forget me</button>
			<button type="button" class="ghost small-btn" onclick={() => (askForget = false)}>Keep them</button>
		</div>
	{:else}
		<button type="button" class="linkish" onclick={() => (askForget = true)}>Forget me on this device</button>
	{/if}
{:else if !mode}
	<div class="choice">
		<button type="button" class="go" onclick={make}>I'm new: make my words</button>
		<button type="button" class="ghost" onclick={() => ((mode = 'back'), loadList())}>I have my words</button>
	</div>
{:else if mode === 'new'}
	<ol class="words" aria-label="Your six words">{#each fresh as w}<li>{w}</li>{/each}</ol>
	{#if Object.keys(loadMine()).length}<p class="muted small"><b>What this device already counted stays counted.</b> New words are a new ticket: they count from your next action. Don't count again where you already did, or you count twice.</p>{/if}
	<p><b>Write them on paper, or take a photo.</b> They are the only way back: to join next week, or the next action. Nobody, not even us, can give them to you again. Lose them, and you simply count as someone new.</p>
	<p class="muted small">Paper is safest. A photo that your phone backs up to Google or Apple puts the words in their cloud. The words don't say who you are, but still.</p>
	<div class="row2">
		<button type="button" class="ghost small-btn" onclick={copy}>{copied ? 'Copied' : 'Copy the words'}</button>
		<button type="button" class="ghost small-btn" onclick={make}>Other words</button>
	</div>
	<div class="check">
		<input id="wrote" type="checkbox" bind:checked={wroteDown} />
		<label class="plain" for="wrote">I wrote them down, or I'm fine counting just once.</label>
	</div>
{:else}
	<fieldset class="serial">
		<legend>Your six words, in order</legend>
		<div class="boxes">
			{#each boxes as w, i}
				<div class="box" class:ok={okAt(i)} class:bad={left[i] && w.length > 0 && known !== null && !okAt(i)}>
					<label class="num" for={`w${i}`}>{i + 1}</label>
					<input id={`w${i}`} bind:this={inputs[i]} value={w} oninput={(e) => onInput(i, e)} onpaste={(e) => onPaste(i, e)} onkeydown={(e) => onKey(i, e)} onblur={() => ((boxes[i] = clean(boxes[i])), (left[i] = true))}
						autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint={i < 5 ? 'next' : 'done'} aria-invalid={left[i] && w.length > 0 && known !== null && !okAt(i)} />
					<span class="mark" aria-hidden="true">{okAt(i) ? '✓' : ''}</span>
				</div>
			{/each}
		</div>
		<p class="muted small">One word in each box. Paste all six into the first box, or press space to go to the next one. A wrong word, or the right words in another order, makes a different ticket.</p>
	</fieldset>
	{#if typedError}<p class="closed" role="alert">{typedError}</p>{/if}
	<button type="button" class="linkish" onclick={make}>I lost them: make new words</button>
{/if}

{#if mode}
	<div class="check">
		<input id="remember" type="checkbox" bind:checked={remember} />
		<label class="plain" for="remember">Remember my words on this device, so next time it's one button. They stay on this device and are never sent. Your words are proof you took part: anyone who opens this browser can see them. Keep them like a key.</label>
	</div>
	{#if mode === 'new'}
		<button type="button" class="go" onclick={() => done(fresh)} disabled={!(wroteDown || remember)}>Use these words</button>
	{:else}
		<button type="button" class="go" onclick={useTyped} disabled={!allOk}>Use these words</button>
	{/if}
{/if}

<style>
	.serial { border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
	.serial legend { padding: 0; margin-bottom: 8px; }
	.boxes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
	@media (min-width: 700px) { .boxes { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
	.box { display: grid; grid-template-columns: 2em minmax(0, 1fr) 1.4em; align-items: center; gap: 6px; }
	.num { margin: 0; text-align: right; font-variant-numeric: tabular-nums; opacity: .7; }
	.box input { min-width: 0; }
	.box.ok input { border-color: var(--g); }
	.box.bad input { border-color: var(--warn); outline: 1px solid var(--warn); }
	.mark { color: var(--g); font-weight: 700; }
</style>

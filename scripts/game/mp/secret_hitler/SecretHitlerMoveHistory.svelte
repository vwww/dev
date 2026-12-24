<script lang="ts">
import { ordered } from '@/util'
import { SecretRole, type SecretHitlerMoveInfo } from './SecretHitlerGame.svelte'
import SecretHitlerRole from './SecretHitlerRole.svelte'

interface Props {
  moves: ArrayLike<SecretHitlerMoveInfo>
}

const { moves }: Props = $props()

let reverse = $state(true)
let compact = $state(true)

const actorColor: Record<string, string | undefined> = { enact: 'secondary', leave: 'danger' }
const targetColor = {
  nominate: 'secondary',
  investigate: 'info',
  special: 'primary',
  execute: 'danger',
}
</script>

{#snippet cards(cards: readonly boolean[])}
  <span class="d-inline-flex gap-1">
    {#each cards as c}
      <SecretHitlerRole role={c ? SecretRole.Fascist : SecretRole.Liberal} compact />
    {/each}
  </span>
{/snippet}

<b>Move History</b>
<label class="form-check d-inline-block">
  <input type="checkbox" class="form-check-input" bind:checked={reverse}>
  <span class="form-check-label">new first</span>
</label>
<label class="form-check d-inline-block">
  <input type="checkbox" class="form-check-input" bind:checked={compact}>
  <span class="form-check-label">compact</span>
</label>
<div class="overflow-auto" style="max-height: 20rem">
  {#each ordered(moves, reverse) as m (m)}
    <div class={{ 'd-inline-block': compact && m.type !== 'nominate' }}>
      {#if m.type === 'elect'}
        {#if m.passed}
          <span class="badge text-bg-outline-success">Ja</span>
        {:else}
          <span class="badge text-bg-outline-danger">Nein</span>
        {/if}
        {m.max}-{m.min}
        {#snippet voters(vote: boolean)}
          <span class="d-inline-flex flex-wrap gap-1">
            {#each m.voters.filter((v) => v.vote === vote) as v}
              {const outline = $derived(v.playerIsMe ? '' : '-outline')}
              <span class="badge text-bg{outline}-{v.decider ? 'primary' : 'secondary'}">{v.playerName}</span>
            {:else}
              &empty;
            {/each}
          </span>
        {/snippet}
        {#if m.min}
          {@render voters(m.passed)} vs. {@render voters(!m.passed)}.
        {:else}
          unanimous.
        {/if}
      {:else if m.type === 'policy'}
        <SecretHitlerRole role={m.policy ? SecretRole.Fascist : SecretRole.Liberal} /> was enacted{m.chaos ? ' by chaos' : ''}.
      {:else if m.type === 'role'}
        You are <SecretHitlerRole role={m.role} />.
      {:else if m.type === 'president'}
        You drew {@render cards(m.cards)}.
      {:else if m.type === 'chancellor'}
        You {m.give ? 'gave' : 'received'} {@render cards(m.cards)}.
      {:else if m.type === 'peekResult'}
        The cards are {@render cards(m.cards)}.
      {:else if m.type === 'win'}
        {#if m.winner}
          <SecretHitlerRole role={m.winner} /> team wins by
          e{#if m.policy}
            nacting {m.winner - SecretRole.Liberal + 5} policies!
          {:else}
            {m.winner > SecretRole.Liberal ? 'lec' : 'xecu'}ting <SecretHitlerRole role={SecretRole.Hitler} />!
          {/if}
        {:else}
          The game was abandoned!
        {/if}
        {#if m.deck.length}
          The top of the deck contained {@render cards(m.deck)}.
        {/if}
        {#if m.discard.length}
          The most recently discarded cards were {@render cards(m.discard)}.
        {/if}
      {:else}
        {#if m.type === 'nominate'}
          Turn {m.turn}:
        {/if}
        {const outline = m.playerIsMe ? '' : '-outline'}
        <span class="badge text-bg{outline}-{actorColor[m.type] ?? 'primary'}">{m.playerName}</span>
        {#if m.type === 'discard' || m.type === 'enact'}
          discarded the {m.type === 'discard' ? 'first' : 'second'} policy{#if m.card}
            {' '}
            <SecretHitlerRole role={m.card} compact />{/if}{m.requestVeto ? ' and requested to veto' : ''}.
        {:else if m.type === 'veto'}
          {m.ok ? 'allowed' : 'denied'} the veto.
        {:else if m.type === 'peek'}
          peeked at the top 3 policies in the deck.
        {:else if m.type === 'investigateResult'}
          is
          {#if m.team}
            <SecretHitlerRole role={SecretRole.Fascist} />{#if !m.notHitler} (possibly <SecretHitlerRole role={SecretRole.Hitler} />){/if}.
          {:else}
            <SecretHitlerRole role={SecretRole.Liberal} />
          {/if}
        {:else if m.type === 'leave'}
          left.
        {:else}
          {const outlineT = m.targetIsMe ? '' : '-outline'}
          {#if m.type === 'nominate'}
            nominated
          {:else if m.type === 'investigate'}
            investigated
          {:else if m.type === 'special'}
            appointed Special Presidential Candidate
          {:else if m.type === 'execute'}
            executed
          {:else}
            [unknown move {JSON.stringify(m)}]
          {/if}
          <span class="badge text-bg{outlineT}-{targetColor[m.type]}">{m.targetName}</span>.
        {/if}
      {/if}
    </div>
    {' '}
  {:else}
    No moves yet!
  {/each}
</div>

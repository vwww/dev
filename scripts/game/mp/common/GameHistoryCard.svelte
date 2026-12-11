<script lang="ts" generics="H, A extends Record<string, unknown>">
import type { Component } from 'svelte'
import { ordered } from '@/util'

interface Props {
  gameState: {
    pastGames: readonly H[]
    clearHistory: () => void
  }
  entryType: Component<{ game: H } & A>
  args?: A
}

let { gameState, entryType: Entry, args }: Props = $props()

let newFirst = $state(true)
</script>

<div class="card mb-3">
  <div class="card-header">
    <h4 class="float-start">Past Games</h4>
    <div class="float-end">
      <div class="input-group float-end">
        {#if gameState.pastGames.length}
          <button class="btn btn-sm btn-danger"
            onclick={() => gameState.clearHistory()}>Clear</button>
        {/if}
        <span class="input-group-text">
          <label class="form-check mx-auto">
            <input type="checkbox" class="form-check-input" bind:checked={newFirst}>
            new first
          </label>
        </span>
      </div>
    </div>
  </div>
  <ul class="list-group list-group-flush overflow-auto" style="max-height: 15rem">
    {#each ordered(gameState.pastGames, newFirst) as result (result)}
      <li class="list-group-item">
        <Entry game={result} {...args!} />
      </li>
    {:else}
      <li class="list-group-item">No past games!</li>
    {/each}
  </ul>
</div>

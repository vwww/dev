<script lang="ts">
import type { MorraGameHistory } from './MorraGame.svelte'

interface Props {
  game: MorraGameHistory
}

const { game }: Props = $props()
</script>


<div>
  Total:
  {game.moveSum} &equiv; <span class="badge text-bg-success">{game.winner}</span> (mod {game.teams.length})
</div>
{#each game.teams as team, id}
  {const outline = $derived(team.meIndex != null ? '' : '-outline')}
  <div>
    <span class="badge me-1 text-bg{outline}-{team.winner ? 'success' : 'danger'}">#{id}</span>
    {#if game.teams.length < game.playerCount}<span class="badge text-bg{outline}-primary">{team.moveSum}</span>:{/if}
    {#each team.players as player, i}
      {const outline = $derived(team.meIndex == i ? '' : '-outline')}
      <div class="d-inline-block">
        <span class="badge me-1 text-bg{outline}-secondary">{player.name} ({player.cn})</span>
        <span class="badge me-2 text-bg{outline}-primary">{player.move}</span>
      </div>
    {/each}
  </div>
{/each}
{#if game.moveRnd >= 0}
  <div>Random: <span class="badge me-2 text-bg-outline-primary">{game.moveRnd}</span></div>
{/if}

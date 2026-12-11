<script lang="ts">
import type { ActionlessGameHistory, ActionlessGameHistoryWin } from './ActionlessGame.svelte'

interface Props {
  game: ActionlessGameHistory
}

const { game }: Props = $props()
</script>

{#snippet winPlayers(win: ActionlessGameHistoryWin)}
  {#each win.players as player, i}
    <span class="badge me-1 text-bg{i == win.meIndex ? '' : '-outline'}-{win.win ? 'success' : 'danger'}">{player}</span>
  {/each}
{/snippet}
{#if game.playerCount == game.wins.length}
  <div>
    FFA:
    {#each game.wins as win}
      {@render winPlayers(win)}
    {/each}
  </div>
{:else}
  {#each game.wins as win}
    <div>
      Team {win.id}:
      {@render winPlayers(win)}
    </div>
  {/each}
{/if}

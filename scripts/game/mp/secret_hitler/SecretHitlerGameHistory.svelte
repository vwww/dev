<script lang="ts">
import { formatDuration } from '@gmc/game/common'
import { SecretRole, type SecretHitlerGameHistory, type SecretHitlerGameHistoryPlayer } from './SecretHitlerGame.svelte'
import SecretHitlerRole, { roleColor } from './SecretHitlerRole.svelte'

interface Props {
  game: SecretHitlerGameHistory
}

const { game }: Props = $props()
</script>

{#snippet playerInfo(p: SecretHitlerGameHistoryPlayer, showDuration = false)}
  <div>
    <span class="badge text-bg{p.isMe ? '' : '-outline'}-{roleColor[p.role]}">{p.name}</span>
    {#if showDuration}
      ({formatDuration(p.duration)})
    {/if}
  </div>
{/snippet}

Turn {game.turn} in {formatDuration(game.duration)}:
<ol class="list-unstyled">
  {#each game.players as players, i}
    {@const role = i + SecretRole.Liberal}
    {@const outline = game.myRole !== role || game.penalizeMe}
    {@const outlineC = outline ? '-outline' : ''}
    <li>
      <SecretHitlerRole {role} {outline} />
      {#if !game.winner}
        <span class="badge me-2 text-bg{outlineC}-secondary">DRAW</span>
      {:else if role === game.winner}
        <span class="badge me-2 text-bg{outlineC}-success">WIN</span>
      {:else}
        <span class="badge me-2 text-bg{outlineC}-danger">LOSE</span>
      {/if}
      <div class="d-inline-flex flex-wrap gap-1">
        {#each players as p}
          {#if !p.penalize && (p.role == 1) == (role == 1)}
            {@render playerInfo(p, p.duration !== game.duration && !p.final)}
          {/if}
        {/each}
      </div>
    </li>
  {/each}
  {#if game.penalize}
    <li>
      <span class="badge me-2 text-bg{game.penalizeMe ? '' : '-outline'}-danger">LOSE</span>
      <div class="d-inline-flex flex-wrap gap-1">
        {#each game.players as players}
          {#each players as p}
            {#if p.penalize}
              {@render playerInfo(p)}
            {/if}
          {/each}
        {/each}
      </div>
    </li>
  {/if}
</ol>

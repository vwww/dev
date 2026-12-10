<script lang="ts">
import { formatDuration } from '@gmc/game/common'
import { SecretRole, type SecretHitlerGameHistory, type SecretHitlerGameHistoryPlayer } from './SecretHitlerGame.svelte'
import SecretHitlerRole, { roleColor } from './SecretHitlerRole.svelte'

interface Props {
  results: ArrayLike<SecretHitlerGameHistory>
}

const { results }: Props = $props()
</script>

{#snippet playerInfo(p: SecretHitlerGameHistoryPlayer, showDuration = false)}
  <div>
    <span class="badge text-bg{p.isMe ? '' : '-outline'}-{roleColor[p.role]}">{p.name}</span>
    {#if showDuration}
      ({formatDuration(p.duration)})
    {/if}
  </div>
{/snippet}

<ul class="list-group list-group-flush overflow-auto" style="max-height: 15rem">
  {#each results as pastGame (pastGame)}
    <li class="list-group-item">
      Turn {pastGame.turn} in {formatDuration(pastGame.duration)}:
      <ol class="list-unstyled">
        {#each pastGame.players as players, i}
          {@const role = i + SecretRole.Liberal}
          {@const outline = pastGame.myRole !== role || pastGame.penalize?.isMe}
          {@const outlineC = outline ? '-outline' : ''}
          <li>
            <SecretHitlerRole {role} {outline} />
            {#if !pastGame.winner}
              <span class="badge me-2 text-bg{outlineC}-secondary">DRAW</span>
            {:else if role === pastGame.winner}
              <span class="badge me-2 text-bg{outlineC}-success">WIN</span>
            {:else}
              <span class="badge me-2 text-bg{outlineC}-danger">LOSE</span>
            {/if}
            <div class="d-inline-flex flex-wrap gap-1">
              {#each players as p}
                {#if !p.penalize && (p.role == 1) == (role == 1)}
                  {@render playerInfo(p, p.duration !== pastGame.duration)}
                {/if}
              {/each}
            </div>
          </li>
        {/each}
        {#if pastGame.penalize}
          <li>
            <span class="badge me-2 text-bg{pastGame.penalize.isMe ? '' : '-outline'}-danger">LOSE</span>
            <div class="d-inline-block">
              {@render playerInfo(pastGame.penalize)}
            </div>
          </li>
        {/if}
      </ol>
    </li>
  {:else}
    <li class="list-group-item">
      No past games!
    </li>
  {/each}
</ul>

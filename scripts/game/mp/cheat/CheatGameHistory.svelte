<script lang="ts">
import { formatDuration } from '@gmc/game/common'

import type { CheatGameHistory } from './CheatGame.svelte'

interface Props {
  game: CheatGameHistory
}

const { game }: Props = $props()
</script>

Trick {game.trickNum} in {formatDuration(game.duration)}:
{#each game.players as p, i}
  {' '}
  <div class="d-inline-block">
    #{i + 1}
    <span class="badge text-bg{p.isMe ? '' : '-outline'}-{i ? 'secondary' : 'primary'}">
      {p.name}
    </span>
    (on {p.trickNum} in {formatDuration(p.duration)})
  </div>
{/each}

<script lang="ts">
import { formatDuration } from '@gmc/game/common'

import type { CribbageGameHistory } from './CribbageGame.svelte'

interface Props {
  game: CribbageGameHistory
}

const { game }: Props = $props()
</script>

Turn {game.hand}:{game.trick}:{game.turn} in {formatDuration(game.duration)}:
<ol class="list-unstyled">
  {#each game.players as p}
    <li>
      #{p.rank}
      <span class="badge text-bg-{p.isMe ? '' : 'outline-'}{p.rank > 1 ? 'secondary' : 'primary'}">
        {p.name}
      </span>
      <span class="badge text-bg-outline-secondary">{p.score}</span>/{game.scoreTarget}
      <div class="progress mt-1 mb-2" style="height:0.6rem">
        {#if p.score}
          <div class="progress-bar bg-{p.rank > 1 ? 'secondary' : 'primary'}" style="width:{Math.min(p.score * 100 / game.scoreTarget, 100)}%"></div>
        {/if}
      </div>
    </li>
  {/each}
</ol>

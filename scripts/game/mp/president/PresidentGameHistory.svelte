<script lang="ts">
import { formatDuration } from '@gmc/game/common'

import PresidentRoleChange from './PresidentRoleChange.svelte'

import type { PresidentGameHistory } from './PresidentGame.svelte'

interface Props {
  game: PresidentGameHistory
}

const { game }: Props = $props()
</script>

Turn {game.trickNum}:{game.trickTurn} in {formatDuration(game.duration)}:
{#each game.players as p, i}
  {' '}
  <div class="d-inline-block">
    #{i + 1}
    <PresidentRoleChange {...p} />
    (on {p.trickNum}:{p.trickTurn} in {formatDuration(p.duration)})
  </div>
{/each}

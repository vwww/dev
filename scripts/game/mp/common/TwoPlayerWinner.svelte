<script lang="ts">
import type { TwoPlayerTurnHistory } from './game/TwoPlayerTurnGame.svelte'

interface Props {
  game: TwoPlayerTurnHistory
  p0Win?: string
  p1Win?: string
  draw?: string
  winEarly?: string
  drawEarly?: string
}

let {
  game,
  p0Win = 'X wins',
  p1Win = 'O wins',
  draw = 'draw',
  winEarly = 'by forfeit',
  drawEarly = 'by agreement',
}: Props = $props()

function winClass (winner: number): string {
  return !winner ? 'success' : winner === 1 ? 'danger' : 'secondary'
}
</script>

<span class="badge text-bg{game.meIndex == 0 ? '' : '-outline'}-{winClass(game.winner)}">{game.p0Name}</span>
vs
<span class="badge text-bg{game.meIndex == 1 ? '' : '-outline'}-{winClass(1 - game.winner)}">{game.p1Name}</span>:
{!game.winner ? p0Win : game.winner === 1 ? p1Win : draw} {game.earlyEnd ? game.winner < 2 ? winEarly : drawEarly : ''}
on ply {game.ply}

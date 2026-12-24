<script lang="ts">
import type { RPSGameHistory } from './RPSGame.svelte'

interface Props {
  game: RPSGameHistory
}

const { game }: Props = $props()

const outcomePairs = [
  {
    a: 'R', b: 'P',
    text: [
      ['covers', 'hides'],
      ['matches'],
      ['punctures'],
    ],
    textBitShift: 0,
  },
  {
    a: 'P', b: 'S',
    text: [
      ['cuts', 'slices'],
      ['matches'],
      ['jams'],
    ],
    textBitShift: 1,
  },
  {
    a: 'S', b: 'R',
    text: [
      ['smashes', 'obliterates', 'breaks', 'destroys'],
      ['matches'],
      ['slashes', 'scratches'],
    ],
    textBitShift: 2,
  },
]

function getOutcomeText<T>(text: T[], textBitShift: number, detRandBits: number): T {
  // text.length must be a power of 2
  const mask = text.length - 1
  return text[(detRandBits >> textBitShift) & mask]
}
</script>

{#if game.local}
  <p>
    You: <span class="badge text-bg-primary">{game.local.newStreak > 0 ? '+' : ''}{game.local.newStreak}</span> streak;
    <span class="badge text-bg-success">{game.local.battleLTW[2]}</span> win,
    <span class="badge text-bg-danger">{game.local.battleLTW[0]}</span> lose,
    <span class="badge text-bg-warning">{game.local.battleLTW[1]}</span> tie
  </p>
{/if}
<div class="row">
  <div class="col-auto">
    <table class="table table-sm">
      <tbody>
        <tr class="text-center">
          <th>#</th>
          <th>Outcome</th>
          <th>#</th>
        </tr>
        {#each outcomePairs as move, i}
          <tr>
            {const nextIndex = $derived((i + 1) % 3)}
            {const localMove = $derived(game.local?.move)}
            <td class={localMove == i ? 'table-danger' : localMove == nextIndex ? 'table-primary' : ''}>{game.count[(i + 1) % 3]}</td>
            <td>
              {move.b}
              <span class="badge text-bg-{game.outcomes[i] < 0 ? 'primary' : game.outcomes[i] > 0 ? 'danger' : 'secondary'}">
                {#if game.outcomes[i] > 0}&lt;{/if}
                {getOutcomeText(move.text[game.outcomes[i] + 1], move.textBitShift, game.detRandBits)}
                {#if game.outcomes[i] < 0}&gt;{/if}
              </span>
              {move.a}
            </td>
            <td class={localMove == nextIndex ? 'table-success' : localMove == i ? 'table-primary' : ''}>{game.count[i]}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <div class="col-auto">
    <table class="table table-sm">
      <tbody>
        <tr class="text-center">
          <th>Move</th>
          <th>Wins</th>
          <th>Ties</th>
          <th>Loss</th>
          <th>Score</th>
          <th>Players</th>
        </tr>
        {#each game.moves as move, i}
          <tr class={{ 'table-primary': game.local && game.local.move === i }}>
            {const score = $derived(move.ltw[2] - move.ltw[0])}
            <td>{['Rock', 'Paper', 'Scissors'][i]}</td>
            <td>{move.ltw[2]}</td>
            <td>{move.ltw[1]}</td>
            <td>{move.ltw[0]}</td>
            <td>{score > 0 ? '+' : ''}{score}</td>
            <td>
              {game.count[i]}:
              {#each move.players as player, i}
                <span class="badge text-bg{i == move.meIndex ? '' : '-outline'}-secondary">{player}</span>
              {/each}
              {#if game.botCount[i]}
                <span class="badge text-bg-outline-secondary">+{game.botCount[i]}</span>
              {/if}
              {#if !(move.players.length || game.botCount[i])}nobody{/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

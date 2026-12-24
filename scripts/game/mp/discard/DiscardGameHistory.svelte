<script lang="ts">
import type { DiscardGameHistory } from './DiscardGame.svelte'

import { getCardName } from './DiscardPlay.svelte'

interface Props {
  game: DiscardGameHistory
  ll: boolean
}

const { game, ll }: Props = $props()
</script>

<b>Survived ({game.survived.length}):</b>
<ol class="list-unstyled">
  {#each game.survived as p}
    {const outline = $derived(p.isMe ? '' : '-outline')}
    <li>
      #{p.rank}: <span class="badge text-bg{outline}-{p.rank > 1 ? 'warning' : 'success'}">{p.name}</span>
      <span class="badge text-bg{outline}-dark">{getCardName(p.hand, ll)}</span>
      {p.discardSum}
      {#each p.discarded as d}
        <span class="badge text-bg-light">{getCardName(d, ll)}</span>
      {/each}
    </li>
  {/each}
</ol>
<b>Eliminated ({game.eliminated.length}):</b>
<ol class="list-unstyled">
  {#each game.eliminated as p, i}
    {const outline = $derived(p.isMe ? '' : '-outline')}
    <li>
      #{game.survived.length + i + 1}:
      <span class="badge text-bg{outline}-danger">{p.name}</span>
      {p.discardSum}
      {#each p.discarded as d}
        <span class="badge text-bg-light">{getCardName(d, ll)}</span>
      {/each}
    </li>
  {/each}
</ol>

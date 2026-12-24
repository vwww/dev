<script lang="ts">
import { formatDuration } from '@gmc/game/common'
import ProgressBar from '@gmc/ProgressBar.svelte'
import RoundPlayerList from '@gmc/RoundPlayerList.svelte'
import { GameState } from '@gmc/game/TurnBasedGame.svelte'

import { GamePhase, SecretHitlerPlayerInfo, SecretRole, type SecretHitlerGame } from './SecretHitlerGame.svelte'
import SecretHitlerMoveHistory from './SecretHitlerMoveHistory.svelte'
import SecretHitlerRole from './SecretHitlerRole.svelte'

import { getGameModeString } from './gamemode'

interface Props {
  gameState: SecretHitlerGame
}

const { gameState }: Props = $props()

const {
  localClient,
  roundState,
  playerInfo,
  turnIndex,
  chancellorIndex,
  playing,
  canMove,
  playerDiscInfo,
  mode,
  gamePhase,
  moveHistory,
  localPlayer,
} = $derived(gameState)

const gamePhaseNames = [
  'Nomination',
  'Election',
  'Legislative Session - Discard',
  'Legislative Session - Enact',
  'Legislative Session - Veto',
  'Legislative Session - Discard',
  'Presidential Power - Investigate',
  'Presidential Power - Special Election',
  'Presidential Power - Execute',
]
</script>

{#snippet player(p: SecretHitlerPlayerInfo, color: string)}
  {const isMe = $derived(p === localPlayer)}
  {const outline = $derived(isMe ? '' : '-outline')}
  <span class="badge text-bg{outline}-{color}">{gameState.formatPlayerName(p)}</span>
{/snippet}

<div class="mb-2">
  {#if roundState === GameState.WAITING}
    Waiting for players&hellip;
  {:else}
    {#if roundState === GameState.INTERMISSION}
      Intermission:
    {:else if canMove}
      Make a move:
    {:else if localClient.inRound}
      Waiting for others to move&hellip;
    {:else}
      Spectating:
    {/if}
    <ProgressBar
      startTime={gameState.roundTimerStart}
      endTime={gameState.roundTimerEnd}
      active={gameState.room} />
  {/if}
</div>

<div class="text-center">
  <div class="mb-2">
    {#if localPlayer}
      <div>Role: <SecretHitlerRole role={gameState.myRole} /></div>
    {/if}
    <div>Turn {gameState.turnNum} ({ roundState === GameState.ACTIVE ? gamePhaseNames[gamePhase] : 'Inactive' })</div>
    <div>
      {#if gameState.cardsHand}
        {gameState.cardsHand} hand +
      {/if}
      {gameState.cardsDeck} deck
      + {gameState.cardsDiscard} discarded
      + {gameState.cardsEnacted} enacted
      = {gameState.cardsTotal} total
    </div>
    <div class="d-inline-block my-2" style="min-width: 20em">
      {#snippet teamProgress(cur: number, max: number, available: number, color: string, hitlerDanger?: boolean)}
        {const critical = $derived(hitlerDanger || cur + 1 >= max)}
        <span class="badge text-bg-outline-{critical ? color : 'secondary'}">{cur}</span>/{max}
        {#if available}
          ({available - cur} left)
        {/if}
        <div class="progress my-1" style="height:0.6rem">
          {#if cur}
            <div class={[`progress-bar bg-${color}`, { 'progress-bar-striped': critical }]} style="width:{Math.min(cur * 100 / max, 100)}%"></div>
          {/if}
        </div>
      {/snippet}
      <SecretHitlerRole role={SecretRole.Liberal} />
      {@render teamProgress(gameState.enactedLiberal, 5, mode.optLiberalDeck + mode.optLiberalStart, 'primary')}
      <SecretHitlerRole role={SecretRole.Fascist} />
      {@render teamProgress(gameState.enactedFascist, 6, mode.optFascistDeck + mode.optFascistStart, 'danger', gameState.enactedFascist >= mode.optHitlerElection)}
      <span class="badge text-bg-warning">Election Tracker</span>
      {@render teamProgress(gameState.electionTracker, 3, 0, 'warning')}
    </div>
    <div>
      {#if roundState !== GameState.ACTIVE}
        Game Over!
      {:else if gamePhase === GamePhase.ELECT}
        All players must vote on whether to elect
        {@render player(playerInfo[turnIndex], 'primary')}
        as President and
        {@render player(playerInfo[chancellorIndex], 'secondary')}
        as Chancellor.
        {#if playing && localPlayer}
          <div class="text-center mt-3">
            <div>
              <button class="btn btn{gameState.pendingFlagAck ? '' : '-outline'}-success btn-lg me-1" onclick={() => gameState.sendMoveFlag(true)}>&#9989; Ja</button>
              <button class="btn btn{gameState.pendingFlagAck ? '-outline' : ''}-danger btn-lg" onclick={() => gameState.sendMoveFlag(false)}>&#10060; Nein</button>
            </div>
            <div class="mt-2">
              <button class={[`btn btn${localPlayer.ready ? '-outline' : ''}-info`, { disabled: localPlayer.ready }]} onclick={() => gameState.sendMoveReady()}>&#128077; Ready</button>
            </div>
          </div>
        {/if}
      {:else}
        {#if gamePhase === GamePhase.NOMINATE}
          Presidential Candidate {@render player(playerInfo[turnIndex], 'primary')}
          must nominate a <span class="badge text-bg-outline-secondary">Chancellor Candidate</span>.
        {:else}
          {#if gamePhase === GamePhase.LEGISLATIVE_ENACT}
            Chancellor {@render player(playerInfo[chancellorIndex], 'secondary')}
          {:else}
            President {@render player(playerInfo[turnIndex], 'primary')}
          {/if}
          {#if gamePhase < GamePhase.EXECUTIVE_INVESTIGATE}
            {[
              'must discard one card and give two cards to',
              'must select one card out of the two cards from',
              'must approve the veto request from',
            ][gamePhase - GamePhase.LEGISLATIVE_DISCARD]}
            {#if gamePhase === GamePhase.LEGISLATIVE_ENACT}
              President {@render player(playerInfo[turnIndex], 'primary')}.
            {:else}
              Chancellor {@render player(playerInfo[chancellorIndex], 'secondary')}.
            {/if}
          {:else if gamePhase === GamePhase.EXECUTIVE_INVESTIGATE}
            must <span class="badge text-bg-success">investigate</span> a player.
          {:else if gamePhase === GamePhase.EXECUTIVE_SPECIAL}
            must call a <span class="badge text-bg-info">Special Election</span> by choosing the next <span class="badge text-bg-outline-primary">Presidential Candidate</span>.
          {:else if gamePhase === GamePhase.EXECUTIVE_EXECUTE}
            must <span class="badge text-bg-danger">execute</span> a player.
          {/if}
        {/if}

        <div class="my-3">
          {#if canMove && gamePhase === GamePhase.LEGISLATIVE_ENACT}
            <div class="mb-1">
              Choose the card you intend to enact. The other will be discarded.
            </div>
          {/if}
          <div class="text-center d-inline-flex flex-wrap gap-2">
            {#if gamePhase === GamePhase.LEGISLATIVE_DISCARD || gamePhase === GamePhase.LEGISLATIVE_ENACT}
              {#each { length: 3 - gamePhase + GamePhase.LEGISLATIVE_DISCARD }, i}
                {#if canMove}
                  {const card = $derived(gameState.cards[i])}
                  {const active = $derived(gameState.pendingMoveAck === i)}
                  <button class={[
                      `btn btn-outline-${card ? 'danger': 'primary'} btn-lg`,
                      {
                        active,
                        'text-decoration-line-through': active && gamePhase === GamePhase.LEGISLATIVE_DISCARD,
                      }
                    ]}
                    onclick={() => gameState.sendMoveSet(i)}>{card ? 'Fascist' : 'Liberal'}</button>
                {:else}
                  <button class="btn btn-outline-secondary btn-lg disabled">Hidden</button>
                {/if}
              {/each}
            {:else if gamePhase !== GamePhase.LEGISLATIVE_VETO}
              {#each playerInfo as p, i}
                {const canTarget = $derived(gameState.canTarget(p, i))}
                {#if canTarget || !p.dead && p !== gameState.actor}
                  <button class={[
                      'btn btn-outline-secondary btn-lg',
                      {
                        active: gameState.pendingMoveAck === i,
                        disabled: !canTarget || !canMove,
                        'text-decoration-line-through': !canTarget,
                      }
                    ]}
                    onclick={() => gameState.sendMoveSet(i)}>{gameState.formatPlayerName(p)}</button>
                {/if}
              {/each}
            {/if}
          </div>
          {#if gamePhase == GamePhase.LEGISLATIVE_VETO}
            <div class="text-center d-inline-flex flex-wrap gap-2">
              <button class={[
                  `btn btn${canMove && gameState.pendingFlagAck ? '' : '-outline'}-success btn-lg`,
                  { disabled: !canMove }
                ]}
                onclick={() => gameState.sendMoveFlag(true)}>&#9989; Allow</button>
              <button class={[
                  `btn btn${!canMove || gameState.pendingFlagAck ? '-outline' : ''}-danger btn-lg`,
                  { disabled: !canMove }
                ]}
                onclick={() => gameState.sendMoveFlag(false)}>&#10060; Deny</button>
            </div>
          {:else if gamePhase === GamePhase.LEGISLATIVE_ENACT && gameState.enactedFascist >= mode.optVetoUnlock}
            <div class="mt-2">
              <div class="text-center d-inline-flex flex-wrap gap-2">
                <button class={[
                    `btn btn${canMove && gameState.pendingFlagAck ? '' : '-outline'}-success btn-sm`,
                    { disabled: !canMove }
                  ]}
                  onclick={() => gameState.sendMoveFlag(true)}>&#9989; Request Veto</button>
                <button class={[
                    `btn btn${!canMove || gameState.pendingFlagAck ? '-outline' : ''}-danger btn-sm`,
                    { disabled: !canMove }
                  ]}
                  onclick={() => gameState.sendMoveFlag(false)}>&#10060; No Veto</button>
              </div>
            </div>
          {/if}
        </div>

        {#if canMove}
          <button class="btn btn-primary d-block w-100 mb-2" onclick={() => gameState.sendMoveEnd()}>End Move</button>
        {/if}
      {/if}
    </div>
  </div>

  <div class="d-inline-block text-start">
    <b>Active Players</b>
    <ol class="list-unstyled">
      {#each playerInfo as p, i}
        <li>
          {@render player(p, 'secondary')}
          <SecretHitlerRole role={p.role} />
          {#if gamePhase <= GamePhase.ELECT}
            {#if i === turnIndex}
              <span class="badge text-bg-outline-primary">Presidential Candidate</span>
            {:else if i === chancellorIndex}
              <span class="badge text-bg-outline-secondary">Chancellor Candidate</span>
            {/if}
          {:else}
            {#if i === turnIndex}
              <span class="badge text-bg-primary">President</span>
            {:else if i === chancellorIndex}
              <span class="badge text-bg-secondary">Chancellor</span>
            {/if}
          {/if}
          {#if i === gameState.lastPresidentIndex && (i !== turnIndex || gamePhase === GamePhase.ELECT)}
            <span class="badge text-bg-primary">Last President</span>
          {/if}
          {#if i === gameState.lastChancellorIndex && (i !== chancellorIndex || gamePhase === GamePhase.ELECT)}
            <span class="badge text-bg-secondary">Last Chancellor</span>
          {/if}
          {#if i === gameState.specialReturnIndex}
            <span class="badge text-bg-warning">Next Presidential Candidate</span>
          {/if}
          {#if p.dead}
            <span class="badge text-bg-danger">DEAD</span>
          {/if}
          {#if p.investigated}
            <span class="badge text-bg-success">INVESTIGATED</span>
          {/if}
          {#if p.notHitler}
            <span class="badge text-bg-outline-dark">Not Hitler</span>
          {/if}
          {#if gamePhase === GamePhase.ELECT && p.ready}
            <span class="badge text-bg-outline-info">READY</span>
          {/if}
        </li>
      {:else}
        <li>No players!</li>
      {/each}
    </ol>
    {#if playerDiscInfo.length}
      <b>Disconnected Players</b>
      <ol class="list-unstyled">
        {#each playerDiscInfo as p (p)}
          <li>
            <span class="badge text-bg{p.isMe ? '' : '-outline'}-danger">{p.ownerName}</span>
            {formatDuration(p.duration)}
            <SecretHitlerRole role={p.role} />
          </li>
        {/each}
      </ol>
    {/if}
  </div>
</div>

<div class="mb-3">
  <SecretHitlerMoveHistory moves={moveHistory} />
</div>

<div>
  Game Mode: {getGameModeString(mode)}
</div>

<b>Lobby</b>
<RoundPlayerList
  localClient={gameState.localClient}
  inGame={gameState.roundPlayers}
  inQueue={gameState.roundPlayerQueue}
  spectators={gameState.spectators} />

<script lang="ts">
import ProgressBar from '@gmc/ProgressBar.svelte'
import RoundPlayerList from '@gmc/RoundPlayerList.svelte'
import { GameState } from '@gmc/game/TurnBasedGame.svelte'

import CribbageCard from './CribbageCard.svelte'
import { cardRank, cardValue, GamePhase, type CribbageGame } from './CribbageGame.svelte'
import CribbageMoveHistory from './CribbageMoveHistory.svelte'
import CribbageScoreReasons from './CribbageScoreReasons.svelte'

import { getGameModeString } from './gamemode'

interface Props {
  gameState: CribbageGame
  showValueCrib: boolean
  showValueHand: boolean
  showValuePlay: boolean
  colorScheme: number
}

const { gameState, showValueCrib, showValueHand, showValuePlay, colorScheme }: Props = $props()

function formatScoreDeltaWithFinal (scoreDelta: number, scoreFinal: number): string {
  return scoreFinal
    ? scoreFinal > 2
      ? `+${scoreDelta} or +${scoreDelta}+1`
      : `+${scoreDelta}+${scoreFinal}`
    : `+${scoreDelta}`
}

const {
  localClient,
  roundState,
  playerInfo,
  turnIndex,
  playing,
  canMove,
  playerDiscInfo,
  mode,
  gamePhase,
  dealer,
  moveHistory,
  trickCount,
  myHand,
  localPlayer,
} = $derived(gameState)
</script>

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
    <div>Game Phase: { roundState === GameState.ACTIVE ? ['Deal', 'Play', 'Pre-Show', 'Post-Show'][gamePhase] : 'Inactive' }</div>
    <div>Turn {gameState.handNum}:{gameState.trickNum}:{gameState.trickTurn}</div>
    <div>
      Crib:
      {#if gameState.cribSize}
        {#each gameState.crib as card}
          <CribbageCard {card} {colorScheme} />
          {' '}
        {/each}
        {#each { length: gameState.cribSize - gameState.crib.length }}
          <span class="badge text-bg-light">?</span>
          {' '}
        {/each}
        {#if showValueCrib && gameState.crib.length}
          {const [value, scoreReasons] = $derived(gameState.scoreShow(gameState.crib, gamePhase !== GamePhase.DEAL))}
          {#if value}
            <div>
              {gameState.crib.length < 4 ? '≥' : '+'}{value} at show
              {#if scoreReasons.length}
                (<CribbageScoreReasons {scoreReasons} {colorScheme} />)
              {/if}
            </div>
          {/if}
        {/if}
      {:else}
        empty
      {/if}
    </div>
    {#if playing}
      {const isDealer = $derived(localPlayer === playerInfo[dealer])}
      <div><span class="badge text-bg-{isDealer ? '' : 'outline-'}success">{isDealer ? '' : 'NOT '}DEALER</span></div>
    {/if}
    {#if gamePhase !== GamePhase.DEAL}
      <div>Starter: <CribbageCard card={gameState.starter} {colorScheme} /></div>
      <div>
        Count: {trickCount}
        {#each gameState.play as card}
          <CribbageCard {card} {colorScheme} />
          {' '}
        {/each}
      </div>
    {/if}
  </div>
  {#if playing && localPlayer}
    <div class="mb-2">
      <div>
        Your hand:
        {#each myHand as card, i}
          <CribbageCard {card} {colorScheme} outline={i >= localPlayer.played.length} />
          {' '}
        {/each}
      </div>
      {#if showValueHand && myHand.length === 4}
        <div>
          {const [value, scoreReasons] = $derived(gameState.scoreShow(myHand, gamePhase !== GamePhase.DEAL))}
          {gamePhase === GamePhase.DEAL ? '≥' : '+'}{value} at show
          {#if scoreReasons.length}
            (<CribbageScoreReasons {scoreReasons} {colorScheme} />)
          {/if}
        </div>
      {/if}
    </div>
    <div class="mb-2">
      {#if gamePhase === GamePhase.DEAL}
        <div class="mb-3">
          {const pn = $derived(playerInfo.indexOf(localPlayer))}
          You will move {['first (1st)', 'second (2nd)', 'third (3rd)', 'fourth (4th)'][(pn + playerInfo.length - dealer - 1) % playerInfo.length]}
          {#if pn === dealer}
            as the
          {:else}
            and are not
          {/if}
           dealer.
        </div>
        <div>
          {#if myHand.length > 4}
            Keep 4 cards, by discarding {playerInfo.length > 2 ? '1 card' : '2 cards'}:
            <table class="table table-sm table-striped w-auto mx-auto">
              <thead>
                <tr>
                  <th colspan={playerInfo.length <= 2 ? 2 : 1}>X</th>
                  <th>Card</th>
                </tr>
              </thead>
              <tbody>
                {#each myHand as card, i}
                  {const sel0 = $derived(gameState.discard0 === i)}
                  {const sel1 = $derived(playerInfo.length <= 2 && gameState.discard1 === i)}
                  <tr
                    class={{ 'table-danger': sel0 || sel1 }}
                    onclick={() => (gameState.discardLRU = playerInfo.length <= 2 && gameState.discard1 != i && (!gameState.discardLRU || gameState.discard0 == i))
                      ? (gameState.discard0 = i)
                      : (gameState.discard1 = i)}>
                    <th>
                      <input class="form-check-input" type="radio"
                        onclick={(e) => (gameState.discardLRU = true, e.stopPropagation())}
                        value={i}
                        disabled={sel1}
                        bind:group={gameState.discard0}>
                    </th>
                    {#if playerInfo.length <= 2}
                      <th>
                        <input class="form-check-input" type="radio"
                          onclick={(e) => (gameState.discardLRU = false, e.stopPropagation())}
                          value={i}
                          disabled={sel0}
                          bind:group={gameState.discard1}>
                      </th>
                    {/if}
                    <td>
                      <CribbageCard {card} {colorScheme} />
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
            <button class="btn btn-primary btn-lg" onclick={() => gameState.sendMoveKeep()}>&#10060; Discard</button>
          {:else}
            Wait for others to choose cards&hellip;
          {/if}
        </div>
      {:else if gamePhase === GamePhase.PLAY}
        <div>
          {#if canMove}
            Choose a card to play:
            <table class="table table-sm table-striped w-auto mx-auto">
              <thead>
                <tr>
                  <th>X</th>
                  <th>Card</th>
                  <th>Count</th>
                  {#if showValuePlay}
                    <th>Points</th>
                  {/if}
                </tr>
              </thead>
              <tbody>
                {#each myHand as card, i}
                  {#if i >= localPlayer.played.length}
                    {const value = $derived(i - localPlayer.played.length)}
                    {const newCount = $derived(trickCount + cardValue(cardRank(card)))}
                    <tr
                      class={{
                        'table-success': gameState.pendingMove === value,
                        'table-danger': newCount > 31
                      }}
                      onclick={() => gameState.pendingMove = value}>
                      <th>
                        <input class="form-check-input" type="radio"
                          {value}
                          disabled={newCount > 31}
                          bind:group={gameState.pendingMove}>
                      </th>
                      <td>
                        <CribbageCard {card} {colorScheme} />
                      </td>
                      <td class={{ 'table-primary': newCount === 31 }}>{newCount}</td>
                      {#if showValuePlay}
                        <td>
                          {const [scoreDelta, scoreReasons] = $derived(gameState.scorePlay(card))}
                          {formatScoreDeltaWithFinal(scoreDelta, gameState.scorePlayFinal(newCount, i))}
                          {#if scoreReasons.length}
                            <div>
                              (<CribbageScoreReasons {scoreReasons} {colorScheme} />)
                            </div>
                          {/if}
                        </td>
                      {/if}
                    </tr>
                  {/if}
                {/each}
                <tr
                  class={{ 'table-warning': gameState.pendingMove === 4 }}
                  onclick={() => gameState.pendingMove = 4}>
                  <th>
                    <input class="form-check-input" type="radio"
                      value={4}
                      bind:group={gameState.pendingMove}>
                  </th>
                  <td colspan={showValuePlay ? 3 : 2}>
                    {gameState.mode.optSkipEmpty && gameState.mode.optSkipPass || gameState.nextMovePossible(trickCount) ? 'Random' : 'Pass'}
                  </td>
                </tr>
              </tbody>
            </table>
            <button class="btn btn-success btn-lg" onclick={() => gameState.sendMovePlay()}>&#9654; Play</button>
          {:else}
            Wait for others to move&hellip;
          {/if}
        </div>
      {:else}
        {#if localPlayer.passed}
          Wait for others to finish reviewing&hellip;
        {:else}
          <p>Review the results before the {gamePhase === GamePhase.PRE ? 'show' : 'next hand'}.</p>
          <button class="btn btn-success btn-lg" onclick={() => gameState.sendMoveReady()}>&#9989; Ready</button>
        {/if}
      {/if}
    </div>
  {/if}

  <div class="d-inline-block text-start">
    <b>Active Players</b>
    <ol class="list-unstyled">
      {#each playerInfo as p, i}
        <li>
          {const isMe = $derived(p === localPlayer)}
          {const outline = $derived(isMe ? '' : '-outline')}
          <span class="badge text-bg{outline}-{i === turnIndex ? 'primary' : 'secondary'}">{gameState.formatPlayerName(p)}</span>
          <span class="badge text-bg-outline-secondary">{p.score}</span>/{mode.optScoreTarget}
          {#if i === dealer}<span class="badge text-bg{outline}-success">DEALER</span>{/if}
          {#if gamePhase < GamePhase.PRE && i === turnIndex}<span class="badge text-bg{outline}-primary">MOVE</span>{/if}
          {#if gamePhase === GamePhase.PLAY}
            {#if p.passed}
              <span class="badge text-bg{outline}-info">PASS</span>
            {:else if !p.handSize}
              <span class="badge text-bg{outline}-info">OUT</span>
            {/if}
          {:else if p.passed}
              <span class="badge text-bg{outline}-info">READY</span>
          {/if}
          {#if isMe && gamePhase === GamePhase.PLAY}
            {#each myHand as card, i}
              <CribbageCard {card} {colorScheme} outline={i >= localPlayer!.played.length} />
              {' '}
            {/each}
          {:else}
            {#each p.played as card}
              <CribbageCard {card} {colorScheme} outline={false} />
              {' '}
            {/each}
            {#each { length: p.handSize }}
              <span class="badge text-bg-light">?</span>
            {/each}
          {/if}
          <div>
            <div class="progress mt-1 mb-2" style="height:0.6rem">
              {#if p.score}
                <div class="progress-bar bg-{isMe ? 'success' : 'danger'}" style="width:{Math.min(p.score * 100 / gameState.mode.optScoreTarget, 100)}%"></div>
              {/if}
            </div>
          </div>
        </li>
      {:else}
        <li>No players!</li>
      {/each}
    </ol>
    {#if playerDiscInfo.length}
      <b>Disconnected Players</b>
      <ol class="list-unstyled">
        {#each playerDiscInfo as p, i}
          <li>
            #{i + playerInfo.length + 1}:
            <span class="badge text-bg{p.isMe ? '' : '-outline'}-danger">{p.ownerName}</span>
            <span class="badge text-bg-outline-secondary">{p.score}</span>
          </li>
        {/each}
      </ol>
    {/if}
  </div>
</div>

<div class="mb-3">
  <CribbageMoveHistory moves={moveHistory} {colorScheme} />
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

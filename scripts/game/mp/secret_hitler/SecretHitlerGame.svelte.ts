import { clamp } from '@/util'
import { formatClientName } from '@gmc/game/common'
import { ByteReader } from '@gmc/game/ByteReader'
import { filterChat } from '@gmc/game/CommonGame.svelte'
import { GameState } from '@gmc/game/TurnBasedGame.svelte'
import { RoundRobinClient, RoundRobinGame, RRTurnDiscInfo, RRTurnPlayerInfo } from '@gmc/game/RoundRobinGame.svelte'
import type { BaseGameRoom } from '@gmc/remote/BaseGameRoom'

import { defaultMode, type SecretHitlerMode } from './gamemode'

const enum S2C {
  WELCOME,
  JOIN,
  LEAVE,
  RESET,
  RENAME,
  PING,
  PING_TIME,
  CHAT,
  ACTIVE,
  ROUND_WAIT,
  ROUND_INTERM,
  ROUND_START,
  READY,
  END_ROUND,
  MOVE_CONFIRM,
  MOVE_CONFIRM_FLAG0,
  MOVE_CONFIRM_FLAG1,
  MOVE_READY,
  END_TURN,
  PLAYER_ELIMINATE,
  PLAYER_PRIVATE_INFO_ROLE,
  PLAYER_PRIVATE_INFO_POLICY_PRESIDENT,
  PLAYER_PRIVATE_INFO_POLICY_CHANCELLOR,
  PLAYER_PRIVATE_INFO_INVESTIGATION,
  PLAYER_PRIVATE_INFO_POLICY_PEEK,
}

const enum C2S {
  RESET,
  RENAME,
  PONG,
  CHAT,
  ACTIVE,
  READY,
  MOVE_SET,
  MOVE_FLAG0,
  MOVE_FLAG1,
  MOVE_READY,
  MOVE_END,
}

class SecretHitlerClient extends RoundRobinClient {
  wins = $state(0)
  loss = $state(0)
  streak = $state(0)

  score = $state(0)
  total = $state(0)

  resetScore () {
    this.wins = 0
    this.loss = 0
    this.streak = 0
    this.score = 0
    this.total = 0
  }

  canResetScore () {
    return this.total
  }

  addWin () {
    if (this.streak < 0) this.streak = 0
    this.streak++
    this.score++
    this.wins++
    this.total++
  }

  addLoss () {
    if (this.streak > 0) this.streak = 0
    this.streak--
    this.score--
    this.loss++
    this.total++
  }

  override readWelcome (m: ByteReader): void {
    super.readWelcome(m)

    this.wins = m.getInt()
    this.loss = m.getInt()
    this.streak = m.getInt()

    this.score = this.wins - this.loss
    this.total = this.wins + this.loss
  }
}

export class SecretHitlerPlayerInfo extends RRTurnPlayerInfo {
  role = $state(SecretRole.Unknown)
  investigated = $state(false)
  dead = $state(false)
  ready = $state(false)
  notHitler = $state(false)
}

export class SecretHitlerDiscInfo extends RRTurnDiscInfo {
  role = $state(SecretRole.Unknown)
  final = false
  penalize = false
  duration = 0n // TODO pull up to RRTurnDiscInfo?
}

export interface SecretHitlerGameHistory {
  duration: bigint
  turn: number
  winner: SecretRole
  myRole: SecretRole
  players: [SecretHitlerGameHistoryPlayer[], SecretHitlerGameHistoryPlayer[]]
  penalize: SecretHitlerGameHistoryPlayer[]
  penalizeMe?: boolean
}

export interface SecretHitlerGameHistoryPlayer {
  name: string
  isMe?: boolean

  role: SecretRole
  final?: boolean
  duration: bigint
}

export type SecretHitlerMoveInfo =
  | SecretHitlerMoveInfoNominate
  | SecretHitlerMoveInfoElect
  | SecretHitlerMoveInfoDiscard
  | SecretHitlerMoveInfoEnact
  | SecretHitlerMoveInfoVeto
  | SecretHitlerMoveInfoPolicy
  | SecretHitlerMoveInfoInvestigate
  | SecretHitlerMoveInfoPeek
  | SecretHitlerMoveInfoSpecialElect
  | SecretHitlerMoveInfoExecute
  | SecretHitlerMoveInfoRole
  | SecretHitlerMoveInfoPolicyPresident
  | SecretHitlerMoveInfoPolicyChancellor
  | SecretHitlerMoveInfoInvestigateResult
  | SecretHitlerMoveInfoPeekResult
  | SecretHitlerMoveInfoLeave
  | SecretHitlerMoveInfoWin

interface SecretHitlerMoveInfoPlayer {
  playerName: string
  playerIsMe?: boolean
}

interface SecretHitlerMoveInfoTarget extends SecretHitlerMoveInfoPlayer {
  targetName: string
  targetIsMe?: boolean
}

interface SecretHitlerMoveInfoNominate extends SecretHitlerMoveInfoTarget {
  type: 'nominate'
  turn: number
}

interface SecretHitlerMoveInfoVoter extends SecretHitlerMoveInfoPlayer {
  vote: boolean
  decider?: boolean
}

interface SecretHitlerMoveInfoElect {
  type: 'elect'
  passed: boolean
  voters: readonly SecretHitlerMoveInfoVoter[]
  max: number
  min: number
}

interface SecretHitlerMoveInfoDiscard extends SecretHitlerMoveInfoPlayer {
  type: 'discard'
  card: SecretRole
  requestVeto?: undefined
}

interface SecretHitlerMoveInfoEnact extends SecretHitlerMoveInfoPlayer {
  type: 'enact'
  card: SecretRole
  requestVeto: boolean
}

interface SecretHitlerMoveInfoVeto extends SecretHitlerMoveInfoPlayer {
  type: 'veto'
  ok: boolean
}

interface SecretHitlerMoveInfoPolicy {
  type: 'policy'
  policy: Policy
  chaos: boolean
}

interface SecretHitlerMoveInfoInvestigate extends SecretHitlerMoveInfoTarget {
  type: 'investigate'
}

interface SecretHitlerMoveInfoPeek extends SecretHitlerMoveInfoPlayer {
  type: 'peek'
}

interface SecretHitlerMoveInfoSpecialElect extends SecretHitlerMoveInfoTarget {
  type: 'special'
}

interface SecretHitlerMoveInfoExecute extends SecretHitlerMoveInfoTarget {
  type: 'execute'
}

interface SecretHitlerMoveInfoRole {
  type: 'role'
  role: SecretRole
}

interface SecretHitlerMoveInfoPolicyPresident {
  type: 'president'
  cards: readonly [Policy, Policy, Policy]
}

interface SecretHitlerMoveInfoPolicyChancellor {
  type: 'chancellor'
  cards: readonly [Policy, Policy]
  give?: boolean
}

interface SecretHitlerMoveInfoInvestigateResult extends SecretHitlerMoveInfoPlayer {
  type: 'investigateResult'
  team: Policy
  notHitler: boolean
}

interface SecretHitlerMoveInfoPeekResult {
  type: 'peekResult'
  cards: readonly [Policy, Policy, Policy]
}

interface SecretHitlerMoveInfoLeave extends SecretHitlerMoveInfoPlayer {
  type: 'leave'
}

interface SecretHitlerMoveInfoWin {
  type: 'win'
  winner: SecretRole
  policy: boolean
  deck: readonly Policy[]
  discard: readonly Policy[]
}

export const enum SecretHitlerModeTie {
  NEIN,
  JA,
  PRESIDENT,
  CHANCELLOR,
  RANDOM,
  NUM,
}

export class SecretHitlerGame extends RoundRobinGame<SecretHitlerClient, SecretHitlerPlayerInfo, SecretHitlerDiscInfo, SecretHitlerGameHistory> {
  PlayerInfoType = SecretHitlerPlayerInfo
  PlayerDiscType = SecretHitlerDiscInfo

  mode: SecretHitlerMode = $state(defaultMode())

  myRole = $state(SecretRole.Unknown)
  localPlayer: SecretHitlerPlayerInfo | undefined = $state()

  gamePhase = $state(GamePhase.NOMINATE)
  turnNum = $state(0)
  chancellorIndex = $state(0)
  initialPlayerCount = $state(0)
  playersAlive = $state(0)
  enactedLiberal = $state(0)
  enactedFascist = $state(0)
  electionTracker = $state(0)
  specialReturnIndex = $state(0)
  lastPresidentIndex = $state(0)
  lastChancellorIndex = $state(0)
  deckIndex = $state(0)

  cardsTotal = $derived(this.mode.optLiberalDeck + this.mode.optFascistDeck)
  cardsHand = $derived(this.gamePhase >= GamePhase.LEGISLATIVE_DISCARD && this.gamePhase <= GamePhase.LEGISLATIVE_VETO ? 3 - this.gamePhase + GamePhase.LEGISLATIVE_DISCARD : 0)
  cardsDeck = $derived(this.cardsTotal - this.deckIndex - this.cardsHand)
  cardsEnacted = $derived(this.enactedLiberal + this.enactedFascist - this.mode.optLiberalStart - this.mode.optFascistStart)
  cardsDiscard = $derived(this.deckIndex - this.cardsEnacted)

  moveHistory = $state([] as SecretHitlerMoveInfo[])

  cards = $state([] as readonly Policy[])
  pendingMoveAck = $state(0)
  pendingFlagAck = $state(false)

  actor = $derived(this.playerInfo[this.gamePhase === GamePhase.LEGISLATIVE_ENACT ? this.chancellorIndex : this.turnIndex])

  override canMove = $derived(this.playing && (this.gamePhase === GamePhase.ELECT
    ? !this.localPlayer!.ready
    : this.playerIsMe(this.actor)
  ))

  get ROUND_TIME () { return this.mode.optTurnTime }
  INTERMISSION_TIME = 30000

  override newClient () { return new SecretHitlerClient }

  enterGame (room: BaseGameRoom, name: string): void {
    this.setupGame(room)
    this.sendf('is', this.PROTOCOL_VERSION, name)
  }

  sendReset (): void { this.sendf('i', C2S.RESET) }
  sendRename (newName: string): void { this.sendf('is', C2S.RENAME, newName) }
  sendPong (t: number): void { this.sendf('i2', C2S.PONG, t) }
  sendChat (s: string, flags: number, target = -1): void { this.sendf('i3s', C2S.CHAT, flags, target, filterChat(s)) }
  sendActive (): void { this.sendf('i', C2S.ACTIVE) }
  sendReady (): void { this.sendf('i', C2S.READY) }
  sendMoveSet (move: number): void { this.sendf('ic', C2S.MOVE_SET, move) }
  sendMoveFlag (flag: boolean): void { this.sendf('i', flag ? C2S.MOVE_FLAG1 : C2S.MOVE_FLAG0) }
  sendMoveReady (): void { this.sendf('i', C2S.MOVE_READY) }
  sendMoveEnd (): void { this.sendf('i', C2S.MOVE_END) }

  MESSAGE_HANDLERS: Record<number, (this: this, m: ByteReader) => void> = {
    [S2C.WELCOME]: this.processWelcome,
    [S2C.JOIN]: this.processJoin,
    [S2C.LEAVE]: this.processLeave,
    [S2C.RESET]: this.processReset,
    [S2C.RENAME]: this.processRename,
    [S2C.PING]: this.processPing,
    [S2C.PING_TIME]: this.processPingTime,
    [S2C.CHAT]: this.processChat,
    [S2C.ACTIVE]: this.processActive,
    [S2C.ROUND_WAIT]: this.processRoundWait,
    [S2C.ROUND_INTERM]: this.processRoundInterm,
    [S2C.ROUND_START]: this.processRoundStart,
    [S2C.READY]: this.processReady,
    [S2C.END_ROUND]: this.processEndRound,
    [S2C.MOVE_CONFIRM]: this.processMoveConfirm,
    [S2C.MOVE_CONFIRM_FLAG0]: this.processMoveConfirmFlag0,
    [S2C.MOVE_CONFIRM_FLAG1]: this.processMoveConfirmFlag1,
    [S2C.MOVE_READY]: this.processMoveReady,
    [S2C.END_TURN]: this.processEndTurn,
    [S2C.PLAYER_ELIMINATE]: this.processEliminate,
    [S2C.PLAYER_PRIVATE_INFO_ROLE]: this.processPrivateInfoRole,
    [S2C.PLAYER_PRIVATE_INFO_POLICY_PRESIDENT]: this.processPrivateInfoPresident,
    [S2C.PLAYER_PRIVATE_INFO_POLICY_CHANCELLOR]: this.processPrivateInfoChancellor,
    [S2C.PLAYER_PRIVATE_INFO_INVESTIGATION]: this.processPrivateInfoInvestigate,
    [S2C.PLAYER_PRIVATE_INFO_POLICY_PEEK]: this.processPrivateInfoPeek,
  }

  protected processWelcomeMode (m: ByteReader): void {
    const flags0 = Number(m.getUint64())
    const flags1 = m.get()
    const flags2 = m.get()
    const flags3 = m.get()
    const flags4 = m.get()
    const flags5 = m.get()
    const flags6 = m.get()
    const flags7 = m.get()

    this.mode.optTurnTime = flags0
    this.mode.optBots = Math.min(flags1 & 7, 6) + 4
    this.mode.optTie = Math.min((flags1 >> 3) & 7, SecretHitlerModeTie.NUM)
    this.mode.optHitlerKnow = Math.min(flags2 & 7, 6) + 4
    this.mode.optLiberalDeck = flags5 + 1
    this.mode.optFascistDeck = flags6 + 1
    this.mode.optLiberalStart = Math.min(flags3 & 7, 4)
    this.mode.optFascistStart = Math.min((flags3 >> 3) & 7, 5)
    this.mode.optVetoUnlock = Math.min((flags2 >> 3) & 7, 6)
    this.mode.optHitlerElection = Math.min(flags4 & 7, 6)
    this.mode.optRelaxTermLimits = clamp((flags4 >> 3) & 15, 2, 10)

    this.mode.optSpecialSkip = !!(flags7 & (1 << 0))
    this.mode.optTrackerPersist = !!(flags7 & (1 << 1))
    this.mode.optReveal = !!(flags7 & (1 << 2))
    this.mode.optChaosPower = !!(flags7 & (1 << 3))
    this.mode.optSelfInvestigate = !!(flags7 & (1 << 4))
    this.mode.optSelfExecute = !!(flags7 & (1 << 5))

    this.myRole = SecretRole.Unknown
    this.localPlayer = undefined
  }

  protected processPlayerInfo (m: ByteReader, p: SecretHitlerPlayerInfo): void {
    const flags = m.get()
    p.investigated = !!(flags & (1 << 2))
    p.dead = !!(flags & (1 << 3))
    p.ready = !!(flags & (1 << 4))
    p.notHitler = false

    p.role = this.mode.optReveal && p.dead ? (flags & 3) + SecretRole.Liberal : SecretRole.Unknown
  }

  protected processDiscInfo (m: ByteReader, p: SecretHitlerDiscInfo): void {
    const flags = m.getUint64()
    p.duration = flags >> 2n
    p.role = this.mode.optReveal ? Number(flags & 3n) + SecretRole.Liberal : SecretRole.Unknown
  }

  protected processRoundStartInfo (): void {
    this.moveHistory = []
    this.myRole = SecretRole.Unknown
    this.localPlayer = this.localClient.active ? this.playerInfo.find((p) => p.owner === this.localClient.cn) : undefined

    this.resetGame()
  }

  protected processRoundInfo (m: ByteReader): void {
    this.moveHistory = []
    this.myRole = SecretRole.Unknown
    this.localPlayer = undefined

    if (this.roundState !== GameState.ACTIVE) {
      this.resetGame()
      return
    }

    const flags1 = m.get()
    const flags2 = m.get()

    this.gamePhase = flags1 >> 5
    this.turnNum = flags1 & 31
    this.chancellorIndex = m.getCN()
    this.initialPlayerCount = this.playersAlive = this.playerInfo.length
    this.enactedLiberal = flags2 >> 5
    this.enactedFascist = (flags2 >> 2) & 7
    this.electionTracker = flags2 & 3
    this.specialReturnIndex = m.getCN()
    this.lastPresidentIndex = m.getCN()
    this.lastChancellorIndex = m.getCN()
    this.deckIndex = m.get()
  }

  private resetGame (): void {
    this.gamePhase = GamePhase.NOMINATE
    this.turnNum = 0
    this.chancellorIndex = -1
    this.initialPlayerCount = this.playersAlive = this.playerInfo.length
    this.enactedLiberal = this.mode.optLiberalStart
    this.enactedFascist = this.mode.optFascistStart
    this.electionTracker = 0
    this.specialReturnIndex = -1
    this.lastPresidentIndex = -1
    this.lastChancellorIndex = -1
    this.deckIndex = 0
  }

  protected processMoveConfirm (m: ByteReader) {
    this.pendingMoveAck = m.getInt()
  }

  protected processMoveConfirmFlag0 () {
    this.pendingFlagAck = false
  }

  protected processMoveConfirmFlag1 () {
    this.pendingFlagAck = true
  }

  protected processMoveReady (m: ByteReader): void {
    const p = this.playerInfo[m.getCN()]

    if (this.gamePhase === GamePhase.ELECT) {
      p.ready = true
    }
  }

  protected processEndTurn (m: ByteReader): void {
    this.setTimer(this.mode.optTurnTime)

    if (this.gamePhase === GamePhase.END
      || this.gamePhase === GamePhase.END_POLICY
      || this.gamePhase === GamePhase.END_EARLY) {
      // TypeScript doesn't narrow types with this.gamePhase >= GamePhase.END
      return
    }

    this[([
      'processMoveNominate',
      'processMoveElect',
      'processMoveDiscard',
      'processMoveEnact',
      'processMoveVeto',
      'processMoveInvestigate',
      'processMoveSpecial',
      'processMoveExecute',
    ] as const)[this.gamePhase]](m)
  }

  private processMoveNominate (m: ByteReader): void {
    this.chancellorIndex = m.getCN()
    this.gamePhase = GamePhase.ELECT
    for (const p of this.playerInfo) {
      p.ready = p.owner < 0
    }

    const president = this.playerInfo[this.turnIndex]
    const chancellor = this.playerInfo[this.chancellorIndex]

    this.moveHistory.push({
      type: 'nominate',
      turn: this.turnNum,
      playerName: this.formatPlayerName(president, this.turnIndex),
      playerIsMe: president === this.localPlayer,
      targetName: this.formatPlayerName(chancellor, this.chancellorIndex),
      targetIsMe: chancellor === this.localPlayer,
    })
  }

  private processMoveElect (m: ByteReader): void {
    const flags = m.get()
    const result = flags & 3
    const passed = !!result
    const hitlerWin = result > 1

    const min = flags >> 2
    const max = this.playersAlive - min

    const votes: boolean[] = Array(this.playerInfo.length).fill(passed)

    for (let i = min; i; i--) {
      votes[m.getCN()] = !passed
    }

    const deciderIndex = max === min
      ? this.mode.optTie === SecretHitlerModeTie.PRESIDENT
        ? this.turnIndex
        : this.mode.optTie === SecretHitlerModeTie.CHANCELLOR
          ? this.chancellorIndex
          : -1
      : -1

    const voters = this.playerInfo
      .map((p, i) => !p.dead && {
        playerName: this.formatPlayerName(p),
        playerIsMe: p === this.localPlayer,
        vote: votes[i],
        decider: i === deciderIndex,
      })
      .filter((v): v is Exclude<typeof v, false> => v !== false)

    this.moveHistory.push({
      type: 'elect',
      passed,
      voters,
      max,
      min,
    })

    if (!passed) {
      return this.failGovernment(m)
    }

    this.lastPresidentIndex = this.turnIndex
    this.lastChancellorIndex = this.chancellorIndex

    if (hitlerWin) {
      this.gamePhase = GamePhase.END
      return
    }

    if (this.enactedFascist >= this.mode.optHitlerElection) {
      this.playerInfo[this.chancellorIndex].notHitler = true
    }
    this.gamePhase = GamePhase.LEGISLATIVE_DISCARD
  }

  private processMoveDiscard (): void {
    const president = this.playerInfo[this.turnIndex]
    const playerIsMe = president === this.localPlayer
    this.moveHistory.push({
      type: 'discard',
      playerName: this.formatPlayerName(president, this.turnIndex),
      playerIsMe,
      card: playerIsMe ? this.cards[this.pendingMoveAck] ? SecretRole.Fascist : SecretRole.Liberal : SecretRole.Unknown,
    })

    this.deckIndex++
    this.gamePhase = GamePhase.LEGISLATIVE_ENACT
  }

  private processMoveEnact (m: ByteReader): void {
    const requestVeto = this.enactedFascist >= this.mode.optVetoUnlock && !!m.get()

    const chancellor = this.playerInfo[this.chancellorIndex]
    const playerIsMe = chancellor === this.localPlayer
    this.moveHistory.push({
      type: 'enact',
      playerName: this.formatPlayerName(chancellor, this.chancellorIndex),
      playerIsMe,
      card: playerIsMe ? this.cards[1 - this.pendingMoveAck] ? SecretRole.Fascist : SecretRole.Liberal : SecretRole.Unknown,
      requestVeto,
    })

    this.deckIndex++
    if (requestVeto) {
      this.gamePhase = GamePhase.LEGISLATIVE_VETO
    } else {
      this.enactPolicy(m)
    }
  }

  private processMoveVeto (m: ByteReader): void {
    const ok = !!m.get()

    const president = this.playerInfo[this.turnIndex]
    this.moveHistory.push({
      type: 'veto',
      playerName: this.formatPlayerName(president, this.turnIndex),
      playerIsMe: president === this.localPlayer,
      ok,
    })

    if (ok) {
      this.consumeDeck(0)
      this.failGovernment(m)
    } else {
      this.enactPolicy(m)
    }
  }

  private consumeDeck (toEnact: number): void {
    this.deckIndex++
    if (this.deckIndex > this.cardsTotal - 3) {
      this.deckIndex = this.cardsEnacted + toEnact
    }
  }

  private failGovernment (m: ByteReader): void {
    if (++this.electionTracker === 3) {
      this.lastPresidentIndex = -1
      this.lastChancellorIndex = -1
      this.enactPolicy(m)
    } else {
      this.endGovernment()
    }
  }

  private enactPolicy (m: ByteReader): void {
    this.consumeDeck(1)

    const fascistPolicy = m.get()
    const trackerReachedThree = this.electionTracker === 3
    if (!this.mode.optTrackerPersist || trackerReachedThree) {
      this.electionTracker = 0
    }

    this.moveHistory.push({
      type: 'policy',
      policy: !!fascistPolicy,
      chaos: trackerReachedThree,
    })

    if (fascistPolicy) {
      if (++this.enactedFascist >= 6) {
        this.gamePhase = GamePhase.END_POLICY
        return
      }
    } else {
      if (++this.enactedLiberal >= 5) {
        this.gamePhase = GamePhase.END_POLICY
        return
      }
    }

    if (fascistPolicy && (this.mode.optChaosPower || !trackerReachedThree)) {
      switch (this.enactedFascist) {
        case 1:
          if (this.initialPlayerCount <= 8) {
            break
          }
          this.gamePhase = GamePhase.EXECUTIVE_INVESTIGATE
          return
        case 2:
          if (this.initialPlayerCount <= 6) {
            break
          }
          this.gamePhase = GamePhase.EXECUTIVE_INVESTIGATE
          return
        case 3:
          if (this.initialPlayerCount <= 6) {
            const president = this.playerInfo[this.turnIndex]
            this.moveHistory.push({
              type: 'peek',
              playerName: this.formatPlayerName(president, this.turnIndex),
              playerIsMe: president === this.localPlayer,
            })
            break
          }
          this.gamePhase = GamePhase.EXECUTIVE_SPECIAL
          return
        default:
          this.gamePhase = GamePhase.EXECUTIVE_EXECUTE
          return
      }
    }
    this.endGovernment()
  }

  private endGovernment (target = -1): void {
    if (target >= 0) {
      // Start Special Election
      if (!this.mode.optSpecialSkip) {
        this.specialReturnIndex = this.nextAlive(this.turnIndex)
      }
    } else if (this.specialReturnIndex >= 0) {
      // End Special Election
      target = this.specialReturnIndex
      this.specialReturnIndex = -1
    } else {
      // End and Start of Regular Election
      target = this.nextAlive(this.turnIndex)
    }
    this.turnIndex = target
    this.chancellorIndex = -1
    this.gamePhase = GamePhase.NOMINATE
    this.turnNum++
  }

  private processMoveInvestigate (m: ByteReader): void {
    const targetIndex = m.getCN()

    const president = this.playerInfo[this.turnIndex]
    const target = this.playerInfo[targetIndex]

    target.investigated = true

    this.moveHistory.push({
      type: 'investigate',
      playerName: this.formatPlayerName(president, this.turnIndex),
      playerIsMe: president === this.localPlayer,
      targetName: this.formatPlayerName(target, targetIndex),
      targetIsMe: target === this.localPlayer,
    })

    this.endGovernment()
  }

  private processMoveSpecial (m: ByteReader): void {
    const targetIndex = m.getCN()

    const president = this.playerInfo[this.turnIndex]
    const target = this.playerInfo[targetIndex]

    this.moveHistory.push({
      type: 'special',
      playerName: this.formatPlayerName(president, this.turnIndex),
      playerIsMe: president === this.localPlayer,
      targetName: this.formatPlayerName(target, targetIndex),
      targetIsMe: target === this.localPlayer,
    })

    this.endGovernment(targetIndex)
  }

  private processMoveExecute (m: ByteReader): void {
    const flags = m.get()

    const targetIndex = flags >> 2
    const roleBits = flags & 3
    const role = this.mode.optReveal || roleBits ? roleBits + SecretRole.Liberal : 0

    const president = this.playerInfo[this.turnIndex]
    const target = this.playerInfo[targetIndex]

    this.moveHistory.push({
      type: 'execute',
      playerName: this.formatPlayerName(president, this.turnIndex),
      playerIsMe: president === this.localPlayer,
      targetName: this.formatPlayerName(target, targetIndex),
      targetIsMe: target === this.localPlayer,
    })

    target.role ||= role
    target.dead = true
    this.playersAlive--
    if (targetIndex === this.specialReturnIndex) {
      this.specialReturnIndex = this.nextAlive(targetIndex)
    }

    if (role === SecretRole.Hitler) {
      this.gamePhase = GamePhase.END
    } else {
      target.notHitler = true
      this.endGovernment()
    }
  }

  private nextAlive (start = this.turnIndex): number {
    let i = start
    do {
      if (++i === this.playerInfo.length) {
        i = 0
      }
    } while (i !== start && this.playerInfo[i].dead)
    return i
  }

  protected processEndRound (m: ByteReader): void {
    if (this.gamePhase < GamePhase.END) {
      this.gamePhase = GamePhase.END_EARLY
    }

    const flags = m.getUint64()
    const duration = flags >> 2n
    const winner = Number(flags & 3n)
    const deckPolicies = m.get()
    const discardPolicies = m.get()

    const history: SecretHitlerGameHistory = {
      duration,
      turn: this.turnNum,
      winner: winner,
      players: [[], []],
      penalize: [],
      myRole: this.myRole,
    }

    for (const p of this.playerInfo) {
      const role = m.get() + SecretRole.Liberal
      p.role = role
      if (winner) {
        this.clients[p.owner]?.[role === winner ? 'addWin' : 'addLoss']()
      }

      history.players[role > SecretRole.Liberal ? 1 : 0].push({
        name: formatClientName(this.clients[p.owner], p.owner),
        isMe: p === this.localPlayer,
        role: p.role,
        duration,
      })
    }
    for (const d of this.playerDiscInfo) {
      const role = m.get() + SecretRole.Liberal
      d.role = role
      const historyPlayer: SecretHitlerGameHistoryPlayer = {
        name: d.ownerName,
        isMe: d.isMe,
        role,
        duration: d.duration,
        final: d.final,
      }
      if (d.penalize && d.isMe) {
        history.penalizeMe = true
      }
      (d.penalize ? history.penalize : history.players[role > SecretRole.Liberal ? 1 : 0]).push(historyPlayer)
    }

    const deckPeek = Math.min(this.cardsTotal - this.deckIndex, 8)
    const discardPeek = Math.min(this.deckIndex - this.cardsEnacted, 8)
    this.moveHistory.push({
      type: 'win',
      winner: winner,
      policy: this.gamePhase === GamePhase.END_POLICY,
      deck: Array.from({ length: deckPeek }, (_, i) => !!(deckPolicies & (1 << i))),
      discard: Array.from({ length: discardPeek }, (_, i) => !!(discardPolicies & (1 << i))),
    })

    this.updatePlayers()

    this.addHistory(history)
  }

  protected eliminatePlayer (m: ByteReader, d: SecretHitlerDiscInfo, pn: number, p: SecretHitlerPlayerInfo, c?: SecretHitlerClient): boolean {
    d.role = p.role
    d.duration = m.getUint64()

    const noPenalty = this.playerInfo.every((pl) => pl.owner < 0 || pl === p)
    if (!noPenalty) {
      if (c) {
        c.addLoss()
        this.updatePlayers()
      }
      d.penalize = true
    }
    if (!p.dead) {
      this.playersAlive--
    }
    d.final = noPenalty || !p.dead // game is expected to end early, but the server will send END_ROUND, so there is no need to set gamePhase to GamePhase.END_EARLY

    this.moveHistory.push({
      type: 'leave',
      playerName: d.ownerName,
      playerIsMe: d.isMe,
    })

    let nextPlayerNum = this.nextAlive(pn)
    if (nextPlayerNum > pn) nextPlayerNum--
    this.fixIndex('turnIndex', pn, nextPlayerNum)
    this.fixIndex('chancellorIndex', pn)
    this.fixIndex('specialReturnIndex', pn, nextPlayerNum)
    this.fixIndex('lastPresidentIndex', pn)
    this.fixIndex('lastChancellorIndex', pn)

    return false
  }

  private fixIndex (member: 'turnIndex' | 'chancellorIndex' | 'specialReturnIndex' | 'lastPresidentIndex' | 'lastChancellorIndex', pn: number, replacement = -1): void {
    if (this[member] > pn) {
      this[member]--
    } else if (this[member] === pn) {
      this[member] = replacement
    }
  }

  private processPrivateInfoRole (m: ByteReader): void {
    if ((this.myRole = m.get() + SecretRole.Liberal) === SecretRole.Fascist) {
      for (const p of this.playerInfo) {
        p.role = SecretRole.Liberal
      }

      const hitler = this.playerInfo[m.getCN()]
      hitler.role = SecretRole.Hitler
      if (hitler.owner === this.localClient.cn) {
        this.myRole = SecretRole.Hitler
      }

      let ordinaryFascists = (this.playerInfo.length - 3) >> 1
      while (ordinaryFascists--) {
        this.playerInfo[m.getCN()].role = SecretRole.Fascist
      }
    }
    this.localPlayer!.role = this.myRole

    this.moveHistory.push({
      type: 'role',
      role: this.myRole,
    })
  }

  private processPrivateInfoPresident (m: ByteReader): void {
    const flags = m.get()
    const cards = [!!(flags & 1), !!(flags & 2), !!(flags & 4)] as const

    this.cards = cards
    this.moveHistory.push({
      type: 'president',
      cards,
    })
  }

  private processPrivateInfoChancellor (m: ByteReader): void {
    const flags = m.get()
    const cards = [!!(flags & 1), !!(flags & 2)] as const

    this.cards = cards
    this.moveHistory.push({
      type: 'chancellor',
      cards,
      give: this.playerInfo[this.turnIndex] === this.localPlayer,
    })
  }

  private processPrivateInfoInvestigate (m: ByteReader): void {
    const flags = m.get()

    const targetIndex = flags >> 1
    const team = !!(flags & 1)

    const target = this.playerInfo[targetIndex]

    this.moveHistory.push({
      type: 'investigateResult',
      playerName: this.formatPlayerName(target, targetIndex),
      playerIsMe: target === this.localPlayer,
      team,
      notHitler: target.notHitler,
    })
  }

  private processPrivateInfoPeek (m: ByteReader): void {
    const flags = m.get()
    const cards = [!!(flags & 1), !!(flags & 2), !!(flags & 4)] as const

    setTimeout(() => {
      this.moveHistory.push({
        type: 'peekResult',
        cards,
      })
    }, 1)
  }

  canTarget (p: SecretHitlerPlayerInfo, i: number): boolean {
    if (p.dead) return false
    switch (this.gamePhase) {
      case GamePhase.NOMINATE:
        return i !== this.turnIndex
          && i !== this.lastChancellorIndex
          && (this.playersAlive <= this.mode.optRelaxTermLimits || i !== this.lastPresidentIndex)
      case GamePhase.EXECUTIVE_INVESTIGATE:
        return !p.investigated && (this.mode.optSelfInvestigate || i !== this.turnIndex)
      case GamePhase.EXECUTIVE_SPECIAL:
        return i !== this.turnIndex
      case GamePhase.EXECUTIVE_EXECUTE:
        return this.mode.optSelfExecute || i !== this.turnIndex
    }
    return false
  }

  protected override readonly playersSortProps = [
    (p: SecretHitlerClient) => p.score,
    (p: SecretHitlerClient) => p.wins,
    (p: SecretHitlerClient) => p.streak,
  ]
}

export const enum GamePhase {
  NOMINATE,
  ELECT,
  LEGISLATIVE_DISCARD,
  LEGISLATIVE_ENACT,
  LEGISLATIVE_VETO,
  EXECUTIVE_INVESTIGATE,
  EXECUTIVE_SPECIAL,
  EXECUTIVE_EXECUTE,
  END,
  END_POLICY,
  END_EARLY,
}

export const enum SecretRole {
  Unknown,
  Liberal,
  Fascist,
  Hitler,
}

type Policy = boolean // false = Liberal, true = Fascist

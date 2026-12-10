import { getDefaultOptions, type GamemodeFromOptions } from '@gmc/RoomOption'

const optTieVoteLabels = [
  'Nein',
  'Ja',
  'President',
  'Chancellor',
  'Random',
]

export const roomCreateOptions = [
  ['optTurnTime', 'i', 30000, 'Turn Time / ms', 'duration of each turn, in milliseconds', 5000, 300000],
  ['optBotFill', 'i', 5, 'Bot Fill', '4 = no bots', 4, 10],
  ['optSpecialSkip', 'b', false, 'Special Election Skip', 'skip over Presidential Candidates without returning'],
  ['optTrackerPersist', 'b', false, 'Election Tracker Persist', '(favors Fascist)'],
  ['optReveal', 'b', false, 'Reveal Executed Player Role', '(favors Liberal)'],
  ['optChaosPower', 'b', false, 'Chaos Power', '(favors Fascist) President performs Executive Action even if Election Tracker reaches 3'],
  ['optTie', 'e', 0, 'Tied Vote', '(Nein favors Liberal)', optTieVoteLabels],
  ['optHitlerKnow', 'i', 6, 'Hitler Knowledge Max Players', '(higher favors Fascist) when Hitler knows roles', 4, 10],
  ['optLiberalDeck', 'i', 6, 'Liberal Deck Policies', '(higher favors Liberal)', 1, 256],
  ['optFascistDeck', 'i', 11, 'Fascist Deck Policies', '(higher favors Fascist)', 1, 256],
  ['optLiberalStart', 'i', 0, 'Liberal Starting Policies', '(higher favors Liberal)', 0, 4],
  ['optFascistStart', 'i', 0, 'Fascist Starting Policies', '(higher favors Fascist)', 0, 5],
  ['optVetoUnlock', 'i', 5, 'Veto Unlock Policies', '(higher favors Fascist) Veto unlocks at this many Fascist policies', 0, 6],
  ['optHitlerElection', 'i', 3, 'Hitler Election Win Policies', '(higher favors Liberal) when Fascists can win by electing Hitler Chancellor', 0, 6],
  ['optRelaxTermLimits', 'i', 5, 'Relax Term Limits Max Alive', '(higher favors Liberal) when to remove Presidential term limit', 2, 10],
  ['optSelfInvestigate', 'b', true, 'President Can Investigate Self', ''],
  ['optSelfExecute', 'b', true, 'President Can Execute Self', ''],
] as const

export type SecretHitlerMode = GamemodeFromOptions<typeof roomCreateOptions>

export function defaultMode (): SecretHitlerMode {
  return getDefaultOptions(roomCreateOptions)
}

export function getGameModeString (mode: SecretHitlerMode): string {
  return `${mode.optTurnTime / 1000}s turn`
    + `, ${mode.optBotFill < 5 ? 'no bots' : `bots fill to ${mode.optBotFill}`}`
    + `, ${mode.optSpecialSkip ? '' : 'no'} skip`
    + `, ${mode.optTrackerPersist ? '' : 'no'} persist`
    + `, ${mode.optReveal ? '' : 'no'} reveal`
    + `, ${mode.optChaosPower ? '' : 'no'} chaos`
    + `, ${optTieVoteLabels[mode.optTie]} tie`
    + `, ${mode.optHitlerKnow} know`
    + `, ${mode.optLiberalDeck}L/${mode.optFascistDeck}F deck`
    + `, ${mode.optLiberalStart}L/${mode.optFascistStart}F start`
    + `, ${mode.optVetoUnlock} unlock`
    + `, ${mode.optHitlerElection} win`
    + `, ${mode.optRelaxTermLimits} relax`
    + `, ${mode.optSelfInvestigate ? '' : 'no'} self-investigate`
    + `, ${mode.optSelfExecute ? '' : 'no'} self-execute`
}

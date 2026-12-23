import { getDefaultOptions, type GamemodeFromOptions } from '@gmc/RoomOption'

export const roomCreateOptions = [
  ['optTurnTime', 'i', 20000, 'Turn Time / ms', 'duration of each turn, in milliseconds', 5000, 60000],
  ['optBots', 'i', 2, 'Bot Fill', '1 = no bots', 1, 47],
  ['optDecks', 'i', 1, 'Decks', 'number of decks to use', 1, 3],
] as const

export type DiscardMode = GamemodeFromOptions<typeof roomCreateOptions>

export function defaultMode (): DiscardMode {
  return getDefaultOptions(roomCreateOptions)
}

export function getGameModeString ({ optDecks, optTurnTime, optBots }: DiscardMode): string {
  return `${optDecks} deck${optDecks === 1 ? '' : 's'}, ${optTurnTime} ms, ${optBots < 2 ? 'no' : optBots} bot fill`
}

export function playerColor (isMe: boolean): string {
  return isMe ? 'primary' : 'secondary'
}

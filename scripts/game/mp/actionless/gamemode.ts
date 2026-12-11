import { getDefaultOptions, type GamemodeFromOptions } from '@gmc/RoomOption'

export const roomCreateOptions = [
  ['optBots', 'i', 8, 'Bot Fill', 'bots fill to reach player count', 0, 125],
  ['optIndependent', 'b', false, 'Independent', 'players or teams win/lose independently of each other'],
  ['optTeams', 'i', 0, 'Teams', 'number of teams players are randomly assigned to every game', 0, 45],
] as const

export type ActionlessMode = GamemodeFromOptions<typeof roomCreateOptions>

export function defaultMode (): ActionlessMode {
  return getDefaultOptions(roomCreateOptions)
}

export function getGameModeString ({ optBots, optIndependent, optTeams }: ActionlessMode): string {
  return `${optIndependent ? 'Independent' : 'One-Winner'} ${optTeams ? optTeams + ' Teams' : 'FFA'}, ${optBots} bot fill`
}

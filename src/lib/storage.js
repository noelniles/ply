const GAMES_KEY = 'ply-games'

export function saveGame(gameData) {
  const games = getGames()
  games.push({
    ...gameData,
    id: crypto.randomUUID(),
    savedAt: Date.now(),
  })
  localStorage.setItem(GAMES_KEY, JSON.stringify(games))
}

export function getGames() {
  const stored = localStorage.getItem(GAMES_KEY)
  return stored ? JSON.parse(stored) : []
}

export function deleteGame(id) {
  const games = getGames().filter((g) => g.id !== id)
  localStorage.setItem(GAMES_KEY, JSON.stringify(games))
}

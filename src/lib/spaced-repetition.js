const STORAGE_KEY = 'ply-opening-repertoire'

// SM-2 algorithm for spaced repetition
export function calculateNextReview(card, quality) {
  // quality: 0-5 (0 = complete failure, 5 = perfect)
  let { easeFactor, interval, repetitions } = card

  if (quality < 3) {
    repetitions = 0
    interval = 1
  } else {
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * easeFactor)
    }
    repetitions += 1
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  )

  const nextReview = Date.now() + interval * 24 * 60 * 60 * 1000

  return {
    ...card,
    easeFactor,
    interval,
    repetitions,
    nextReview,
    lastReview: Date.now(),
  }
}

export function createCard(position, expectedMove, line, color) {
  return {
    id: `${position}-${expectedMove}`,
    position, // FEN
    expectedMove, // SAN notation
    line, // full line leading to this position
    color, // 'w' or 'b'
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: Date.now(),
    lastReview: null,
    createdAt: Date.now(),
  }
}

export function getRepertoire() {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : { cards: [], lines: [] }
}

export function saveRepertoire(repertoire) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(repertoire))
}

export function getDueCards(repertoire) {
  const now = Date.now()
  return repertoire.cards
    .filter((card) => card.nextReview <= now)
    .sort((a, b) => a.nextReview - b.nextReview)
}

export function addLine(moves, color, name) {
  const repertoire = getRepertoire()
  const { Chess } = require('chess.js')
  const game = new Chess()
  const cards = []

  for (let i = 0; i < moves.length; i++) {
    const move = moves[i]
    const position = game.fen()

    // Only create cards for positions where it's our turn
    const isOurTurn = game.turn() === color
    if (isOurTurn) {
      const existingCard = repertoire.cards.find(
        (c) => c.position === position && c.expectedMove === move
      )
      if (!existingCard) {
        cards.push(createCard(position, move, moves.slice(0, i + 1), color))
      }
    }

    game.move(move)
  }

  repertoire.cards.push(...cards)
  repertoire.lines.push({ name, moves, color, createdAt: Date.now() })
  saveRepertoire(repertoire)
  return cards
}

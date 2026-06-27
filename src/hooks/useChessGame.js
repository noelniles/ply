import { useState, useCallback } from 'react'
import { Chess } from 'chess.js'

export function useChessGame(initialFen) {
  const [game, setGame] = useState(() => new Chess(initialFen))
  const [history, setHistory] = useState([])

  const makeMove = useCallback((move) => {
    const gameCopy = new Chess(game.fen())
    const result = gameCopy.move(move)
    if (result) {
      setGame(gameCopy)
      setHistory((prev) => [...prev, result])
      return result
    }
    return null
  }, [game])

  const reset = useCallback((fen) => {
    const newGame = new Chess(fen)
    setGame(newGame)
    setHistory([])
  }, [])

  const undo = useCallback(() => {
    const gameCopy = new Chess(game.fen())
    const move = gameCopy.undo()
    if (move) {
      setGame(gameCopy)
      setHistory((prev) => prev.slice(0, -1))
      return move
    }
    return null
  }, [game])

  const loadPgn = useCallback((pgn) => {
    const gameCopy = new Chess()
    gameCopy.loadPgn(pgn)
    setGame(gameCopy)
    setHistory(gameCopy.history({ verbose: true }))
  }, [])

  return {
    game,
    history,
    makeMove,
    reset,
    undo,
    loadPgn,
    isGameOver: game.isGameOver(),
    isCheck: game.isCheck(),
    isCheckmate: game.isCheckmate(),
    isDraw: game.isDraw(),
    turn: game.turn(),
    fen: game.fen(),
  }
}

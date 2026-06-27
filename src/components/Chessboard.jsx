import { useState, useMemo } from 'react'

const PIECE_NAMES = {
  wp: 'wP', wn: 'wN', wb: 'wB', wr: 'wR', wq: 'wQ', wk: 'wK',
  bp: 'bP', bn: 'bN', bb: 'bB', br: 'bR', bq: 'bQ', bk: 'bK',
}

const CDN = 'https://cdn.jsdelivr.net/gh/lichess-org/lila@master/public/piece/cburnett'

function pieceToKey(piece) {
  if (!piece) return null
  return piece.color + piece.type
}

function pieceImgUrl(pieceKey) {
  if (!pieceKey) return null
  return `${CDN}/${PIECE_NAMES[pieceKey]}.svg`
}

function Chessboard({ game, onMove, flipped = false, blindfold = false }) {
  const [selected, setSelected] = useState(null)
  const [dragFrom, setDragFrom] = useState(null)

  const board = game.board()
  const legalMoves = useMemo(() => game.moves({ verbose: true }), [game.fen()])

  const files = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]
  const ranks = flipped ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0]

  const highlightedSquares = useMemo(() => {
    if (!selected) return new Set()
    return new Set(
      legalMoves
        .filter((m) => m.from === selected)
        .map((m) => m.to)
    )
  }, [selected, legalMoves])

  const lastMove = useMemo(() => {
    const history = game.history({ verbose: true })
    if (history.length === 0) return null
    return history[history.length - 1]
  }, [game.fen()])

  function handleSquareClick(square) {
    if (selected) {
      if (highlightedSquares.has(square)) {
        const move = { from: selected, to: square }
        // Check for promotion
        const piece = game.get(selected)
        if (piece && piece.type === 'p') {
          const rank = square[1]
          if ((piece.color === 'w' && rank === '8') || (piece.color === 'b' && rank === '1')) {
            move.promotion = 'q'
          }
        }
        onMove(move)
      }
      setSelected(null)
    } else {
      const piece = game.get(square)
      if (piece && piece.color === game.turn()) {
        setSelected(square)
      }
    }
  }

  function squareFromCoords(rank, file) {
    return String.fromCharCode(97 + file) + (rank + 1)
  }

  const isInCheck = game.isCheck()
  const kingSquare = useMemo(() => {
    if (!isInCheck) return null
    const turn = game.turn()
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const piece = board[r][f]
        if (piece && piece.type === 'k' && piece.color === turn) {
          return squareFromCoords(7 - r, f)
        }
      }
    }
    return null
  }, [isInCheck, game.fen()])

  return (
    <div className="aspect-square w-full max-w-[min(90vw,500px)] mx-auto select-none">
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full rounded-lg overflow-hidden shadow-2xl border border-slate-600">
        {ranks.map((rank) =>
          files.map((file) => {
            const square = squareFromCoords(rank, file)
            const piece = board[7 - rank][file]
            const pieceKey = pieceToKey(piece)
            const isLight = (rank + file) % 2 === 1
            const isSelected = selected === square
            const isHighlighted = highlightedSquares.has(square)
            const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square)
            const isCheck = kingSquare === square

            let bgColor = isLight ? 'bg-amber-100' : 'bg-amber-800'
            if (isSelected) bgColor = 'bg-emerald-400'
            else if (isLastMove) bgColor = isLight ? 'bg-yellow-200' : 'bg-yellow-600'
            if (isCheck) bgColor = 'bg-red-400'

            return (
              <div
                key={square}
                className={`relative flex items-center justify-center ${bgColor} cursor-pointer transition-colors`}
                onClick={() => handleSquareClick(square)}
              >
                {/* Coordinate labels */}
                {file === (flipped ? 7 : 0) && (
                  <span className={`absolute top-0.5 left-0.5 text-[9px] font-bold ${isLight ? 'text-amber-800' : 'text-amber-100'} opacity-70`}>
                    {rank + 1}
                  </span>
                )}
                {rank === (flipped ? 7 : 0) && (
                  <span className={`absolute bottom-0.5 right-0.5 text-[9px] font-bold ${isLight ? 'text-amber-800' : 'text-amber-100'} opacity-70`}>
                    {String.fromCharCode(97 + file)}
                  </span>
                )}

                {/* Legal move indicator */}
                {isHighlighted && !piece && (
                  <div className="w-3 h-3 rounded-full bg-black/20" />
                )}
                {isHighlighted && piece && (
                  <div className="absolute inset-0 border-4 border-black/25 rounded-sm" />
                )}

                {/* Piece */}
                {pieceKey && !blindfold && (
                  <img
                    src={pieceImgUrl(pieceKey)}
                    alt={pieceKey}
                    className="w-[80%] h-[80%] pointer-events-none drop-shadow-sm"
                    draggable={false}
                  />
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Chessboard

import { useState, useEffect, useCallback } from 'react'
import { Chess } from 'chess.js'
import Chessboard from '../components/Chessboard'
import { useChessGame } from '../hooks/useChessGame'
import {
  getRepertoire,
  saveRepertoire,
  getDueCards,
  calculateNextReview,
  createCard,
} from '../lib/spaced-repetition'
import { BookOpen, Plus, Brain, CheckCircle, XCircle } from 'lucide-react'

function Train() {
  const [view, setView] = useState('menu') // menu, review, add
  const [repertoire, setRepertoire] = useState(getRepertoire())
  const [dueCards, setDueCards] = useState([])
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [feedback, setFeedback] = useState(null) // null, 'correct', 'wrong'
  const [addInput, setAddInput] = useState('')
  const [addColor, setAddColor] = useState('w')
  const [addName, setAddName] = useState('')
  const { game, makeMove, reset } = useChessGame()

  useEffect(() => {
    const due = getDueCards(repertoire)
    setDueCards(due)
  }, [repertoire])

  const currentCard = dueCards[currentCardIndex]

  const startReview = () => {
    if (dueCards.length === 0) return
    setCurrentCardIndex(0)
    setFeedback(null)
    if (dueCards[0]) {
      reset(dueCards[0].position)
    }
    setView('review')
  }

  const handleTrainingMove = useCallback((move) => {
    if (!currentCard || feedback) return

    const gameCopy = new Chess(currentCard.position)
    const result = gameCopy.move(move)

    if (!result) return

    if (result.san === currentCard.expectedMove) {
      setFeedback('correct')
      makeMove(move)
      // Update card with good rating
      const updated = calculateNextReview(currentCard, 4)
      updateCard(updated)
    } else {
      setFeedback('wrong')
      // Show the correct move
      setTimeout(() => {
        const correctMove = gameCopy.fen() // reset
        reset(currentCard.position)
        const g = new Chess(currentCard.position)
        g.move(currentCard.expectedMove)
        // We'll just show feedback
      }, 500)
      const updated = calculateNextReview(currentCard, 1)
      updateCard(updated)
    }
  }, [currentCard, feedback, makeMove, reset])

  const updateCard = (updatedCard) => {
    const newRepertoire = {
      ...repertoire,
      cards: repertoire.cards.map((c) =>
        c.id === updatedCard.id ? updatedCard : c
      ),
    }
    setRepertoire(newRepertoire)
    saveRepertoire(newRepertoire)
  }

  const nextCard = () => {
    setFeedback(null)
    const next = currentCardIndex + 1
    if (next >= dueCards.length) {
      setView('menu')
      setCurrentCardIndex(0)
    } else {
      setCurrentCardIndex(next)
      reset(dueCards[next].position)
    }
  }

  const handleAddLine = () => {
    if (!addInput.trim()) return

    const moves = addInput.trim().split(/\s+/).filter((m) => !m.match(/^\d+\./))
    const game = new Chess()
    const cards = []

    for (let i = 0; i < moves.length; i++) {
      const position = game.fen()
      const isOurTurn = game.turn() === addColor

      if (isOurTurn) {
        const existing = repertoire.cards.find(
          (c) => c.position === position && c.expectedMove === moves[i]
        )
        if (!existing) {
          cards.push(createCard(position, moves[i], moves.slice(0, i + 1), addColor))
        }
      }

      const result = game.move(moves[i])
      if (!result) {
        alert(`Invalid move: ${moves[i]} at position ${i + 1}`)
        return
      }
    }

    const newRepertoire = {
      cards: [...repertoire.cards, ...cards],
      lines: [...repertoire.lines, { name: addName || 'Unnamed', moves, color: addColor, createdAt: Date.now() }],
    }
    setRepertoire(newRepertoire)
    saveRepertoire(newRepertoire)
    setAddInput('')
    setAddName('')
    setView('menu')
  }

  if (view === 'review' && currentCard) {
    return (
      <div className="flex flex-col items-center gap-4 pt-4">
        <div className="flex items-center justify-between w-full max-w-[500px]">
          <span className="text-sm text-slate-400">
            Card {currentCardIndex + 1} / {dueCards.length}
          </span>
          <span className="text-sm text-slate-400">
            {currentCard.line?.slice(0, -1).join(' ') || 'Find the move'}
          </span>
        </div>

        <Chessboard
          game={game}
          onMove={handleTrainingMove}
          flipped={currentCard.color === 'b'}
        />

        {feedback && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            feedback === 'correct' ? 'bg-emerald-900/50 text-emerald-300' : 'bg-red-900/50 text-red-300'
          }`}>
            {feedback === 'correct' ? <CheckCircle size={16} /> : <XCircle size={16} />}
            {feedback === 'correct' ? 'Correct!' : `Expected: ${currentCard.expectedMove}`}
          </div>
        )}

        {feedback && (
          <button
            onClick={nextCard}
            className="px-6 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-medium transition-colors"
          >
            {currentCardIndex + 1 >= dueCards.length ? 'Done' : 'Next'}
          </button>
        )}
      </div>
    )
  }

  if (view === 'add') {
    return (
      <div className="flex flex-col items-center gap-4 pt-8 w-full max-w-sm mx-auto">
        <h2 className="text-xl font-bold">Add Opening Line</h2>

        <input
          type="text"
          value={addName}
          onChange={(e) => setAddName(e.target.value)}
          placeholder="Line name (e.g. Sicilian Najdorf)"
          className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50"
        />

        <textarea
          value={addInput}
          onChange={(e) => setAddInput(e.target.value)}
          placeholder="Enter moves (e.g. e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6)"
          rows={4}
          className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50 resize-none"
        />

        <div className="flex gap-3 w-full">
          <button
            onClick={() => setAddColor('w')}
            className={`flex-1 p-3 rounded-xl border font-medium transition-all ${
              addColor === 'w'
                ? 'bg-white text-slate-900 border-white'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            White
          </button>
          <button
            onClick={() => setAddColor('b')}
            className={`flex-1 p-3 rounded-xl border font-medium transition-all ${
              addColor === 'b'
                ? 'bg-slate-900 text-white border-white'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            Black
          </button>
        </div>

        <div className="flex gap-3 w-full">
          <button
            onClick={() => setView('menu')}
            className="flex-1 p-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleAddLine}
            className="flex-1 p-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-medium transition-all"
          >
            Add Line
          </button>
        </div>
      </div>
    )
  }

  // Menu
  return (
    <div className="flex flex-col items-center gap-6 pt-8">
      <h1 className="text-2xl font-bold">Opening Trainer</h1>

      <div className="grid gap-3 w-full max-w-sm">
        <button
          onClick={startReview}
          disabled={dueCards.length === 0}
          className="flex items-center gap-4 p-5 rounded-xl bg-slate-800 border border-slate-700 hover:border-emerald-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Brain size={24} />
          </div>
          <div className="text-left">
            <h2 className="text-lg font-semibold text-white">Review</h2>
            <p className="text-sm text-slate-400">
              {dueCards.length} card{dueCards.length !== 1 ? 's' : ''} due
            </p>
          </div>
        </button>

        <button
          onClick={() => setView('add')}
          className="flex items-center gap-4 p-5 rounded-xl bg-slate-800 border border-slate-700 hover:border-amber-500/50 transition-all group"
        >
          <div className="p-3 rounded-lg bg-amber-500/10 text-amber-400">
            <Plus size={24} />
          </div>
          <div className="text-left">
            <h2 className="text-lg font-semibold text-white">Add Line</h2>
            <p className="text-sm text-slate-400">Add to your repertoire</p>
          </div>
        </button>
      </div>

      {/* Repertoire summary */}
      {repertoire.lines.length > 0 && (
        <div className="w-full max-w-sm">
          <h3 className="text-sm font-medium text-slate-400 mb-2">Your Repertoire</h3>
          <div className="flex flex-col gap-2">
            {repertoire.lines.map((line, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <BookOpen size={14} className="text-slate-500" />
                <span className="text-sm text-slate-300">{line.name}</span>
                <span className="ml-auto text-xs text-slate-500">
                  {line.color === 'w' ? 'White' : 'Black'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Train

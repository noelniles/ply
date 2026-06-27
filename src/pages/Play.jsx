import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import Chessboard from '../components/Chessboard'
import { useChessGame } from '../hooks/useChessGame'
import { usePeer } from '../hooks/usePeer'
import { saveGame } from '../lib/storage'
import { Copy, Check, RotateCcw, Flag, Link } from 'lucide-react'

function Play() {
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState(null) // null, 'local', 'online'
  const [roomId, setRoomId] = useState('')
  const [myColor, setMyColor] = useState('w')
  const [copied, setCopied] = useState(false)
  const { game, history, makeMove, reset, undo, isGameOver, isCheckmate, isDraw, turn } = useChessGame()
  const peer = usePeer()

  // Auto-join if ?room= is in URL
  useEffect(() => {
    const room = searchParams.get('room')
    if (room && !mode) {
      setRoomId(room)
      setMyColor('b')
      peer.join(room)
      setMode('online')
    }
  }, [searchParams])

  // Handle incoming moves from peer
  useEffect(() => {
    peer.onMove((move) => {
      makeMove(move)
    })
  }, [peer, makeMove])

  const handleMove = useCallback((move) => {
    if (mode === 'online' && turn !== myColor) return
    const result = makeMove(move)
    if (result && mode === 'online') {
      peer.sendMove(move)
    }
  }, [mode, turn, myColor, makeMove, peer])

  const createRoom = () => {
    const id = Math.random().toString(36).slice(2, 8)
    setRoomId(id)
    setMyColor('w')
    peer.join(id)
    setMode('online')
  }

  const joinRoom = () => {
    if (!roomId.trim()) return
    setMyColor('b')
    peer.join(roomId.trim())
    setMode('online')
  }

  const copyRoomId = () => {
    const url = `${window.location.origin}/play?room=${roomId}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleResign = () => {
    if (history.length > 0) {
      saveGame({
        pgn: game.pgn(),
        result: mode === 'online' ? (myColor === 'w' ? '0-1' : '1-0') : '*',
        mode,
      })
    }
    setMode(null)
    reset()
  }

  // Mode selection
  if (!mode) {
    return (
      <div className="flex flex-col items-center gap-6 pt-8">
        <h1 className="text-2xl font-bold">Play Chess</h1>

        <div className="flex flex-col gap-3 w-full max-w-sm">
          <button
            onClick={() => setMode('local')}
            className="p-4 rounded-xl bg-slate-800 border border-slate-700 hover:border-amber-500/50 text-white font-medium transition-all"
          >
            Play Locally (same device)
          </button>

          <div className="border-t border-slate-700 my-2" />

          <button
            onClick={createRoom}
            className="p-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-medium transition-all"
          >
            Create Online Game
          </button>

          <div className="flex gap-2">
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Enter room code..."
              className="flex-1 p-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50"
            />
            <button
              onClick={joinRoom}
              className="px-5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-medium transition-all"
            >
              Join
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Game view
  const statusText = isGameOver
    ? isCheckmate
      ? `Checkmate! ${turn === 'w' ? 'Black' : 'White'} wins`
      : 'Draw'
    : mode === 'online'
      ? peer.connected
        ? turn === myColor ? 'Your turn' : "Opponent's turn"
        : 'Waiting for opponent...'
      : `${turn === 'w' ? 'White' : 'Black'} to move`

  return (
    <div className="flex flex-col items-center gap-4 pt-4">
      {/* Status bar */}
      <div className="flex items-center justify-between w-full max-w-[500px]">
        <span className="text-sm text-slate-300">{statusText}</span>
        {mode === 'online' && roomId && (
          <button
            onClick={copyRoomId}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors bg-slate-700/50 px-2.5 py-1 rounded-md"
          >
            {copied ? <Check size={12} /> : <Link size={12} />}
            {copied ? 'Link copied!' : `Room: ${roomId}`}
          </button>
        )}
      </div>

      {/* Board */}
      <Chessboard
        game={game}
        onMove={handleMove}
        flipped={myColor === 'b'}
      />

      {/* Controls */}
      <div className="flex gap-3">
        {mode === 'local' && (
          <button
            onClick={undo}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw size={14} />
            Undo
          </button>
        )}
        <button
          onClick={handleResign}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-slate-300 hover:text-white transition-colors"
        >
          <Flag size={14} />
          {isGameOver ? 'New Game' : 'Resign'}
        </button>
        {isGameOver && (
          <button
            onClick={() => reset()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-sm text-white transition-colors"
          >
            <RotateCcw size={14} />
            Rematch
          </button>
        )}
      </div>
    </div>
  )
}

export default Play

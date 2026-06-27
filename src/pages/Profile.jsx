import { useState, useEffect } from 'react'
import { getOrCreateIdentity, updateIdentity } from '../lib/identity'
import { getGames } from '../lib/storage'
import { getRepertoire } from '../lib/spaced-repetition'
import { Copy, Check, Edit3, Save } from 'lucide-react'

function Profile() {
  const [identity, setIdentity] = useState(null)
  const [editing, setEditing] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [copied, setCopied] = useState(false)
  const [games, setGames] = useState([])
  const [repertoire, setRepertoire] = useState({ cards: [], lines: [] })

  useEffect(() => {
    getOrCreateIdentity().then((id) => {
      setIdentity(id)
      setNameInput(id.displayName)
    })
    setGames(getGames())
    setRepertoire(getRepertoire())
  }, [])

  const copyId = () => {
    if (identity) {
      navigator.clipboard.writeText(identity.id)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const saveName = () => {
    if (nameInput.trim()) {
      const updated = updateIdentity({ displayName: nameInput.trim() })
      setIdentity(updated)
      setEditing(false)
    }
  }

  if (!identity) {
    return (
      <div className="flex items-center justify-center pt-20">
        <span className="text-slate-400">Loading...</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 pt-8">
      <div className="flex flex-col items-center gap-3">
        {/* Avatar placeholder */}
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-2xl font-bold text-white">
          {identity.displayName[0].toUpperCase()}
        </div>

        {/* Name */}
        {editing ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-600 text-white text-center focus:outline-none focus:border-amber-500"
              onKeyDown={(e) => e.key === 'Enter' && saveName()}
            />
            <button onClick={saveName} className="text-amber-400 hover:text-amber-300">
              <Save size={16} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">{identity.displayName}</h1>
            <button onClick={() => setEditing(true)} className="text-slate-500 hover:text-slate-300">
              <Edit3 size={14} />
            </button>
          </div>
        )}

        {/* ID */}
        <button
          onClick={copyId}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 font-mono transition-colors"
        >
          {copied ? <Check size={10} /> : <Copy size={10} />}
          {identity.id}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
        <div className="flex flex-col items-center p-4 rounded-xl bg-slate-800 border border-slate-700">
          <span className="text-2xl font-bold text-white">{identity.rating}</span>
          <span className="text-xs text-slate-400">Rating</span>
        </div>
        <div className="flex flex-col items-center p-4 rounded-xl bg-slate-800 border border-slate-700">
          <span className="text-2xl font-bold text-white">{games.length}</span>
          <span className="text-xs text-slate-400">Games</span>
        </div>
        <div className="flex flex-col items-center p-4 rounded-xl bg-slate-800 border border-slate-700">
          <span className="text-2xl font-bold text-white">{repertoire.cards.length}</span>
          <span className="text-xs text-slate-400">Cards</span>
        </div>
      </div>

      {/* Info */}
      <div className="w-full max-w-sm p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
        <h3 className="text-sm font-medium text-slate-400 mb-2">About Your Identity</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Your identity is a cryptographic keypair stored locally on this device.
          Your rating and game history are portable — no account or server needed.
          Share your ID with friends to verify your games.
        </p>
      </div>

      {/* Recent games */}
      {games.length > 0 && (
        <div className="w-full max-w-sm">
          <h3 className="text-sm font-medium text-slate-400 mb-2">Recent Games</h3>
          <div className="flex flex-col gap-2">
            {games.slice(-5).reverse().map((g) => (
              <div key={g.id} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 text-sm text-slate-300">
                <span className="text-slate-500 text-xs">
                  {new Date(g.savedAt).toLocaleDateString()}
                </span>
                {' · '}
                {g.result || '*'}
                {' · '}
                {g.mode}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile

import { Link } from 'react-router-dom'
import { Swords, GraduationCap, Wifi, WifiOff } from 'lucide-react'

function Home() {
  return (
    <div className="flex flex-col items-center gap-8 pt-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white tracking-tight">
          Ply
        </h1>
        <p className="text-slate-400 mt-2">
          Decentralized chess — train & play peer-to-peer
        </p>
      </div>

      <div className="grid gap-4 w-full max-w-sm">
        <Link
          to="/play"
          className="flex items-center gap-4 p-5 rounded-xl bg-slate-800 border border-slate-700 hover:border-amber-500/50 hover:bg-slate-750 transition-all group"
        >
          <div className="p-3 rounded-lg bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20 transition-colors">
            <Swords size={24} />
          </div>
          <div className="text-left">
            <h2 className="text-lg font-semibold text-white">Play</h2>
            <p className="text-sm text-slate-400">P2P game or vs yourself</p>
          </div>
        </Link>

        <Link
          to="/train"
          className="flex items-center gap-4 p-5 rounded-xl bg-slate-800 border border-slate-700 hover:border-emerald-500/50 hover:bg-slate-750 transition-all group"
        >
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20 transition-colors">
            <GraduationCap size={24} />
          </div>
          <div className="text-left">
            <h2 className="text-lg font-semibold text-white">Train</h2>
            <p className="text-sm text-slate-400">Spaced repetition openings</p>
          </div>
        </Link>
      </div>

      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-400">
          <WifiOff size={12} />
          <span>No server required — fully peer-to-peer</span>
        </div>
      </div>
    </div>
  )
}

export default Home

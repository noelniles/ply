import { Outlet, NavLink } from 'react-router-dom'
import { Home, Swords, GraduationCap, User } from 'lucide-react'

function Layout() {
  const linkClass = ({ isActive }) =>
    `flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors ${
      isActive ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
    }`

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 p-4 pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-800/95 backdrop-blur border-t border-slate-700 flex justify-around py-2 z-50 safe-bottom">
        <NavLink to="/" className={linkClass}>
          <Home size={20} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/play" className={linkClass}>
          <Swords size={20} />
          <span>Play</span>
        </NavLink>
        <NavLink to="/train" className={linkClass}>
          <GraduationCap size={20} />
          <span>Train</span>
        </NavLink>
        <NavLink to="/profile" className={linkClass}>
          <User size={20} />
          <span>Profile</span>
        </NavLink>
      </nav>
    </div>
  )
}

export default Layout

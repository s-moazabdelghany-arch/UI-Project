import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', also: ['/log'] },
  { to: '/exercises', label: 'Exercises' },
  { to: '/add-workout', label: 'Add Workout' },
  { to: '/history', label: 'History' },
  { to: '/settings', label: 'Settings' },
]

export default function Sidebar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col justify-between p-6 shrink-0">
      <div>
        <div className="flex items-center justify-between mb-4 md:mb-8">
          <div className="text-2xl font-bold tracking-tight">
            Fit<span className="text-orange-500">Tracker</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="main-nav"
            className="md:hidden px-3 py-2 rounded bg-slate-800 font-bold text-sm cursor-pointer"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>

        <nav
          id="main-nav"
          aria-label="Main"
          className={`${open ? 'flex' : 'hidden'} md:flex flex-col gap-2`}
        >
          {navItems.map((item) => {
            const isActive = [item.to, ...(item.also || [])].some(
              (path) => pathname === path || pathname.startsWith(`${path}/`)
            )
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`text-left px-4 py-3 rounded font-bold transition-colors ${
                  isActive
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

import { Suspense, useState, useCallback } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Button from './Button'
import PageLoader from './PageLoader'
import CommandPalette from './CommandPalette'
import { useTheme } from '../context/ThemeContext'
import useKeyboardShortcut from '../hooks/useKeyboardShortcut'

export default function AppLayout({ user, onLogout }) {
  const { isDark, toggleTheme } = useTheme()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const openPalette = useCallback(() => setPaletteOpen(true), [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])

  useKeyboardShortcut('k', openPalette, { ctrlOrMeta: true })

  return (
    <div className="bg-gray-100 flex flex-col md:flex-row min-h-screen text-gray-900 font-sans">
      <Sidebar />

      <main className="flex-1 p-6 md:p-10 w-full max-w-4xl mx-auto">
        <div className="flex flex-wrap justify-end items-center gap-2 mb-6">
          {user && (
            <span className="text-sm text-gray-600 font-medium mr-2">{user.name || user.email}</span>
          )}
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            onClick={openPalette}
            title="Quick search (Ctrl/Cmd + K)"
          >
            Quick search <span className="hidden sm:inline text-xs opacity-70">Ctrl K</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            onClick={toggleTheme}
          >
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </Button>
          <Button type="button" variant="secondary" className="py-2 px-4 text-sm" onClick={onLogout}>
            Log Out
          </Button>
        </div>

        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      {paletteOpen && <CommandPalette onClose={closePalette} />}
    </div>
  )
}

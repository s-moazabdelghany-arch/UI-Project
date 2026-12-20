import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from './Modal'
import { useTheme } from '../context/ThemeContext'

export default function CommandPalette({ onClose }) {
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useTheme()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const commands = useMemo(() => {
    const text = query.trim()
    const pages = [
      { id: 'dashboard', label: 'Go to Dashboard', run: () => navigate('/dashboard') },
      { id: 'exercises', label: 'Go to Exercises', run: () => navigate('/exercises') },
      { id: 'add-workout', label: 'Go to Add Workout', run: () => navigate('/add-workout') },
      { id: 'history', label: 'Go to History', run: () => navigate('/history') },
      { id: 'settings', label: 'Go to Settings', run: () => navigate('/settings') },
      {
        id: 'theme',
        label: isDark ? 'Switch to light mode' : 'Switch to dark mode',
        run: toggleTheme,
      },
    ].filter((cmd) => cmd.label.toLowerCase().includes(text.toLowerCase()))

    if (text) {
      pages.unshift({
        id: 'search',
        label: `Search exercises for "${text}"`,
        run: () => navigate(`/exercises?q=${encodeURIComponent(text)}`),
      })
    }
    return pages
  }, [query, navigate, isDark, toggleTheme])

  function run(command) {
    command.run()
    onClose()
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, commands.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && commands[active]) {
      e.preventDefault()
      run(commands[active])
    }
  }

  return (
    <Modal title="Quick search" onClose={onClose}>
      <input
        autoFocus
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls="command-list"
        aria-activedescendant={commands[active] ? `command-${commands[active].id}` : undefined}
        aria-label="Search exercises or jump to a page"
        placeholder="Search exercises or jump to a page..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
        }}
        onKeyDown={handleKeyDown}
        className="w-full border border-gray-300 p-3 rounded bg-white text-gray-900"
      />

      <ul id="command-list" role="listbox" aria-label="Commands" className="mt-3 flex flex-col gap-1">
        {commands.length === 0 && <li className="text-sm text-gray-600 p-2">No matching commands.</li>}
        {commands.map((command, index) => (
          <li
            key={command.id}
            id={`command-${command.id}`}
            role="option"
            aria-selected={index === active}
            onClick={() => run(command)}
            onMouseEnter={() => setActive(index)}
            className={`px-3 py-2 rounded cursor-pointer text-sm font-medium ${
              index === active ? 'bg-orange-500 text-white' : 'text-gray-800 hover:bg-gray-100'
            }`}
          >
            {command.label}
          </li>
        ))}
      </ul>

      <p className="text-xs text-gray-500 mt-3">
        ↑ ↓ to move • Enter to run • Esc to close
      </p>
    </Modal>
  )
}

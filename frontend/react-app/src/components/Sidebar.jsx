export default function Sidebar({ activePage, onSelectPage }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'exercises', label: 'Exercises' },
    { id: 'add-workout', label: 'Add Workout' },
    { id: 'settings', label: 'Settings' },
  ]

  return (
    <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col justify-between p-6 shrink-0">
      <div>
        <div className="text-2xl font-bold tracking-tight mb-8">
          Fit<span className="text-orange-500">Tracker</span>
        </div>

        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = activePage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPage(item.id)}
                className={`text-left px-4 py-3 rounded font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
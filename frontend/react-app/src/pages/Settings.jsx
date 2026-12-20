import { useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import FormField from '../components/FormField'

export default function Settings({
  profileName = 'Adham',
  profileEmail = 'adham@fittracker.app',
  unit = 'kg',
  weeklyGoal = '5',
  onSavePreferences,
}) {
  const [name, setName] = useState(profileName)
  const [email, setEmail] = useState(profileEmail)
  const [selectedUnit, setSelectedUnit] = useState(unit)
  const [goal, setGoal] = useState(String(weeklyGoal))
  const [savedNotice, setSavedNotice] = useState('')

  function handleSave(e) {
    e.preventDefault()
    const cleanName = name.trim() || 'User'
    const cleanGoal = Math.max(1, Number(goal) || 5)

    if (onSavePreferences) {
      onSavePreferences({
        name: cleanName,
        email: email.trim(),
        unit: selectedUnit,
        weeklyGoal: String(cleanGoal),
      })
    }

    setSavedNotice(
      `Saved preferences for ${cleanName} (${selectedUnit.toUpperCase()}, ${cleanGoal} workouts/week).`
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold">Settings</h2>
        <p className="text-gray-600 mt-1">
          Manage your profile details, measurement units, and weekly workout target.
        </p>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-6">
        <Card>
          <h3 className="text-xl font-bold mb-4">Profile</h3>
          <div className="flex flex-col md:flex-row gap-4">
            <FormField
              label="Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
            <FormField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-bold mb-4">Training Preferences</h3>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
            <FormField
              label="Weekly Workout Goal"
              type="number"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="5"
            />

            <div className="flex-1 w-full">
              <label className="block font-bold text-gray-700 mb-2">Weight Unit</label>
              <div className="flex gap-2">
                {['kg', 'lbs'].map((option) => {
                  const active = selectedUnit === option
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSelectedUnit(option)}
                      className={`px-5 py-3 rounded font-bold uppercase text-sm transition-colors cursor-pointer ${
                        active
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </Card>

        {savedNotice && (
          <div className="bg-orange-50 border border-orange-300 text-orange-800 p-4 rounded font-medium">
            {savedNotice}
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" className="px-8 w-full md:w-auto">
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  )
}
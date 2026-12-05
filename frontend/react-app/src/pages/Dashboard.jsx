import Card from '../components/Card'
import Button from '../components/Button'

const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const muscleKeywordMap = [
  { muscle: 'Chest', keywords: ['bench', 'chest', 'push', 'fly', 'pec'] },
  { muscle: 'Back', keywords: ['pull', 'row', 'back', 'lat', 'deadlift'] },
  { muscle: 'Legs', keywords: ['squat', 'leg', 'lunge', 'calf', 'hamstring', 'quad'] },
  { muscle: 'Cardio', keywords: ['row', 'run', 'cardio', 'hiit', 'cycle', 'interval'] },
]

function inferMuscleGroup(text = '') {
  const lower = text.toLowerCase()
  for (const group of muscleKeywordMap) {
    if (group.keywords.some((kw) => lower.includes(kw))) {
      return group.muscle
    }
  }
  return 'Other'
}

export default function Dashboard({
  workouts = [],
  unit = 'kg',
  weeklyGoal = '5',
  userName = 'Adham',
  onCompleteWorkout,
}) {
  const goalNumber = Math.max(1, Number(weeklyGoal) || 5)
  const completedSessions = workouts.reduce((sum, w) => sum + (w.completions || 0), 0)
  const totalExercisesLogged = workouts.reduce(
    (sum, w) => sum + (w.exercises?.length || 0) * Math.max(1, w.completions || 1),
    0
  )
  const estimatedCalories = totalExercisesLogged * 85
  const activeStreakDays = completedSessions > 0 ? Math.min(30, completedSessions) : 0
  const progressPercent = Math.min(100, Math.round((completedSessions / goalNumber) * 100))

  const dailyVolumes = daysOfWeek.map((day, index) => {
    const workout = workouts[index % Math.max(1, workouts.length)]
    const hasWorkout = workouts.length > 0 && index < workouts.length
    const exerciseCount = hasWorkout ? workout.exercises.length : 0
    const intensity = hasWorkout
      ? Math.min(100, Math.max(25, exerciseCount * 22 + (workout.completions || 0) * 10))
      : 8

    return {
      day,
      exerciseCount,
      intensity,
      hasWorkout,
      label: hasWorkout ? workout.name : 'Rest / Open',
    }
  })

  const countsByMuscle = {
    Chest: 0,
    Back: 0,
    Legs: 0,
    Cardio: 0,
    Other: 0,
  }

  workouts.forEach((workout) => {
    const fallbackMuscle = inferMuscleGroup(workout.targetMuscles)
    ;(workout.exercises || []).forEach((ex) => {
      const detected = inferMuscleGroup(`${ex.name} ${workout.targetMuscles || ''}`)
      const key = detected !== 'Other' ? detected : fallbackMuscle
      countsByMuscle[key] = (countsByMuscle[key] || 0) + 1
    })
  })

  const totalMuscleItems = Object.values(countsByMuscle).reduce((a, b) => a + b, 0)

  const muscleSegments = [
    { label: 'Chest', count: countsByMuscle.Chest, colorClass: 'bg-orange-500' },
    { label: 'Back', count: countsByMuscle.Back, colorClass: 'bg-slate-800' },
    { label: 'Legs', count: countsByMuscle.Legs, colorClass: 'bg-amber-500' },
    { label: 'Cardio', count: countsByMuscle.Cardio, colorClass: 'bg-emerald-500' },
    { label: 'Other', count: countsByMuscle.Other, colorClass: 'bg-gray-400' },
  ].map((seg) => ({
    ...seg,
    percent: totalMuscleItems > 0 ? Math.round((seg.count / totalMuscleItems) * 100) : 0,
  }))

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-gray-600 mt-1">
          Welcome back, <span className="font-semibold text-gray-800">{userName}</span>. Here is
          your current training overview.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-gray-500 font-medium">Workouts Completed</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{completedSessions}</p>
          <p className="text-xs text-gray-500 mt-1">
            Goal: {completedSessions} / {goalNumber} ({progressPercent}%)
          </p>
        </Card>

        <Card>
          <p className="text-sm text-gray-500 font-medium">Active Streak</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{activeStreakDays} days</p>
          <p className="text-xs text-gray-500 mt-1">
            {workouts.length} saved routine(s)
          </p>
        </Card>

        <Card>
          <p className="text-sm text-gray-500 font-medium">Est. Calories Burned</p>
          <p className="text-3xl font-bold text-orange-500 mt-1">{estimatedCalories} kcal</p>
          <p className="text-xs text-gray-500 mt-1 uppercase">Preferred unit: {unit}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-lg font-bold">Weekly Training Chart</h3>
              <p className="text-xs text-gray-500">Exercises &amp; session activity by day</p>
            </div>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded">
              {completedSessions}/{goalNumber} goal
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4 pb-2 border-b border-gray-200">
            {dailyVolumes.map((item) => (
              <div
                key={item.day}
                className="flex flex-col items-center justify-end h-full gap-1.5"
                title={`${item.day}: ${item.label} (${item.exerciseCount} exercises)`}
              >
                <span className="text-[11px] font-semibold text-gray-600">
                  {item.hasWorkout ? `${item.exerciseCount}x` : '—'}
                </span>
                <div className="w-full max-w-8 bg-gray-100 rounded-t h-28 flex items-end overflow-hidden">
                  <div
                    style={{ height: `${item.intensity}%` }}
                    className={`w-full rounded-t transition-all duration-300 ${
                      item.hasWorkout ? 'bg-orange-500' : 'bg-gray-300'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2 pt-2">
            {dailyVolumes.map((item) => (
              <div key={item.day} className="text-center text-xs font-bold text-gray-700">
                {item.day}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-4">
            <h3 className="text-lg font-bold">Muscle Group Distribution</h3>
            <p className="text-xs text-gray-500">
              Breakdown of exercises across your saved routines
            </p>
          </div>

          {totalMuscleItems === 0 ? (
            <p className="text-sm text-gray-600 py-8 text-center">
              Save a routine to see your muscle group breakdown.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="w-full h-5 bg-gray-100 rounded overflow-hidden flex">
                {muscleSegments
                  .filter((seg) => seg.count > 0)
                  .map((seg) => (
                    <div
                      key={seg.label}
                      style={{ width: `${Math.max(8, seg.percent)}%` }}
                      className={`${seg.colorClass} h-full transition-all duration-300`}
                      title={`${seg.label}: ${seg.count} (${seg.percent}%)`}
                    />
                  ))}
              </div>

              <div className="flex flex-col gap-2.5">
                {muscleSegments.map((seg) => (
                  <div
                    key={seg.label}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-sm inline-block ${seg.colorClass}`} />
                      <span className="font-medium text-gray-800">{seg.label}</span>
                    </div>
                    <span className="text-gray-600 font-semibold">
                      {seg.count} ({seg.percent}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h3 className="text-xl font-bold mb-4">Your Routines</h3>

        {workouts.length === 0 ? (
          <p className="text-gray-600">
            No routines saved yet. Head to <strong>Add Workout</strong> to create your first plan.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {workouts.map((workout) => (
              <div
                key={workout.id}
                className="bg-gray-50 border border-gray-200 rounded p-4 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">{workout.name}</h4>
                    <p className="text-xs text-gray-500">
                      Completed {workout.completions || 0} time(s) • {workout.exercises.length}{' '}
                      exercise(s)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-orange-600 bg-orange-50 px-2.5 py-1 rounded">
                      {workout.targetMuscles || 'Full Body'}
                    </span>

                    {onCompleteWorkout && (
                      <Button
                        type="button"
                        variant="secondary"
                        className="py-1.5 px-3 text-xs"
                        onClick={() => onCompleteWorkout(workout.id)}
                      >
                        + Log Session
                      </Button>
                    )}
                  </div>
                </div>

                <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
                  {workout.exercises.map((ex) => (
                    <li key={ex.id}>
                      <span className="font-medium">{ex.name}</span> — {ex.sets} sets × {ex.reps}{' '}
                      reps{ex.target ? ` (${ex.target} ${unit})` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
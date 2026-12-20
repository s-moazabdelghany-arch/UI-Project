export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const muscleKeywordMap = [
  { muscle: 'Chest', keywords: ['bench', 'chest', 'push', 'fly', 'pec'] },
  { muscle: 'Back', keywords: ['pull', 'row', 'back', 'lat', 'deadlift'] },
  { muscle: 'Legs', keywords: ['squat', 'leg', 'lunge', 'calf', 'hamstring', 'quad'] },
  { muscle: 'Cardio', keywords: ['row', 'run', 'cardio', 'hiit', 'cycle', 'interval'] },
]

export function inferMuscleGroup(text = '') {
  const lower = text.toLowerCase()
  for (const group of muscleKeywordMap) {
    if (group.keywords.some((kw) => lower.includes(kw))) {
      return group.muscle
    }
  }
  return 'Other'
}

const segmentColors = {
  Chest: 'bg-orange-500',
  Back: 'bg-slate-800',
  Legs: 'bg-amber-500',
  Cardio: 'bg-emerald-500',
  Other: 'bg-gray-400',
}

export function computeDashboardStats(workouts = [], weeklyGoal = '5') {
  const goalNumber = Math.max(1, Number(weeklyGoal) || 5)
  const completedSessions = workouts.reduce((sum, w) => sum + (w.completions || 0), 0)
  const totalExercisesLogged = workouts.reduce(
    (sum, w) => sum + (w.exercises?.length || 0) * Math.max(1, w.completions || 1),
    0
  )
  const estimatedCalories = totalExercisesLogged * 85
  const activeStreakDays = completedSessions > 0 ? Math.min(30, completedSessions) : 0
  const progressPercent = Math.min(100, Math.round((completedSessions / goalNumber) * 100))

  const dailyVolumes = DAYS_OF_WEEK.map((day, index) => {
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

  const countsByMuscle = { Chest: 0, Back: 0, Legs: 0, Cardio: 0, Other: 0 }
  workouts.forEach((workout) => {
    const fallbackMuscle = inferMuscleGroup(workout.targetMuscles)
    ;(workout.exercises || []).forEach((ex) => {
      const detected = inferMuscleGroup(`${ex.name} ${workout.targetMuscles || ''}`)
      const key = detected !== 'Other' ? detected : fallbackMuscle
      countsByMuscle[key] = (countsByMuscle[key] || 0) + 1
    })
  })

  const totalMuscleItems = Object.values(countsByMuscle).reduce((a, b) => a + b, 0)
  const muscleSegments = Object.keys(countsByMuscle).map((label) => ({
    label,
    count: countsByMuscle[label],
    colorClass: segmentColors[label],
    percent:
      totalMuscleItems > 0 ? Math.round((countsByMuscle[label] / totalMuscleItems) * 100) : 0,
  }))

  return {
    goalNumber,
    completedSessions,
    estimatedCalories,
    activeStreakDays,
    progressPercent,
    dailyVolumes,
    muscleSegments,
    totalMuscleItems,
  }
}

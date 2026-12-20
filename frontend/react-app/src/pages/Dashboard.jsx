import { memo, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import Loader from '../components/Loader'
import ErrorMessage from '../components/ErrorMessage'
import WorkoutCard from '../components/WorkoutCard'
import { computeDashboardStats } from '../utils/dashboardStats'

const WeeklyChart = memo(function WeeklyChart({ dailyVolumes, completedSessions, goalNumber }) {
  return (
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
  )
})

const MuscleChart = memo(function MuscleChart({ muscleSegments, totalMuscleItems }) {
  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-bold">Muscle Group Distribution</h3>
        <p className="text-xs text-gray-500">Breakdown of exercises across your saved routines</p>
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
              <div key={seg.label} className="flex items-center justify-between text-sm">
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
  )
})

export default function Dashboard({
  workouts = [],
  loading = false,
  error = '',
  onRetry,
  unit = 'kg',
  weeklyGoal = '5',
  userName = 'Adham',
  onCompleteWorkout,
  onDeleteWorkout,
}) {
  const navigate = useNavigate()

  const stats = useMemo(() => computeDashboardStats(workouts, weeklyGoal), [workouts, weeklyGoal])

  const handleLog = useCallback((workout) => onCompleteWorkout(workout.id), [onCompleteWorkout])
  const handleStart = useCallback((workout) => navigate(`/log/${workout.id}`), [navigate])
  const handleEdit = useCallback((workout) => navigate(`/add-workout/${workout.id}`), [navigate])
  const handleDelete = useCallback(
    (workout) => {
      if (window.confirm(`Delete "${workout.name}"?`)) onDeleteWorkout(workout.id)
    },
    [onDeleteWorkout]
  )

  if (loading) return <Loader text="Loading your workouts..." />
  if (error) return <ErrorMessage message={error} onRetry={onRetry} />

  const {
    goalNumber,
    completedSessions,
    estimatedCalories,
    activeStreakDays,
    progressPercent,
    dailyVolumes,
    muscleSegments,
    totalMuscleItems,
  } = stats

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
          <p className="text-xs text-gray-500 mt-1">{workouts.length} saved routine(s)</p>
        </Card>

        <Card>
          <p className="text-sm text-gray-500 font-medium">Est. Calories Burned</p>
          <p className="text-3xl font-bold text-orange-500 mt-1">{estimatedCalories} kcal</p>
          <p className="text-xs text-gray-500 mt-1 uppercase">Preferred unit: {unit}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WeeklyChart
          dailyVolumes={dailyVolumes}
          completedSessions={completedSessions}
          goalNumber={goalNumber}
        />
        <MuscleChart muscleSegments={muscleSegments} totalMuscleItems={totalMuscleItems} />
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
              <WorkoutCard
                key={workout.id}
                workout={workout}
                unit={unit}
                onLog={handleLog}
                onStart={handleStart}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

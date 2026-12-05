import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Button from './components/Button'
import Landing from './pages/Landing'
import AddWorkout from './pages/AddWorkout'
import Dashboard from './pages/Dashboard'
import Exercises from './pages/Exercises'
import ExerciseDetail from './pages/ExerciseDetail'
import Settings from './pages/Settings'
import Login from './pages/Login'
import SignUp from './pages/SignUp'

const initialRoutineExercises = [
  { id: 1, name: 'Barbell Bench Press', sets: '4', reps: '8-10', target: '80' },
  { id: 2, name: 'Pull-Ups', sets: '3', reps: 'Failure', target: 'Bodyweight' },
]

const initialWorkouts = [
  {
    id: 1,
    name: 'Upper Body Push',
    targetMuscles: 'Chest, Shoulders & Triceps',
    completions: 1,
    exercises: [
      { id: 1, name: 'Barbell Bench Press', sets: '4', reps: '8-10', target: '80' },
      { id: 2, name: 'Incline Dumbbell Press', sets: '3', reps: '10-12', target: '28' },
    ],
  },
]

const standalonePages = ['landing', 'login', 'signup']

export default function App() {
  const [activePage, setActivePage] = useState('landing')
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [routineExercises, setRoutineExercises] = useState(initialRoutineExercises)
  const [workouts, setWorkouts] = useState(initialWorkouts)
  const [currentUser, setCurrentUser] = useState(null)

  const [preferences, setPreferences] = useState({
    name: 'Adham',
    email: 'adham@fittracker.app',
    unit: 'kg',
    weeklyGoal: '5',
  })

  function handleOpenExerciseDetail(exercise) {
    setSelectedExercise(exercise)
    setActivePage('exercise-detail')
  }

  function handleSelectPage(page) {
    setActivePage(page)
    if (page !== 'exercise-detail') {
      setSelectedExercise(null)
    }
  }

  function handleQueueExercise(newExercise) {
    setRoutineExercises((prev) => {
      const exists = prev.some(
        (item) => item.name.toLowerCase() === newExercise.name.toLowerCase()
      )
      if (exists) {
        return prev.map((item) =>
          item.name.toLowerCase() === newExercise.name.toLowerCase()
            ? {
                ...item,
                sets: newExercise.sets || item.sets,
                reps: newExercise.reps || item.reps,
                target: newExercise.target || item.target,
              }
            : item
        )
      }
      const nextId = prev.length ? Math.max(...prev.map((e) => e.id)) + 1 : 1
      return [
        ...prev,
        {
          id: nextId,
          name: newExercise.name,
          sets: newExercise.sets || '3',
          reps: newExercise.reps || '10-12',
          target: newExercise.target || '',
        },
      ]
    })
  }

  function handleSaveWorkout(newWorkout) {
    setWorkouts((prev) => {
      const nextId = prev.length ? Math.max(...prev.map((w) => w.id)) + 1 : 1
      return [
        {
          id: nextId,
          name: newWorkout.name,
          targetMuscles: newWorkout.targetMuscles,
          completions: 0,
          exercises: newWorkout.exercises.map((ex, idx) => ({
            ...ex,
            id: ex.id ?? idx + 1,
          })),
        },
        ...prev,
      ]
    })
  }

  function handleCompleteWorkout(workoutId) {
    setWorkouts((prev) =>
      prev.map((w) =>
        w.id === workoutId ? { ...w, completions: (w.completions || 0) + 1 } : w
      )
    )
  }

  function handleSavePreferences(nextPrefs) {
    setPreferences((prev) => ({ ...prev, ...nextPrefs }))
  }

  function handleAuthSuccess(user) {
    setCurrentUser(user)
    if (user?.name || user?.email) {
      setPreferences((prev) => ({
        ...prev,
        name: user.name?.trim() || prev.name,
        email: user.email?.trim() || prev.email,
      }))
    }
    setActivePage('dashboard')
  }

  function handleLogout() {
    setCurrentUser(null)
    setSelectedExercise(null)
    setActivePage('landing')
  }

  if (activePage === 'landing') {
    return (
      <Landing
        onGetStarted={() => handleSelectPage('signup')}
        onLogin={() => handleSelectPage('login')}
        onExploreDemo={() => handleSelectPage('dashboard')}
      />
    )
  }

  if (activePage === 'login') {
    return (
      <Login
        onSwitchToSignUp={() => handleSelectPage('signup')}
        onBackToLanding={() => handleSelectPage('landing')}
        onAuthSuccess={handleAuthSuccess}
      />
    )
  }

  if (activePage === 'signup') {
    return (
      <SignUp
        onSwitchToLogin={() => handleSelectPage('login')}
        onBackToLanding={() => handleSelectPage('landing')}
        onAuthSuccess={handleAuthSuccess}
      />
    )
  }

  return (
    <div className="bg-gray-100 flex flex-col md:flex-row min-h-screen text-gray-900 font-sans">
      {!standalonePages.includes(activePage) && (
        <Sidebar
          activePage={activePage === 'exercise-detail' ? 'exercises' : activePage}
          onSelectPage={handleSelectPage}
        />
      )}

      <main className="flex-1 p-6 md:p-10 w-full max-w-4xl mx-auto">
        <div className="flex justify-end items-center gap-2 mb-6">
          {currentUser && (
            <span className="text-sm text-gray-600 font-medium mr-2">
              {currentUser.name || currentUser.email}
            </span>
          )}
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            onClick={handleLogout}
          >
            Log Out
          </Button>
        </div>

        {activePage === 'dashboard' && (
          <Dashboard
            workouts={workouts}
            unit={preferences.unit}
            weeklyGoal={preferences.weeklyGoal}
            userName={preferences.name}
            onCompleteWorkout={handleCompleteWorkout}
          />
        )}
        {activePage === 'exercises' && (
          <Exercises
            onSelectExercise={handleOpenExerciseDetail}
            onQueueExercise={handleQueueExercise}
          />
        )}
        {activePage === 'exercise-detail' && (
          <ExerciseDetail
            exercise={selectedExercise}
            onBack={() => handleSelectPage('exercises')}
            onQueueExercise={handleQueueExercise}
            unit={preferences.unit}
          />
        )}
        {activePage === 'add-workout' && (
          <AddWorkout
            exercises={routineExercises}
            setExercises={setRoutineExercises}
            onSaveWorkout={handleSaveWorkout}
            unit={preferences.unit}
          />
        )}
        {activePage === 'settings' && (
          <Settings
            profileName={preferences.name}
            profileEmail={preferences.email}
            unit={preferences.unit}
            weeklyGoal={preferences.weeklyGoal}
            onSavePreferences={handleSavePreferences}
          />
        )}
      </main>
    </div>
  )
}
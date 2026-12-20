import { lazy, Suspense, useState, useCallback } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import PageLoader from './components/PageLoader'
import useLocalStorage from './hooks/useLocalStorage'
import useWorkouts from './hooks/useWorkouts'

const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const SignUp = lazy(() => import('./pages/SignUp'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Exercises = lazy(() => import('./pages/Exercises'))
const ExerciseDetail = lazy(() => import('./pages/ExerciseDetail'))
const AddWorkout = lazy(() => import('./pages/AddWorkout'))
const Logger = lazy(() => import('./pages/Logger'))
const History = lazy(() => import('./pages/History'))
const Settings = lazy(() => import('./pages/Settings'))

const initialRoutineExercises = [
  { id: 1, name: 'Barbell Bench Press', sets: '4', reps: '8-10', target: '80' },
  { id: 2, name: 'Pull-Ups', sets: '3', reps: 'Failure', target: 'Bodyweight' },
]

const defaultPreferences = {
  name: 'Adham',
  email: 'adham@fittracker.app',
  unit: 'kg',
  weeklyGoal: '5',
}

export default function App() {
  const navigate = useNavigate()

  const [currentUser, setCurrentUser] = useLocalStorage('fittrack_user', null)
  const [preferences, setPreferences] = useLocalStorage('fittrack_prefs', defaultPreferences)

  const [routineExercises, setRoutineExercises] = useState(initialRoutineExercises)

  const { workouts, loading, error, retry, addWorkout, editWorkout, removeWorkout, logSession } =
    useWorkouts()

  const handleQueueExercise = useCallback((newExercise) => {
    setRoutineExercises((prev) => {
      const exists = prev.some((item) => item.name.toLowerCase() === newExercise.name.toLowerCase())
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
  }, [])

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
    navigate('/dashboard')
  }

  function handleLogout() {
    setCurrentUser(null)
    navigate('/')
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route
          path="/"
          element={
            currentUser ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Landing
                onGetStarted={() => navigate('/signup')}
                onLogin={() => navigate('/login')}
                onExploreDemo={() => navigate('/dashboard')}
              />
            )
          }
        />
        <Route
          path="/login"
          element={
            <Login
              onSwitchToSignUp={() => navigate('/signup')}
              onBackToLanding={() => navigate('/')}
              onAuthSuccess={handleAuthSuccess}
            />
          }
        />
        <Route
          path="/signup"
          element={
            <SignUp
              onSwitchToLogin={() => navigate('/login')}
              onBackToLanding={() => navigate('/')}
              onAuthSuccess={handleAuthSuccess}
            />
          }
        />

        <Route element={<AppLayout user={currentUser} onLogout={handleLogout} />}>
          <Route
            path="/dashboard"
            element={
              <Dashboard
                workouts={workouts}
                loading={loading}
                error={error}
                onRetry={retry}
                unit={preferences.unit}
                weeklyGoal={preferences.weeklyGoal}
                userName={preferences.name}
                onCompleteWorkout={logSession}
                onDeleteWorkout={removeWorkout}
              />
            }
          />
          <Route path="/exercises" element={<Exercises onQueueExercise={handleQueueExercise} />} />
          <Route
            path="/exercises/:id"
            element={<ExerciseDetail onQueueExercise={handleQueueExercise} unit={preferences.unit} />}
          />
          {['/add-workout', '/add-workout/:id'].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <AddWorkout
                  routineExercises={routineExercises}
                  setRoutineExercises={setRoutineExercises}
                  workouts={workouts}
                  workoutsLoading={loading}
                  onSaveWorkout={addWorkout}
                  onUpdateWorkout={editWorkout}
                  unit={preferences.unit}
                />
              }
            />
          ))}
          <Route
            path="/log/:id"
            element={
              <Logger
                workouts={workouts}
                workoutsLoading={loading}
                unit={preferences.unit}
                onFinish={logSession}
              />
            }
          />
          <Route path="/history" element={<History />} />
          <Route
            path="/settings"
            element={
              <Settings
                profileName={preferences.name}
                profileEmail={preferences.email}
                unit={preferences.unit}
                weeklyGoal={preferences.weeklyGoal}
                onSavePreferences={handleSavePreferences}
              />
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

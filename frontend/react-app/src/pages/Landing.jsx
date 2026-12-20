import Card from '../components/Card'
import Button from '../components/Button'

export default function Landing({ onGetStarted, onLogin, onExploreDemo }) {
  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col justify-between p-6 md:p-10">
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between">
        <div className="text-2xl font-bold tracking-tight">
          Fit<span className="text-orange-500">Tracker</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            onClick={onLogin}
          >
            Login
          </Button>
          <Button
            type="button"
            className="py-2 px-4 text-sm"
            onClick={onGetStarted}
          >
            Sign Up
          </Button>
        </div>
      </header>

      <main className="w-full max-w-5xl mx-auto my-12 flex flex-col gap-10">
        <div className="max-w-2xl">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded mb-4">
            Workout &amp; Routine Planner
          </span>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            Build better workouts and track every set without the clutter.
          </h1>
          <p className="text-gray-600 text-lg mt-4 leading-relaxed">
            Browse movements by muscle group, inspect exercise form and safety cues, queue
            exercises straight into your workout builder, and keep your training targets organized.
          </p>

          <div className="flex flex-wrap gap-3 mt-8">
            <Button type="button" onClick={onGetStarted}>
              Get Started Free
            </Button>
            <Button type="button" variant="secondary" onClick={onLogin}>
              I Already Have an Account
            </Button>
            {onExploreDemo && (
              <button
                type="button"
                onClick={onExploreDemo}
                className="px-4 py-3 text-sm font-bold text-gray-600 hover:text-orange-500 transition-colors cursor-pointer"
              >
                Explore Dashboard →
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <h2 className="text-lg font-bold">Exercise Library</h2>
            <p className="text-sm text-gray-600 mt-2">
              Filter by Chest, Back, Legs, or Cardio, search equipment, and view step-by-step
              execution notes.
            </p>
          </Card>

          <Card>
            <h2 className="text-lg font-bold">Routine Builder</h2>
            <p className="text-sm text-gray-600 mt-2">
              Quick-add movements or customize sets, reps, and target weights before saving your
              workout split.
            </p>
          </Card>

          <Card>
            <h2 className="text-lg font-bold">Personal Preferences</h2>
            <p className="text-sm text-gray-600 mt-2">
              Set your weekly workout target and switch between kg and lbs whenever you train.
            </p>
          </Card>
        </div>
      </main>

      <footer className="w-full max-w-5xl mx-auto text-sm text-gray-500 flex flex-col sm:flex-row justify-between gap-2 pt-6 border-t border-gray-200">
        <span>FitTracker</span>
        <span>Built with React &amp; Tailwind CSS</span>
      </footer>
    </div>
  )
}
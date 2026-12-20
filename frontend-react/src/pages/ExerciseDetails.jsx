import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getExerciseById, addToRoutine } from '../services/exerciseService'
import AddToRoutineModal from '../components/AddToRoutineModal'
import Spinner from '../components/Spinner'

function ExerciseDetails() {
  const { id } = useParams()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [exercise, setExercise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadExercise = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getExerciseById(id)
        if (!cancelled) setExercise(data)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadExercise()

    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const handleSave = async ({ sets, reps }) => {
    await addToRoutine({
      exerciseId: exercise.id,
      name: exercise.name,
      sets,
      reps,
    })
    setIsModalOpen(false)
    setMessage(`${exercise.name} was added to your routine.`)
  }

  if (loading) {
    return (
      <div className="bg-slate-200 min-h-screen flex items-center justify-center">
        <Spinner label="Loading exercise..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-slate-200 text-slate-800 min-h-screen flex flex-col items-center justify-center gap-4 p-4 font-sans">
        <h1 className="text-xl font-bold text-slate-900">{error}</h1>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setReloadKey(reloadKey + 1)}
            className="bg-slate-300 hover:bg-slate-400 text-slate-800 text-sm font-bold px-4 py-2 min-h-11 rounded-lg border border-slate-400 transition-colors"
          >
            Try again
          </button>
          <Link to="/exercises" className="font-bold underline text-slate-900">
            Back to Exercise Library
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-200 text-slate-800 min-h-screen font-sans flex flex-col justify-between">
      <div>
        <nav className="bg-slate-300 px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xl font-bold text-slate-900">Fitness Planner</p>
          <div className="flex items-center space-x-6 text-sm font-semibold">
            <Link to="/dashboard" className="text-slate-700 hover:text-slate-900">Dashboard</Link>
            <Link to="/exercises" className="text-slate-700 hover:text-slate-900">Exercise Library</Link>
            <Link to="/profile" className="text-slate-700 hover:text-slate-900">Profile</Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-800">{user?.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="bg-slate-400 hover:bg-slate-500 text-slate-900 text-xs font-bold px-4 py-2 min-h-11 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-slate-600 focus:outline-none"
            >
              Log out
            </button>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 bg-slate-300 rounded-2xl h-80 flex items-center justify-center text-slate-700 font-bold text-sm">
              [Video/Media Preview]
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900">{exercise.name}</h1>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="mt-2 bg-slate-300 hover:bg-slate-400 text-slate-800 text-xs font-bold px-4 py-2 min-h-11 rounded-lg border border-slate-400 transition-colors focus-visible:ring-2 focus-visible:ring-slate-600 focus:outline-none"
                >
                  Add to Custom Routine
                </button>
                {message && (
                  <p role="status" className="mt-2 text-xs font-semibold text-green-800">
                    {message}
                  </p>
                )}
              </div>

              <p className="text-xs text-slate-800">
                <span className="font-bold">Targeted muscle:</span>{' '}
                {exercise.targetMuscles.join(', ')}
              </p>

              <div className="space-y-1">
                <h2 className="text-xs font-bold text-slate-900">Instruction Steps:</h2>
                <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1 pl-1">
                  {exercise.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="space-y-1">
                <h2 className="text-xs font-bold text-slate-900">Safety Tips:</h2>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pl-1">
                  {exercise.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>

      <footer className="text-center py-3 text-xs font-semibold text-slate-600">
        nav bar
      </footer>

      {isModalOpen && (
        <AddToRoutineModal
          exerciseName={exercise.name}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

export default ExerciseDetails
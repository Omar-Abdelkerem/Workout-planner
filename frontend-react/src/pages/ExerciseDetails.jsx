import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import exercises from '../data/exercises.json'

function ExerciseDetails() {
  const { id } = useParams()
  const allExercises = JSON.parse(localStorage.getItem('exercisesList') || 'null') || exercises
  const exercise = allExercises.find((item) => item.id === Number(id))

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [sets, setSets] = useState('')
  const [reps, setReps] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!isModalOpen) return

    const handleKey = (e) => {
      if (e.key === 'Escape') setIsModalOpen(false)
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isModalOpen])

  const openModal = () => {
    setSets('')
    setReps('')
    setErrors({})
    setIsModalOpen(true)
  }

  const validate = () => {
    const newErrors = {}
    const setsNumber = Number(sets)
    const repsNumber = Number(reps)

    if (!sets) {
      newErrors.sets = 'Sets are required'
    } else if (!Number.isInteger(setsNumber) || setsNumber < 1 || setsNumber > 20) {
      newErrors.sets = 'Enter a whole number between 1 and 20'
    }

    if (!reps) {
      newErrors.reps = 'Reps are required'
    } else if (!Number.isInteger(repsNumber) || repsNumber < 1 || repsNumber > 100) {
      newErrors.reps = 'Enter a whole number between 1 and 100'
    }

    return newErrors
  }

  const handleSave = (e) => {
    e.preventDefault()
    const newErrors = validate()
    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) return

    let routine = []
    try {
      routine = JSON.parse(localStorage.getItem('routine')) || []
    } catch {
      routine = []
    }

    routine.push({
      exerciseId: exercise.id,
      name: exercise.name,
      sets: Number(sets),
      reps: Number(reps),
    })

    localStorage.setItem('routine', JSON.stringify(routine))
    setIsModalOpen(false)
    setMessage(`${exercise.name} was added to your routine.`)
  }

  if (!exercise) {
    return (
      <div className="bg-slate-200 text-slate-800 min-h-screen flex flex-col items-center justify-center gap-4 p-4 font-sans">
        <h1 className="text-xl font-bold text-slate-900">Exercise not found</h1>
        <Link to="/exercises" className="font-bold underline text-slate-900">
          Back to Exercise Library
        </Link>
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
          <div
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-slate-500 flex items-center justify-center text-white text-xs"
          >
            👤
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
                  onClick={openModal}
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
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="routine-modal-title"
            className="w-full max-w-sm bg-slate-300 rounded-2xl p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="routine-modal-title" className="text-lg font-bold text-slate-900">
              Add to Custom Routine
            </h2>
            <p className="text-xs text-slate-700 mt-1">{exercise.name}</p>

            <form onSubmit={handleSave} noValidate className="mt-4 space-y-3">
              <div>
                <label htmlFor="sets" className="block text-xs font-bold text-slate-900 mb-1">
                  Sets
                </label>
                <input
                  id="sets"
                  type="number"
                  min="1"
                  max="20"
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  aria-invalid={errors.sets ? 'true' : 'false'}
                  className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-600"
                />
                {errors.sets && (
                  <p role="alert" className="text-red-700 text-xs mt-1">{errors.sets}</p>
                )}
              </div>

              <div>
                <label htmlFor="reps" className="block text-xs font-bold text-slate-900 mb-1">
                  Reps
                </label>
                <input
                  id="reps"
                  type="number"
                  min="1"
                  max="100"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  aria-invalid={errors.reps ? 'true' : 'false'}
                  className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-600"
                />
                {errors.reps && (
                  <p role="alert" className="text-red-700 text-xs mt-1">{errors.reps}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-300 hover:bg-slate-400 text-slate-800 text-xs font-bold px-4 py-2 min-h-11 rounded-lg border border-slate-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-slate-400 hover:bg-slate-500 text-slate-900 text-xs font-bold px-4 py-2 min-h-11 rounded-lg transition-colors"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExerciseDetails
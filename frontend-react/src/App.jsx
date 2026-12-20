import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import ExerciseDetails from './pages/ExerciseDetails'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/exercises/1" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/exercises/:id"
        element={
          <ProtectedRoute>
            <ExerciseDetails />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App
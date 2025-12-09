import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import StudentDashboard from './pages/StudentDashboard'
import TeacherDashboard from './pages/TeacherDashboard'

const ProtectedRoute = ({ children, allowedTypes }) => {
  const { user, loading } = useAuth()
  
  if (loading) {
    return <div className="loading-screen">Cargando...</div>
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  if (allowedTypes && !allowedTypes.includes(user.userType)) {
    return <Navigate to="/" replace />
  }
  
  return children
}

const HomeRedirect = () => {
  const { user } = useAuth()
  
  if (!user) return <Navigate to="/login" replace />
  
  if (user.userType === 'alumno') {
    return <Navigate to="/alumno" replace />
  } else if (user.userType === 'maestro') {
    return <Navigate to="/maestro" replace />
  }
  
  return <Navigate to="/login" replace />
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          
          <Route 
            path="/alumno/*" 
            element={
              <ProtectedRoute allowedTypes={['alumno']}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/maestro/*" 
            element={
              <ProtectedRoute allowedTypes={['maestro']}>
                <TeacherDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App

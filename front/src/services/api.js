import axios from 'axios'

const API_URL = 'https://conalep.chiapadecorzo.com.mx/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// AUTH
export const authAPI = {
  requestOTP: (email) => api.post('/auth/mobile/request-code', { email }),
  verifyOTP: (email, code) => api.post('/auth/mobile/verify-code', { email, code })
}

// STUDENT - Las rutas usan el token automáticamente (req.user)
export const studentAPI = {
  getProfile: () => api.get('/auth/mobile/profile'),
  updateProfile: (data) => api.put('/auth/mobile/profile', data),
  getSubjects: () => api.get('/materias/alumno'),  // SIN ID, usa token
  getNotifications: () => api.get('/notificaciones/alumno/mis-notificaciones')  // SIN ID, usa token
}

// TEACHER
export const teacherAPI = {
    getProfile: () => api.get('/auth/mobile/profile'),
    updateProfile: (data) => api.put('/auth/mobile/profile', data),
    getSubjects: () => api.get('/materias/maestro'),
    getNotifications: () => api.get('/notificaciones/maestro/mis-notificaciones'),
    createNotification: (data) => api.post('/notificaciones/maestro/crear', data),
    getDestinatarios: () => api.get('/notificaciones/maestro/destinatarios'),
    
    // ASISTENCIAS - Rutas corregidas
    getAlumnosAsistencia: (materiaId) => api.get(`/asistencias/materia/${materiaId}/alumnos`),
    getAttendanceByDate: (materiaId, fecha) => api.get(`/asistencias/materia/${materiaId}/fecha`, { params: { fecha } }),
    getHistorialAsistencias: (materiaId, params) => api.get(`/asistencias/materia/${materiaId}/historial`, { params }),
    registerAttendance: (materiaId, data) => api.post(`/asistencias/materia/${materiaId}/guardar`, data),
    editarAsistenciaIndividual: (materiaId, data) => api.patch(`/asistencias/materia/${materiaId}/editar-individual`, data),
    getAsistenciasCuadricula: (materiaId, params) => api.get(`/asistencias/materia/${materiaId}/cuadricula`, { params }),
    downloadAttendancePDF: (materiaId, params) => api.get(`/asistencias/materia/${materiaId}/pdf`, { 
      params,
      responseType: 'blob' 
    })
  }
  

export default api

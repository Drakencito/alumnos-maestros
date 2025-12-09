import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { teacherAPI } from '../services/api'
import toast from 'react-hot-toast'
import { User, BookOpen, ClipboardList, Bell, Megaphone, Download, LogOut, Search, X, Calendar, ChevronLeft, Plus } from 'lucide-react'

function TeacherProfile() {
  const [profile, setProfile] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await teacherAPI.getProfile()
        setProfile(data.data)
      } catch {
        toast.error('Error al cargar perfil')
      }
    }
    loadProfile()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setProfile(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await teacherAPI.updateProfile({
        telefono: profile.telefono || null
      })
      toast.success('Perfil actualizado')
    } catch {
      toast.error('No se pudo actualizar')
    } finally {
      setSaving(false)
    }
  }

  if (!profile) return <div>Cargando perfil...</div>

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <div className="content-card">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #2c8769, #246e55)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            fontWeight: 700,
            margin: '0 auto 16px',
            boxShadow: '0 8px 16px rgba(44, 135, 105, 0.25)'
          }}>
            {profile.nombre?.charAt(0)}{profile.apellido_paterno?.charAt(0)}
          </div>
          <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#0f172a' }}>
            {profile.nombre} {profile.apellido_paterno} {profile.apellido_materno || ''}
          </h2>
          <p style={{ color: '#64748b', marginTop: 6, fontSize: '0.9rem' }}>
            Maestro
          </p>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: 16,
            padding: 20,
            background: '#f8fafc',
            borderRadius: 12,
            border: '1px solid #e2e8f0'
          }}>
            <div>
              <label style={{ 
                fontSize: '0.8rem', 
                color: '#64748b', 
                textTransform: 'uppercase', 
                fontWeight: 600,
                letterSpacing: '0.5px',
                display: 'block',
                marginBottom: 6
              }}>
                Correo electrónico
              </label>
              <input
                value={profile.email}
                disabled
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.95rem',
                  background: '#ffffff',
                  width: '100%',
                  color: '#64748b'
                }}
              />
            </div>

            <div>
              <label style={{ 
                fontSize: '0.8rem', 
                color: '#64748b', 
                textTransform: 'uppercase', 
                fontWeight: 600,
                letterSpacing: '0.5px',
                display: 'block',
                marginBottom: 6
              }}>
                Teléfono de contacto
              </label>
              <input
                name="telefono"
                value={profile.telefono || ''}
                onChange={handleChange}
                placeholder="Ingresa tu teléfono"
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                  background: '#ffffff',
                  width: '100%'
                }}
              />
              <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4, marginLeft: 2 }}>
                Este es el único campo que puedes editar
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
            style={{ 
              marginTop: 10,
              fontSize: '1rem',
              padding: '12px 20px'
            }}
          >
            {saving ? 'Guardando...' : '💾 Guardar cambios'}
          </button>
        </form>
      </div>
    </div>
  )
}

function TeacherSubjects({ onSelectClass }) {
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        const { data } = await teacherAPI.getSubjects()
        setSubjects(data.data || data)
      } catch {
        toast.error('Error al cargar clases')
      } finally {
        setLoading(false)
      }
    }
    loadSubjects()
  }, [])

  if (loading) return <div>Cargando clases...</div>

  return (
    <div className="content-card">
      <h3>Mis Clases</h3>
      {subjects.length === 0 ? (
        <p style={{ color: '#64748b' }}>No tienes clases asignadas.</p>
      ) : (
        <div className="classes-grid">
          {subjects.map((clase) => (
            <div
              key={clase.clase_id}
              className="class-card-item"
              onClick={() => onSelectClass(clase)}
            >
              <h4>{clase.nombre_clase}</h4>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                Código: {clase.codigo_clase}
              </p>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                Alumnos: {clase.total_estudiantes || 0}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function TeacherAttendance() {
  const [subjects, setSubjects] = useState([])
  const [selectedClass, setSelectedClass] = useState(null)
  const [view, setView] = useState('select') // 'select', 'history', 'take-attendance'
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [historial, setHistorial] = useState([])
  const [dateRange, setDateRange] = useState({
    inicio: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().slice(0, 10),
    fin: new Date().toISOString().slice(0, 10)
  })

  // Helper para parsear fechas sin problemas de timezone
  const parsearFechaSinTimezone = (fechaStr) => {
    if (!fechaStr) return new Date()
    
    // Si es string YYYY-MM-DD
    if (typeof fechaStr === 'string' && fechaStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = fechaStr.split('-')
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0)
    }
    
    // Si es Date object
    if (fechaStr instanceof Date) {
      return fechaStr
    }
    
    // Intentar parsear como string genérico
    return new Date(fechaStr)
  }

  useEffect(() => {
    loadSubjects()
  }, [])

  const loadSubjects = async () => {
    setLoading(true)
    try {
      const { data } = await teacherAPI.getSubjects()
      setSubjects(data.data || data)
    } catch {
      toast.error('Error al cargar clases')
    } finally {
      setLoading(false)
    }
  }

  const loadAttendance = async (claseId, fecha) => {
    setLoading(true)
    try {
      const { data } = await teacherAPI.getAttendanceByDate(claseId, fecha)
      
      if (data.data.asistencias && data.data.asistencias.length > 0) {
        setStudents(data.data.asistencias.map(a => ({
          alumno_id: a.alumno_id,
          nombre: a.nombre,
          apellido_paterno: a.apellido_paterno,
          apellido_materno: a.apellido_materno,
          matricula: a.matricula,
          estado: a.estado_asistencia
        })))
      } else {
        const { data: alumnosData } = await teacherAPI.getAlumnosAsistencia(claseId)
        setStudents(alumnosData.data.alumnos.map(a => ({
          ...a,
          estado: 'Presente'
        })))
      }
    } catch (error) {
      console.error(error)
      toast.error('Error al cargar lista')
    } finally {
      setLoading(false)
    }
  }

  const loadHistorial = async (claseId) => {
    setLoading(true)
    try {
      const { data } = await teacherAPI.getHistorialAsistencias(claseId, {
        fecha_inicio: dateRange.inicio,
        fecha_fin: dateRange.fin,
        limite: 50
      })
      setHistorial(data.data.historial || [])
    } catch {
      toast.error('Error al cargar historial')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectClass = (clase) => {
    setSelectedClass(clase)
    setView('history')
    loadHistorial(clase.clase_id)
  }

  const handleTakeAttendance = () => {
    const today = new Date().toISOString().slice(0, 10)
    setDate(today)
    setView('take-attendance')
    loadAttendance(selectedClass.clase_id, today)
  }

  const handleSelectHistoryDate = (fecha) => {
    let fechaNormalizada
    
    if (typeof fecha === 'string') {
      fechaNormalizada = fecha
    } else {
      const d = new Date(fecha)
      fechaNormalizada = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
    
    console.log('📅 Fecha seleccionada del historial:', fechaNormalizada)
    
    setDate(fechaNormalizada)
    setView('take-attendance')
    loadAttendance(selectedClass.clase_id, fechaNormalizada)
  }

  const handleChangeStatus = (alumnoId, status) => {
    setStudents(prev => prev.map(s =>
      s.alumno_id === alumnoId ? { ...s, estado: status } : s
    ))
  }

  const handleSave = async () => {
    if (!selectedClass) return
    
    console.log('💾 Guardando asistencia:')
    console.log('   Clase ID:', selectedClass.clase_id)
    console.log('   Fecha:', date)
    console.log('   Total alumnos:', students.length)
    
    setSaving(true)
    try {
      const payload = {
        fecha: date,
        asistencias: students.map(s => ({
          alumno_id: s.alumno_id,
          estado: s.estado || 'Presente'
        }))
      }
      
      console.log('📤 Payload completo:', JSON.stringify(payload, null, 2))
      
      await teacherAPI.registerAttendance(selectedClass.clase_id, payload)
      toast.success('Asistencia guardada')
      
      // Volver al historial y recargar
      setView('history')
      loadHistorial(selectedClass.clase_id)
    } catch (error) {
      console.error('❌ Error completo:', error)
      console.error('   Response:', error.response?.data)
      toast.error(error.response?.data?.error || 'Error al guardar asistencia')
    } finally {
      setSaving(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!selectedClass) return
    try {
      const response = await teacherAPI.downloadAttendancePDF(selectedClass.clase_id, {
        fecha_inicio: dateRange.inicio,
        fecha_fin: dateRange.fin
      })
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `asistencia_${selectedClass.codigo_clase}_${dateRange.inicio}_${dateRange.fin}.pdf`
      link.click()
      window.URL.revokeObjectURL(url)
      toast.success('PDF descargado')
    } catch {
      toast.error('No se pudo descargar el PDF')
    }
  }

  const handleBack = () => {
    if (view === 'take-attendance') {
      setView('history')
      loadHistorial(selectedClass.clase_id)
    } else if (view === 'history') {
      setView('select')
      setSelectedClass(null)
    }
  }

  // Vista: Selección de clase
  if (view === 'select') {
    return (
      <div className="content-card">
        <h3>Selecciona una materia para gestionar asistencia</h3>
        {loading ? (
          <div>Cargando materias...</div>
        ) : subjects.length === 0 ? (
          <p style={{ color: '#64748b' }}>No tienes clases asignadas.</p>
        ) : (
          <div className="classes-grid">
            {subjects.map((clase) => (
              <div
                key={clase.clase_id}
                className="class-card-item"
                onClick={() => handleSelectClass(clase)}
              >
                <h4>{clase.nombre_clase}</h4>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                  Código: {clase.codigo_clase}
                </p>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                  Alumnos: {clase.total_estudiantes || 0}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  // Vista: Historial (Vista principal)
  if (view === 'history') {
    return (
      <div className="content-card">
        <div style={{ marginBottom: 20 }}>
          <button
            className="btn btn-outline"
            onClick={handleBack}
            style={{ marginBottom: 12, fontSize: '0.85rem', padding: '6px 12px' }}
          >
            <ChevronLeft size={16} /> Cambiar materia
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0 }}>
                Historial de Asistencias
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: 4 }}>
                {selectedClass.nombre_clase} ({selectedClass.codigo_clase})
              </p>
            </div>
            <button 
              className="btn btn-primary" 
              onClick={handleTakeAttendance}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={18} /> Pasar Lista
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="date"
            value={dateRange.inicio}
            onChange={(e) => setDateRange(prev => ({ ...prev, inicio: e.target.value }))}
          />
          <span>hasta</span>
          <input
            type="date"
            value={dateRange.fin}
            onChange={(e) => setDateRange(prev => ({ ...prev, fin: e.target.value }))}
          />
          <button className="btn btn-outline" onClick={() => loadHistorial(selectedClass.clase_id)}>
            Buscar
          </button>
          <button className="btn btn-outline" onClick={handleDownloadPDF}>
            <Download size={16} style={{ marginRight: 6 }} /> Descargar PDF
          </button>
        </div>

        {loading ? (
          <div>Cargando historial...</div>
        ) : historial.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            background: '#f8fafc',
            borderRadius: 12,
            border: '1px solid #e2e8f0'
          }}>
            <p style={{ color: '#64748b', marginBottom: 16 }}>
              No hay registros de asistencia en este período.
            </p>
            <button 
              className="btn btn-primary" 
              onClick={handleTakeAttendance}
            >
              <Plus size={18} style={{ marginRight: 6 }} /> Pasar Lista del Día
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {historial.map((h) => (
              <div
                key={h.fecha_asistencia}
                onClick={() => handleSelectHistoryDate(h.fecha_asistencia)}
                style={{
                  background: '#f8fafc',
                  borderRadius: 12,
                  padding: 16,
                  border: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#2c8769'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>
                    {parsearFechaSinTimezone(h.fecha_asistencia).toLocaleDateString('es-MX', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Click para editar
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: '0.85rem' }}>
                  <span>✅ Presentes: <strong>{h.presentes}</strong></span>
                  <span>❌ Ausentes: <strong>{h.ausentes}</strong></span>
                  <span>⏰ Retardos: <strong>{h.retardos}</strong></span>
                  <span>📝 Justificados: <strong>{h.justificados}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  // Vista: Tomar/Editar asistencia
  if (view === 'take-attendance') {
    const isToday = date === new Date().toISOString().slice(0, 10)
    
    return (
      <div className="content-card">
        <div style={{ marginBottom: 20 }}>
          <button
            className="btn btn-outline"
            onClick={handleBack}
            style={{ marginBottom: 12, fontSize: '0.85rem', padding: '6px 12px' }}
          >
            <ChevronLeft size={16} /> Volver al historial
          </button>

          <h3 style={{ margin: 0 }}>
            {selectedClass.nombre_clase} ({selectedClass.codigo_clase})
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: 4 }}>
            {isToday ? 'Pasando lista del día' : `Editando asistencia del ${parsearFechaSinTimezone(date).toLocaleDateString('es-MX', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
          <label style={{ fontWeight: 500, fontSize: '0.9rem' }}>Fecha:</label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              const nuevaFecha = e.target.value
              console.log('📅 Fecha cambiada a:', nuevaFecha)
              setDate(nuevaFecha)
              loadAttendance(selectedClass.clase_id, nuevaFecha)
            }}
            style={{ padding: '6px 10px' }}
          />
        </div>

        {loading ? (
          <div>Cargando lista...</div>
        ) : students.length === 0 ? (
          <p style={{ color: '#64748b' }}>No hay alumnos inscritos.</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>Alumno</th>
                  <th>Matrícula</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.alumno_id}>
                    <td>{s.nombre} {s.apellido_paterno} {s.apellido_materno}</td>
                    <td>{s.matricula}</td>
                    <td>
                      <select
                        value={s.estado || 'Presente'}
                        onChange={(e) => handleChangeStatus(s.alumno_id, e.target.value)}
                      >
                        <option value="Presente">Presente</option>
                        <option value="Ausente">Ausente</option>
                        <option value="Retardo">Retardo</option>
                        <option value="Justificado">Justificado</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
              style={{ marginTop: 12 }}
            >
              {saving ? 'Guardando...' : '💾 Guardar asistencia'}
            </button>
          </>
        )}
      </div>
    )
  }

  return null
}

function TeacherNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const { data } = await teacherAPI.getNotifications()
        setNotifications(data.data || data)
      } catch {
        toast.error('Error al cargar notificaciones')
      } finally {
        setLoading(false)
      }
    }
    loadNotifications()
  }, [])

  if (loading) return <div>Cargando notificaciones...</div>

  return (
    <div className="content-card">
      <h3>Mis Notificaciones</h3>
      {notifications.length === 0 ? (
        <p style={{ color: '#64748b' }}>No hay notificaciones.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {notifications.map((n) => (
            <div key={n.notificacion_id} style={{
              background: '#f8fafc',
              borderRadius: 12,
              padding: 16,
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <strong>{n.titulo}</strong>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {n.fecha_creacion?.split(' ')[0]}
                </span>
              </div>
              <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                {n.mensaje}
              </p>
              {n.status && (
                <span style={{
                  display: 'inline-block',
                  marginTop: 8,
                  fontSize: '0.75rem',
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: 
                    n.status === 'Aprobada' ? '#dcfce7' : 
                    n.status === 'Rechazada' ? '#fee2e2' : '#fef3c7',
                  color: 
                    n.status === 'Aprobada' ? '#166534' : 
                    n.status === 'Rechazada' ? '#991b1b' : '#92400e'
                }}>
                  {n.status}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CreateNotification() {
  const { user } = useAuth()
  const [titulo, setTitulo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [tipo, setTipo] = useState('TODOS_MIS_ALUMNOS')
  const [destinatarios, setDestinatarios] = useState([])
  const [sending, setSending] = useState(false)
  
  const [misAlumnos, setMisAlumnos] = useState([])
  const [misMaterias, setMisMaterias] = useState([])
  const [loading, setLoading] = useState(true)
  
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const loadDestinatarios = async () => {
      try {
        const { data } = await teacherAPI.getDestinatarios()
        setMisAlumnos(data.data.mis_alumnos || [])
        setMisMaterias(data.data.mis_materias || [])
      } catch {
        toast.error('Error al cargar destinatarios')
      } finally {
        setLoading(false)
      }
    }
    loadDestinatarios()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (tipo !== 'TODOS_MIS_ALUMNOS' && destinatarios.length === 0) {
      toast.error('Debes seleccionar al menos un destinatario')
      return
    }
    
    setSending(true)
    try {
      const payload = {
        titulo,
        mensaje,
        tipo_destinatario: tipo,
        destinatarios: tipo === 'TODOS_MIS_ALUMNOS' ? [] : destinatarios
      }
      await teacherAPI.createNotification(payload)
      toast.success('Notificación enviada. Pendiente de aprobación.')
      setTitulo('')
      setMensaje('')
      setDestinatarios([])
      setTipo('TODOS_MIS_ALUMNOS')
      setSearchTerm('')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al crear notificación')
    } finally {
      setSending(false)
    }
  }

  const alumnosFiltrados = misAlumnos.filter(a => {
    const searchLower = searchTerm.toLowerCase()
    const nombreCompleto = `${a.nombre} ${a.apellido_paterno} ${a.apellido_materno}`.toLowerCase()
    const matricula = a.matricula?.toLowerCase() || ''
    const grupo = `${a.grado}${a.grupo}`.toLowerCase()
    return nombreCompleto.includes(searchLower) || matricula.includes(searchLower) || grupo.includes(searchLower)
  })

  if (loading) return <div>Cargando...</div>

  return (
    <div className="content-card">
      <h3 style={{ marginBottom: 12 }}>Crear Notificación</h3>
      <div style={{ 
        background: '#eff6ff', 
        border: '1px solid #bfdbfe', 
        borderRadius: 10, 
        padding: 12,
        marginBottom: 24,
        fontSize: '0.85rem',
        color: '#1e40af'
      }}>
        ℹ️ Tu notificación será revisada por un administrador antes de ser enviada a los alumnos.
      </div>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="form-row">
          <label style={{ fontWeight: 600, marginBottom: 8, display: 'block' }}>Título de la notificación</label>
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej. Recordatorio de tarea, aviso de examen, cambio de horario..."
            required
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              fontSize: '0.95rem',
              background: '#ffffff',
              width: '100%'
            }}
          />
        </div>

        <div className="form-row">
          <label style={{ fontWeight: 600, marginBottom: 8, display: 'block' }}>¿A quién va dirigida?</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => { setTipo('TODOS_MIS_ALUMNOS'); setDestinatarios([]); setSearchTerm('') }}
              className={`pill-btn ${tipo === 'TODOS_MIS_ALUMNOS' ? 'pill-btn-active' : ''}`}
            >
              Todos mis alumnos
            </button>
            <button
              type="button"
              onClick={() => { setTipo('ALUMNOS_CLASE'); setDestinatarios([]); setSearchTerm('') }}
              className={`pill-btn ${tipo === 'ALUMNOS_CLASE' ? 'pill-btn-active' : ''}`}
            >
              Por materia
            </button>
            <button
              type="button"
              onClick={() => { setTipo('ALUMNOS_ESPECIFICOS'); setDestinatarios([]); setSearchTerm('') }}
              className={`pill-btn ${tipo === 'ALUMNOS_ESPECIFICOS' ? 'pill-btn-active' : ''}`}
            >
              Alumnos específicos
            </button>
          </div>
        </div>

        {tipo === 'ALUMNOS_CLASE' && (
          <div className="form-row">
            <label style={{ fontWeight: 600, marginBottom: 8, display: 'block' }}>
              Selecciona materia(s) - Haz clic para seleccionar
            </label>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              maxHeight: 280,
              overflowY: 'auto',
              padding: 8,
              background: '#f8fafc',
              borderRadius: 10,
              border: '1px solid #e2e8f0'
            }}>
              {misMaterias.map(m => {
                const selected = destinatarios.includes(m.clase_id)
                return (
                  <div
                    key={m.clase_id}
                    onClick={() => {
                      setDestinatarios(prev =>
                        selected
                          ? prev.filter(id => id !== m.clase_id)
                          : [...prev, m.clase_id]
                      )
                    }}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: selected ? '2px solid #16a34a' : '1px solid #e2e8f0',
                      background: selected ? '#f0fdf4' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.9rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{m.nombre_clase}</div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>
                        Código: {m.codigo_clase}
                      </div>
                    </div>
                    <div style={{ 
                      fontSize: '0.8rem', 
                      color: selected ? '#16a34a' : '#64748b',
                      fontWeight: 500 
                    }}>
                      {m.total_alumnos} alumnos
                    </div>
                  </div>
                )
              })}
            </div>
            {destinatarios.length > 0 && (
              <p style={{ marginTop: 6, fontSize: '0.85rem', color: '#16a34a', fontWeight: 500 }}>
                ✓ {destinatarios.length} {destinatarios.length === 1 ? 'materia seleccionada' : 'materias seleccionadas'}
              </p>
            )}
          </div>
        )}

        {tipo === 'ALUMNOS_ESPECIFICOS' && (
          <div className="form-row">
            <label style={{ fontWeight: 600, marginBottom: 8, display: 'block' }}>
              Selecciona alumno(s)
            </label>
            
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={18} style={{ 
                position: 'absolute', 
                left: 12, 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: '#64748b' 
              }} />
              <input
                type="text"
                placeholder="Buscar por nombre, matrícula o grupo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: '10px 14px 10px 40px',
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.9rem',
                  background: '#ffffff',
                  width: '100%'
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#64748b',
                    padding: 4
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div style={{
              maxHeight: 320,
              overflowY: 'auto',
              padding: 8,
              borderRadius: 10,
              border: '1px solid #e2e8f0',
              background: '#f8fafc'
            }}>
              {alumnosFiltrados.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                  No se encontraron alumnos
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {alumnosFiltrados.map(a => {
                    const selected = destinatarios.includes(a.alumno_id)
                    return (
                      <div
                        key={a.alumno_id}
                        onClick={() => {
                          setDestinatarios(prev =>
                            selected
                              ? prev.filter(id => id !== a.alumno_id)
                              : [...prev, a.alumno_id]
                          )
                        }}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 8,
                          border: selected ? '2px solid #16a34a' : '1px solid #e2e8f0',
                          background: selected ? '#f0fdf4' : '#ffffff',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 500, fontSize: '0.9rem', color: '#0f172a' }}>
                            {a.apellido_paterno} {a.apellido_materno} {a.nombre}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                            {a.matricula} · {a.grado}°{a.grupo}
                          </div>
                        </div>
                        {selected && (
                          <div style={{
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            background: '#16a34a',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.7rem',
                            fontWeight: 700
                          }}>
                            ✓
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {destinatarios.length > 0 && (
              <p style={{ marginTop: 8, fontSize: '0.85rem', color: '#16a34a', fontWeight: 500 }}>
                ✓ {destinatarios.length} {destinatarios.length === 1 ? 'alumno seleccionado' : 'alumnos seleccionados'}
              </p>
            )}
          </div>
        )}

        <div className="form-row">
          <label style={{ fontWeight: 600, marginBottom: 8, display: 'block' }}>Mensaje</label>
          <textarea
            rows={6}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Escribe tu mensaje aquí..."
            required
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              fontSize: '0.95rem',
              background: '#ffffff',
              width: '100%',
              resize: 'vertical',
              fontFamily: 'inherit'
            }}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={sending}
          style={{ fontSize: '1rem', padding: '12px 20px' }}
        >
          {sending ? 'Enviando...' : '📤 Enviar notificación'}
        </button>
      </form>
    </div>
  )
}

export default function TeacherDashboard() {
  const { user, logout } = useAuth()
  const [active, setActive] = useState('perfil')
  const [selectedClass, setSelectedClass] = useState(null)

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2 style={{ color: 'white', fontSize: '1.2rem' }}>Maestro CONALEP</h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', marginTop: 4 }}>
            {user?.nombre} {user?.apellido_paterno}
          </p>
        </div>
        <nav>
          <button
            className={`nav-link ${active === 'perfil' ? 'active' : ''}`}
            onClick={() => setActive('perfil')}
          >
            <User size={18} /> Perfil
          </button>
          <button
            className={`nav-link ${active === 'clases' ? 'active' : ''}`}
            onClick={() => setActive('clases')}
          >
            <BookOpen size={18} /> Mis Clases
          </button>
          <button
            className={`nav-link ${active === 'asistencia' ? 'active' : ''}`}
            onClick={() => setActive('asistencia')}
          >
            <ClipboardList size={18} /> Asistencia
          </button>
          <button
            className={`nav-link ${active === 'notificaciones' ? 'active' : ''}`}
            onClick={() => setActive('notificaciones')}
          >
            <Bell size={18} /> Notificaciones
          </button>
          <button
            className={`nav-link ${active === 'crear-notificacion' ? 'active' : ''}`}
            onClick={() => setActive('crear-notificacion')}
          >
            <Megaphone size={18} /> Enviar aviso
          </button>
        </nav>
        <button className="nav-link" onClick={logout} style={{ marginTop: 'auto' }}>
          <LogOut size={18} /> Cerrar sesión
        </button>
      </aside>

      <main className="main-content">
        <header style={{ marginBottom: 30 }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            {active === 'perfil' ? 'Mi Perfil' :
             active === 'clases' ? 'Mis Clases' :
             active === 'asistencia' ? 'Gestión de Asistencia' :
             active === 'notificaciones' ? 'Mis Notificaciones' :
             'Crear Notificación'}
          </h2>
          <p style={{ color: '#64748b', marginTop: 6, fontSize: '0.95rem' }}>
            {active === 'perfil' ? 'Información personal de contacto' :
             active === 'clases' ? 'Clases que impartes' :
             active === 'asistencia' ? 'Registra y gestiona asistencia de tus alumnos' :
             active === 'notificaciones' ? 'Avisos enviados y su estado' :
             'Envía comunicados a tus alumnos'}
          </p>
        </header>

        {active === 'perfil' && <TeacherProfile />}
        {active === 'clases' && (
          <TeacherSubjects onSelectClass={setSelectedClass} />
        )}
        {active === 'asistencia' && <TeacherAttendance />}
        {active === 'notificaciones' && <TeacherNotifications />}
        {active === 'crear-notificacion' && <CreateNotification />}
      </main>
    </div>
  )
}

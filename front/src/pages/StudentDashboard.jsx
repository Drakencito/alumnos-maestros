import { useState, useEffect } from 'react'
import { User, BookOpen, Bell, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { studentAPI } from '../services/api'
import toast from 'react-hot-toast'

function StudentProfile() {
  const [profile, setProfile] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await studentAPI.getProfile()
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
      await studentAPI.updateProfile({
        telefono_contacto: profile.telefono_contacto || null,
        direccion: profile.direccion || null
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
    <div className="content-card">
      <h3>Mi Perfil</h3>
      <p style={{ color: '#64748b', marginBottom: 20 }}>
        Solo puedes editar teléfono y dirección. El resto lo gestiona administración.
      </p>

      <form onSubmit={handleSave} className="form-grid">
        <div className="form-row">
          <label>Nombre completo</label>
          <input
            value={`${profile.nombre} ${profile.apellido_paterno} ${profile.apellido_materno || ''}`}
            disabled
          />
        </div>
        <div className="form-row">
          <label>Matrícula</label>
          <input value={profile.matricula || ''} disabled />
        </div>
        <div className="form-row">
          <label>Correo institucional</label>
          <input value={profile.email} disabled />
        </div>
        <div className="form-row">
          <label>Grado y grupo</label>
          <input value={`${profile.grado}${profile.grupo}`} disabled />
        </div>

        <div className="form-row">
          <label>Teléfono de contacto</label>
          <input
            name="telefono_contacto"
            value={profile.telefono_contacto || ''}
            onChange={handleChange}
          />
        </div>
        <div className="form-row">
          <label>Dirección</label>
          <textarea
            name="direccion"
            value={profile.direccion || ''}
            onChange={handleChange}
            rows={3}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving}
          style={{ marginTop: 10 }}
        >
          {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  )
}

function StudentSubjects() {
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        const { data } = await studentAPI.getSubjects()
        setSubjects(data.data || data)
      } catch {
        toast.error('Error al cargar materias')
      } finally {
        setLoading(false)
      }
    }
    loadSubjects()
  }, [])

  if (loading) return <div>Cargando materias...</div>

  return (
    <div className="content-card">
      <h3>Mis Materias</h3>
      {subjects.length === 0 ? (
        <p style={{ color: '#64748b' }}>No tienes materias asignadas.</p>
      ) : (
        <div className="classes-grid">
          {subjects.map((clase) => (
            <div key={clase.clase_id} className="class-card-item">
              <h4>{clase.nombre_clase}</h4>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                Código: {clase.codigo_clase}
              </p>
              {clase.profesor_nombre && (
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: 8 }}>
                  Profesor: {clase.profesor_nombre} {clase.profesor_apellido_paterno}
                </p>
              )}
              {clase.fecha_inscripcion && (
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: 4 }}>
                  Inscrito: {new Date(clase.fecha_inscripcion).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StudentNotifications() {
    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(true)
  
    useEffect(() => {
      const loadNotifications = async () => {
        try {
          const { data } = await studentAPI.getNotifications()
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
          <p style={{ color: '#64748b' }}>No tienes notificaciones.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notifications.map((n) => (
              <div
                key={n.notificacion_id}
                style={{
                  background: '#f8fafc',
                  borderRadius: 12,
                  padding: 16,
                  border: '1px solid #e2e8f0'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>{n.titulo}</strong>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {n.fecha_creacion?.split(' ')[0]}
                  </span>
                </div>
                
                {/* NUEVO: Mostrar quién envía */}
                {n.enviado_por && (
                  <p style={{ 
                    fontSize: '0.8rem', 
                    color: '#64748b', 
                    marginBottom: 8,
                    fontStyle: 'italic'
                  }}>
                    De: {n.enviado_por}
                  </p>
                )}
                
                <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                  {n.mensaje}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }
  

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const [active, setActive] = useState('perfil')

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2 style={{ color: 'white', fontSize: '1.2rem' }}>Alumno CONALEP</h2>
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
            className={`nav-link ${active === 'materias' ? 'active' : ''}`}
            onClick={() => setActive('materias')}
          >
            <BookOpen size={18} /> Materias
          </button>
          <button
            className={`nav-link ${active === 'notificaciones' ? 'active' : ''}`}
            onClick={() => setActive('notificaciones')}
          >
            <Bell size={18} /> Notificaciones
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
             active === 'materias' ? 'Mis Materias' : 
             'Mis Notificaciones'}
          </h2>
          <p style={{ color: '#64748b', marginTop: 6, fontSize: '0.95rem' }}>
            {active === 'perfil' ? 'Información personal y datos de contacto' :
             active === 'materias' ? 'Materias en las que estás inscrito' :
             'Avisos y comunicados importantes'}
          </p>
        </header>

        {active === 'perfil' && <StudentProfile />}
        {active === 'materias' && <StudentSubjects />}
        {active === 'notificaciones' && <StudentNotifications />}
      </main>
    </div>
  )
}

import { useState } from 'react'
import { Mail, Lock, GraduationCap } from 'lucide-react'
import { authAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [step, setStep] = useState(1) // 1: email, 2: OTP
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()

  const handleRequestOTP = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await authAPI.requestOTP(email)
      toast.success('Código enviado a tu correo')
      setStep(2)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al enviar código')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const { data } = await authAPI.verifyOTP(email, code)
      toast.success(`¡Bienvenido ${data.user.nombre}!`)
      login(data.token, data.user)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Código inválido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #023D54 0%, #2c8769 100%)',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '50px',
        maxWidth: '450px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{textAlign: 'center', marginBottom: '40px'}}>
          <div style={{
            background: 'linear-gradient(135deg, #2c8769, #023D54)',
            width: '80px',
            height: '80px',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <GraduationCap size={40} color="white" />
          </div>
          <h1 style={{fontSize: '1.8rem', color: '#023D54', marginBottom: '8px', fontWeight: 700}}>
            CONALEP 022
          </h1>
          <p style={{color: '#64748b', fontSize: '0.95rem'}}>
            {step === 1 ? 'Ingresa tu correo institucional' : 'Ingresa el código enviado'}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleRequestOTP}>
            <div style={{marginBottom: '20px'}}>
              <label style={{display: 'block', marginBottom: '8px', color: '#334155', fontWeight: 500}}>
                <Mail size={18} style={{verticalAlign: 'middle', marginRight: '8px'}} />
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tucorreo@conalep.edu.mx"
                required
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  fontSize: '1rem'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px',
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #2c8769, #246e55)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '1.05rem',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 15px rgba(44, 135, 105, 0.3)'
              }}
            >
              {loading ? 'Enviando...' : 'Enviar Código'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP}>
            <div style={{marginBottom: '20px'}}>
              <label style={{display: 'block', marginBottom: '8px', color: '#334155', fontWeight: 500}}>
                <Lock size={18} style={{verticalAlign: 'middle', marginRight: '8px'}} />
                Código de 6 Dígitos
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                required
                maxLength={6}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  fontSize: '1.5rem',
                  textAlign: 'center',
                  letterSpacing: '8px'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading || code.length !== 6}
              style={{
                width: '100%',
                padding: '14px',
                background: (loading || code.length !== 6) ? '#94a3b8' : 'linear-gradient(135deg, #2c8769, #246e55)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '1.05rem',
                fontWeight: 600,
                cursor: (loading || code.length !== 6) ? 'not-allowed' : 'pointer',
                marginBottom: '15px'
              }}
            >
              {loading ? 'Verificando...' : 'Verificar Código'}
            </button>

            <button
              type="button"
              onClick={() => { setStep(1); setCode(''); }}
              style={{
                width: '100%',
                padding: '12px',
                background: 'transparent',
                color: '#64748b',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                cursor: 'pointer'
              }}
            >
              Volver
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

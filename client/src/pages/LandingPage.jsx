import { useNavigate } from 'react-router-dom'
import { isLoggedIn } from '../hooks/useAuth'

export default function LandingPage() {
  const navigate = useNavigate()

  function handleHost() {
    navigate(isLoggedIn() ? '/dashboard' : '/auth')
  }

  function handleJoin() {
    navigate('/join')
  }

  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>



      <div className="fade-up" style={{ textAlign: 'center', maxWidth: 600, padding: 24, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ marginBottom: 16 }}>
          <span className="mat xl" style={{ color: 'var(--aws-orange)', fontSize: 48 }}>bolt</span>
        </div>
        <h1 style={{ fontSize: 48, fontWeight: 900, letterSpacing: '-.5px', marginBottom: 8, lineHeight: 1.1 }}>
          Builder <span style={{ color: 'var(--aws-orange)' }}>Challenge</span>
        </h1>
        <p style={{ fontSize: 18, color: 'var(--text2)', marginBottom: 8, lineHeight: 1.5 }}>
          Interactive AWS Builder Center Challenge
        </p>
        <p style={{ fontSize: 14, color: 'var(--text3)', marginBottom: 40 }}>
          Create, host, and play live quizzes with instant results and leaderboards
        </p>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            id="btn-host"
            className="btn btn-primary btn-lg"
            onClick={handleHost}
            style={{ minWidth: 200, fontSize: 16, padding: '16px 32px' }}
          >
            <span className="mat">person</span>
            Host a Quiz
          </button>
          <button
            id="btn-join"
            className="btn btn-ghost btn-lg"
            onClick={handleJoin}
            style={{ minWidth: 200, fontSize: 16, padding: '16px 32px' }}
          >
            <span className="mat">group_add</span>
            Join a Quiz
          </button>
        </div>

      </div>
    </div>
  )
}
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { getQuizzes, deleteQuiz, createSession } from '../api/quizApi'

export default function HostDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const [quizzes, setQuizzes]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [fetchError, setFetchError] = useState(null)
  const [launching, setLaunching] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  // Error message passed via navigation state (e.g. from unauthorized host redirect)
  const [redirectError, setRedirectError] = useState(location.state?.error || null)

  useEffect(() => {
    getQuizzes()
      .then(data => setQuizzes(data.quizzes || []))
      .catch(err => {
        if (err.response?.status === 401) {
          // JWT expired — send user back to auth
          navigate('/auth')
        } else {
          setFetchError(err.response?.data?.error || 'Failed to load quizzes')
        }
      })
      .finally(() => setLoading(false))
  }, [navigate])

  function handleCreate() {
    setSidebarOpen(false)
    navigate('/quiz/new')
  }

  function handleEdit(id) {
    navigate(`/quiz/${id}/edit`)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this quiz?')) return
    await deleteQuiz(id)
    setQuizzes(prev => prev.filter(q => q._id !== id))
  }

  async function handleLaunch(quizId) {
    setLaunching(quizId)
    try {
      const data = await createSession(quizId)
      navigate(`/lobby/${data.roomCode}`)
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to launch session')
      setLaunching(null)
    }
  }

  const tagColors = [
    { bg: 'var(--aws-orange-light)', color: 'var(--aws-orange)', border: 'var(--aws-orange-border)' },
    { bg: 'var(--success-light)', color: 'var(--success)', border: 'var(--success-border)' },
    { bg: 'rgba(245,158,11,.1)', color: '#fbbf24', border: 'rgba(245,158,11,.2)' },
    { bg: 'rgba(239,68,68,.1)', color: '#f87171', border: 'rgba(239,68,68,.2)' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <div className="host-layout">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} activePage="dashboard" />

        {/* Main */}
        <div className="main-content scroll-area">
          <div style={{ maxWidth: 1400, margin: '0 auto', width: '100%' }}>
          <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 36 }}>
            <div>
              <div className="badge" style={{ background: 'var(--aws-orange-light)', color: 'var(--aws-orange)', border: '1px solid var(--aws-orange-border)', padding: '4px 12px', fontSize: 10, letterSpacing: '1px', marginBottom: 12 }}>
                AWS BUILDER CENTER
              </div>
              <div className="page-title" style={{ fontSize: 32 }}>Dashboard</div>
              <div className="page-sub" style={{ fontSize: 15, marginTop: 4 }}>Create, manage, and launch your Builder Challenges</div>
            </div>
            <button className="btn btn-primary btn-lg" onClick={handleCreate} style={{ padding: '14px 24px', fontSize: 14, boxShadow: 'var(--shadow-md)' }}>
              <span className="mat sm">add</span>New Challenge
            </button>
          </div>

          {/* Redirect error banner (e.g. unauthorized lobby access) */}
          {redirectError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)', borderRadius: 'var(--r)', padding: '12px 16px', marginBottom: 20 }}>
              <span className="mat sm" style={{ color: '#f87171' }}>lock</span>
              <span style={{ fontSize: 14, color: '#f87171', flex: 1 }}>{redirectError}</span>
              <button onClick={() => setRedirectError(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', padding: 0 }}>
                <span className="mat sm">close</span>
              </button>
            </div>
          )}

          {/* Stats */}
          <div className="grid-4" style={{ marginBottom: 40 }}>
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Challenges</div>
                <div className="stat-val" style={{ color: 'var(--aws-orange)' }}>{quizzes.length}</div>
              </div>
              <div style={{ marginTop: 16 }}><span className="mat sm" style={{ color: 'var(--aws-orange)', opacity: 0.5 }}>analytics</span></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Questions</div>
                <div className="stat-val" style={{ color: 'var(--navy)' }}>{quizzes.reduce((s, q) => s + (q.questions?.length || 0), 0)}</div>
              </div>
              <div style={{ marginTop: 16 }}><span className="mat sm" style={{ color: 'var(--navy)', opacity: 0.3 }}>help_outline</span></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Ready to Launch</div>
                <div className="stat-val" style={{ color: 'var(--green-l)' }}>{quizzes.filter(q => q.questions?.length > 0).length}</div>
              </div>
              <div style={{ marginTop: 16 }}><span className="mat sm" style={{ color: 'var(--green-l)', opacity: 0.5 }}>rocket_launch</span></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Status</div>
                <div className="stat-val" style={{ fontSize: 18, color: 'var(--green-l)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--green-l)' }}></span>
                  Active
                </div>
              </div>
              <div style={{ marginTop: 16 }}><span className="mat sm" style={{ color: 'var(--green-l)', opacity: 0.5 }}>check_circle</span></div>
            </div>
          </div>

          {/* Quiz list header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: 20, margin: 0 }}>My Challenges</h2>
          </div>

          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : fetchError ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text3)' }}>
              <span className="mat xl" style={{ fontSize: 48, marginBottom: 16, display: 'block', opacity: 0.3 }}>error_outline</span>
              <p style={{ fontSize: 16, marginBottom: 8 }}>Could not load quizzes</p>
              <p style={{ fontSize: 13, color: 'var(--red, #f87171)', marginBottom: 20 }}>{fetchError}</p>
              <button className="btn btn-ghost" onClick={() => window.location.reload()}>Retry</button>
            </div>
          ) : quizzes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text3)' }}>
              <span className="mat xl" style={{ fontSize: 48, marginBottom: 16, display: 'block', opacity: 0.3 }}>quiz</span>
              <p style={{ fontSize: 16, marginBottom: 20 }}>No challenges yet</p>
              <button className="btn btn-primary" onClick={handleCreate}>
                <span className="mat sm">add</span>Create your first challenge
              </button>
            </div>
          ) : (
            <div className="grid-2" style={{ gap: 16 }}>
              {quizzes.map((quiz, idx) => {
                const colors = tagColors[idx % tagColors.length]
                return (
                  <div key={quiz._id} className="quiz-card">
                    <div className="quiz-card-body">
                      <div
                        className="badge"
                        style={{ background: 'var(--bg4)', color: 'var(--text2)', border: '1px solid var(--border)', marginBottom: 12 }}
                      >
                        {quiz.questions?.length || 0} Questions
                      </div>
                      <div className="quiz-card-title" style={{ fontSize: 18, marginBottom: 8 }}>{quiz.title}</div>
                      <div className="quiz-card-meta">
                        <span><span className="mat sm">calendar_today</span> {new Date(quiz.createdAt).toLocaleDateString()}</span>
                        {quiz.description && <span style={{ opacity: 0.6 }}>{quiz.description.slice(0, 40)}</span>}
                      </div>
                    </div>
                    <div className="quiz-card-footer">
                      <div style={{ fontSize: 13, color: 'var(--text2)' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text)' }}>{quiz.questions?.length || 0}</span> Questions
                      </div>
                      <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(quiz._id)}>
                          <span className="mat sm">edit</span>
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(quiz._id)}>
                          <span className="mat sm">delete</span>
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleLaunch(quiz._id)}
                          disabled={launching === quiz._id}
                        >
                          {launching === quiz._id ? '...' : 'Launch →'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Add quiz card */}
              <div
                className="quiz-card"
                style={{
                  border: '2px dashed var(--border)', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 12,
                  minHeight: 180, cursor: 'pointer', background: 'transparent',
                  padding: 24, textAlign: 'center',
                }}
                onClick={handleCreate}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--aws-orange)';
                  e.currentTarget.style.background = 'var(--aws-orange-light)';
                  e.currentTarget.querySelector('.mat').style.color = 'var(--aws-orange)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.querySelector('.mat').style.color = 'var(--text3)';
                }}
              >
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
                  <span className="mat" style={{ color: 'var(--text3)', transition: 'color 0.2s' }}>add</span>
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>Create New Challenge</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)' }}>Build and launch a new interactive Builder Challenge</div>
                </div>
              </div>
            </div>
          )}

          {/* Product context section */}
          <div style={{ marginTop: 60, padding: 32, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r3)', display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--aws-orange-light)', color: 'var(--aws-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span className="mat lg">campaign</span>
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', marginBottom: 6 }}>Build. Engage. Challenge.</div>
              <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.5 }}>
                Create interactive challenges to introduce students to AWS Builder Center and encourage participation.
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  )
}
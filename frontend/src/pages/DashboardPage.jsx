import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyEnrollments, getAllProgress, getRecommendations } from '../services/api'
import CourseCard from '../components/CourseCard'

export default function DashboardPage() {
  const { user }  = useAuth()
  const navigate  = useNavigate()
  const [enrollments,  setEnrollments]  = useState([])
  const [progressMap,  setProgressMap]  = useState({})
  const [recommended,  setRecommended]  = useState([])
  const [loading,      setLoading]      = useState(true)

  useEffect(() => {
    Promise.all([getMyEnrollments(), getAllProgress(), getRecommendations(6)])
      .then(([enrRes, progRes, recRes]) => {
        setEnrollments(enrRes.data.enrollments || [])
        const map = {}
        ;(progRes.data.progresses || []).forEach(p => { map[p.course_id] = p.percentage })
        setProgressMap(map)
        setRecommended(recRes.data.recommended || [])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const completed   = enrollments.filter(e => e.status === 'completed').length
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((a, e) => a + (progressMap[e.course_id] || 0), 0) / enrollments.length)
    : 0

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div className="page">
      <div className="page-header">
        <h2>Welcome back, {user?.name?.split(' ')[0]} 👋</h2>
        <p>Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { icon:'📚', val: enrollments.length, label:'Enrolled Courses', bg:'var(--accentbg)', col:'var(--accent2)' },
          { icon:'✅', val: completed,           label:'Completed',        bg:'var(--greenbg)',  col:'var(--green)'  },
          { icon:'📈', val: avgProgress+'%',     label:'Avg Progress',     bg:'var(--amberbg)',  col:'var(--amber)'  },
          { icon:'🎯', val: recommended.length,  label:'Recommended',      bg:'var(--pinkbg)',   col:'var(--pink)'   },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background:s.bg, color:s.col }}>{s.icon}</div>
            <div className="stat-num">{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Continue Learning */}
      {enrollments.length > 0 && (
        <div className="section">
          <div className="section-header">
            <h3>Continue Learning</h3>
            <span className="see-all" onClick={() => navigate('/enrolled')}>View all →</span>
          </div>
          {enrollments.slice(0, 3).map(e => {
            const c   = e.course
            if (!c) return null
            const pct = progressMap[e.course_id] || 0
            return (
              <div key={e.id} onClick={() => navigate(`/courses/${e.course_id}`)}
                style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:14, padding:'1rem 1.25rem', display:'grid', gridTemplateColumns:'auto 1fr auto', gap:'1rem', alignItems:'center', cursor:'pointer', marginBottom:'0.75rem', transition:'all 0.2s' }}
                onMouseEnter={ev => { ev.currentTarget.style.borderColor='var(--border2)'; ev.currentTarget.style.transform='translateX(3px)' }}
                onMouseLeave={ev => { ev.currentTarget.style.borderColor='var(--border)'; ev.currentTarget.style.transform='none' }}>
                <div style={{ width:52, height:52, borderRadius:12, background:(c.color||'#6c63ff')+'22', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.6rem' }}>{c.emoji}</div>
                <div>
                  <div style={{ fontFamily:'Sora', fontWeight:600, marginBottom:'0.2rem' }}>{c.title}</div>
                  <div style={{ fontSize:'0.8rem', color:'var(--text2)', marginBottom:'0.4rem' }}>{c.category} · {c.level}</div>
                  <div className="progress-bar-wrap">
                    <div className={`progress-bar-fill ${pct===100?'green':''}`} style={{ width:pct+'%' }} />
                  </div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text3)', marginTop:'0.25rem' }}>{pct}% complete</div>
                </div>
                <div style={{ fontFamily:'Sora', fontWeight:700, fontSize:'1.1rem', color: pct===100?'var(--green)':'var(--text)' }}>{pct}%</div>
              </div>
            )
          })}
        </div>
      )}

      {/* AI Recommendations */}
      {recommended.length > 0 && (
        <div className="section">
          <div className="section-header">
            <h3>🤖 Recommended For You</h3>
            <span className="see-all" onClick={() => navigate('/courses')}>Browse all →</span>
          </div>
          <div style={{ background:'linear-gradient(135deg,var(--accentbg),var(--pinkbg))', border:'1px solid var(--border2)', borderRadius:16, padding:'1.25rem 1.5rem', marginBottom:'1.25rem', display:'flex', gap:'1rem', alignItems:'center' }}>
            <span style={{ fontSize:'2rem' }}>🎯</span>
            <div>
              <div style={{ fontFamily:'Sora', fontWeight:600, marginBottom:'0.2rem' }}>Personalized just for you</div>
              <div style={{ fontSize:'0.85rem', color:'var(--text2)' }}>
                Based on your interests in <strong>{user?.interests?.join(', ') || 'learning'}</strong>
              </div>
            </div>
          </div>
          <div className="courses-grid">
            {recommended.slice(0, 4).map(c => (
              <CourseCard key={c.id} course={c} enrolled={false} />
            ))}
          </div>
        </div>
      )}

      {enrollments.length === 0 && recommended.length === 0 && (
        <div className="empty-state">
          <div className="icon">🚀</div>
          <h3>Start your learning journey</h3>
          <p>Browse our courses and enroll in something amazing today.</p>
          <button className="btn-primary" style={{ marginTop:'1rem' }} onClick={() => navigate('/courses')}>
            Browse Courses
          </button>
        </div>
      )}
    </div>
  )
}

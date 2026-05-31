import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyEnrollments, getAllProgress } from '../services/api'

export default function EnrolledPage() {
  const [enrollments, setEnrollments] = useState([])
  const [progressMap, setProgressMap] = useState({})
  const [loading,     setLoading]     = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([getMyEnrollments(), getAllProgress()])
      .then(([eRes, pRes]) => {
        setEnrollments(eRes.data.enrollments || [])
        const map = {}
        ;(pRes.data.progresses || []).forEach(p => { map[p.course_id] = p.percentage })
        setProgressMap(map)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div className="page">
      <div className="page-header">
        <h2>My Courses</h2>
        <p>{enrollments.length} course{enrollments.length !== 1 ? 's' : ''} enrolled</p>
      </div>

      {enrollments.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📚</div>
          <h3>No courses yet</h3>
          <p>Browse our catalog and enroll in something great.</p>
          <button className="btn-primary" style={{ marginTop:'1rem' }} onClick={() => navigate('/courses')}>
            Browse Courses
          </button>
        </div>
      ) : (
        enrollments.map(e => {
          const c   = e.course
          if (!c) return null
          const pct = progressMap[e.course_id] || 0
          return (
            <div key={e.id} onClick={() => navigate(`/courses/${e.course_id}`)}
              style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:14, padding:'1.25rem', display:'grid', gridTemplateColumns:'auto 1fr auto', gap:'1rem', alignItems:'center', cursor:'pointer', marginBottom:'0.75rem', transition:'all 0.2s' }}
              onMouseEnter={ev => { ev.currentTarget.style.borderColor='var(--border2)'; ev.currentTarget.style.transform='translateX(3px)' }}
              onMouseLeave={ev => { ev.currentTarget.style.borderColor='var(--border)'; ev.currentTarget.style.transform='none' }}>

              <div style={{ width:56, height:56, borderRadius:12, background:(c.color||'#6c63ff')+'22', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.75rem' }}>
                {c.emoji}
              </div>

              <div>
                <div style={{ fontFamily:'Sora', fontWeight:600, marginBottom:'0.2rem' }}>{c.title}</div>
                <div style={{ fontSize:'0.8rem', color:'var(--text2)', marginBottom:'0.5rem' }}>
                  {c.category} · {c.level} · {c.duration}
                </div>
                <div className="progress-bar-wrap">
                  <div className={`progress-bar-fill ${pct===100?'green':''}`} style={{ width:pct+'%' }} />
                </div>
                <div style={{ fontSize:'0.72rem', color:'var(--text3)', marginTop:'0.25rem' }}>
                  {pct === 100 ? '✅ Completed' : pct + '% complete'}
                </div>
              </div>

              <div style={{ fontFamily:'Sora', fontWeight:700, fontSize:'1.15rem', textAlign:'right', color: pct===100?'var(--green)':'var(--text)' }}>
                {pct}%
                {pct === 100 && <div style={{ fontSize:'0.68rem', color:'var(--green)', fontWeight:600, marginTop:'0.15rem' }}>DONE</div>}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

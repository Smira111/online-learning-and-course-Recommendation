import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMyEnrollments, getAllProgress, updateProfile } from '../services/api'

const INTERESTS = ['Web Development','Data Science','AI/ML','Cybersecurity','DevOps','Design']
const SKILLS    = ['JavaScript','Python','React','Node.js','ML','Security','DevOps','Design']

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [progressMap, setProgressMap] = useState({})
  const [editing,     setEditing]     = useState(false)
  const [form,        setForm]        = useState({ name: user?.name||'', interests: user?.interests||[], skills: user?.skills||[] })
  const [saving,      setSaving]      = useState(false)
  const [toast,       setToast]       = useState('')

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  useEffect(() => {
    Promise.all([getMyEnrollments(), getAllProgress()])
      .then(([eRes, pRes]) => {
        setEnrollments(eRes.data.enrollments || [])
        const map = {}
        ;(pRes.data.progresses || []).forEach(p => { map[p.course_id] = p.percentage })
        setProgressMap(map)
      }).catch(console.error)
  }, [])

  const toggle = (field, val) =>
    setForm(f => ({ ...f, [field]: f[field].includes(val) ? f[field].filter(x => x !== val) : [...f[field], val] }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await updateProfile(form)
      updateUser(res.data.user)
      setEditing(false)
      showToast('✅ Profile updated!')
    } catch { showToast('Failed to update profile.') }
    finally { setSaving(false) }
  }

  const completed   = enrollments.filter(e => e.status === 'completed').length
  const initials    = user?.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'U'

  return (
    <div className="page">
      <div className="page-header"><h2>My Profile</h2></div>

      <div className="card" style={{ marginBottom:'1.5rem' }}>

        {/* Avatar + name row */}
        <div style={{ display:'flex', alignItems:'center', gap:'1.5rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
          <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,#6c63ff,#ff6eb4)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Sora', fontSize:'1.75rem', fontWeight:700, color:'#fff', flexShrink:0 }}>
            {initials}
          </div>
          <div style={{ flex:1 }}>
            <h3 style={{ fontSize:'1.3rem', marginBottom:'0.15rem' }}>{user?.name}</h3>
            <p style={{ color:'var(--text2)', fontSize:'0.88rem' }}>{user?.email}</p>
            <span style={{ fontSize:'0.72rem', background:'var(--accentbg)', color:'var(--accent2)', padding:'0.2rem 0.65rem', borderRadius:100, fontWeight:600, marginTop:'0.35rem', display:'inline-block' }}>
              {user?.role}
            </span>
          </div>
          <button className="btn-secondary" onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel' : '✏️ Edit Profile'}
          </button>
        </div>

        {/* Stats row */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
          {[[enrollments.length,'Enrolled','var(--accent2)','var(--accentbg)'],[completed,'Completed','var(--green)','var(--greenbg)'],[user?.skills?.length||0,'Skills','var(--amber)','var(--amberbg)']].map(([v,k,col,bg]) => (
            <div key={k} style={{ background:bg, borderRadius:12, padding:'1rem', textAlign:'center' }}>
              <div style={{ fontFamily:'Sora', fontSize:'1.6rem', fontWeight:700, color:col }}>{v}</div>
              <div style={{ fontSize:'0.78rem', color:'var(--text2)', marginTop:'0.2rem' }}>{k}</div>
            </div>
          ))}
        </div>

        {/* Edit form or read view */}
        {editing ? (
          <div>
            <div className="form-group">
              <label>Name</label>
              <input className="form-control" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Interests</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', marginTop:'0.35rem' }}>
                {INTERESTS.map(i => (
                  <button key={i} type="button" className={`chip ${form.interests.includes(i)?'active':''}`}
                    onClick={() => toggle('interests', i)}>{i}</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Skills</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', marginTop:'0.35rem' }}>
                {SKILLS.map(s => (
                  <button key={s} type="button" className={`chip ${form.skills.includes(s)?'active':''}`}
                    onClick={() => toggle('skills', s)}>{s}</button>
                ))}
              </div>
            </div>
            <button className="btn-primary" disabled={saving} onClick={handleSave}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom:'1.25rem' }}>
              <div style={{ fontSize:'0.78rem', fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:'0.6rem' }}>My Interests</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem' }}>
                {(user?.interests||[]).length ? user.interests.map(i => (
                  <span key={i} style={{ background:'var(--accentbg)', color:'var(--accent2)', border:'1px solid rgba(108,99,255,0.2)', padding:'0.3rem 0.85rem', borderRadius:100, fontSize:'0.8rem', fontWeight:600 }}>{i}</span>
                )) : <span style={{ color:'var(--text3)', fontSize:'0.88rem' }}>None set — click Edit to add</span>}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'0.78rem', fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:'0.6rem' }}>My Skills</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem' }}>
                {(user?.skills||[]).length ? user.skills.map(s => (
                  <span key={s} style={{ background:'var(--greenbg)', color:'var(--green)', border:'1px solid rgba(46,204,138,0.2)', padding:'0.3rem 0.85rem', borderRadius:100, fontSize:'0.8rem', fontWeight:600 }}>{s}</span>
                )) : <span style={{ color:'var(--text3)', fontSize:'0.88rem' }}>None set — click Edit to add</span>}
              </div>
            </div>
          </div>
        )}
      </div>

      {toast && <div className="toast"><span>ℹ️</span>{toast}</div>}
    </div>
  )
}

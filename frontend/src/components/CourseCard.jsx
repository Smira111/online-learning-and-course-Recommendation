import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function CourseCard({ course: c, enrolled, onEnroll, progress }) {
  const navigate = useNavigate()

  return (
    <div onClick={() => navigate(`/courses/${c.id}`)}
      style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:16, overflow:'hidden', cursor:'pointer', transition:'all 0.25s' }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.borderColor='var(--border2)' }}
      onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.borderColor='var(--border)' }}>

      {/* Thumb */}
      <div style={{ height:130, background:(c.color||'#6c63ff')+'22', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2.5rem', position:'relative' }}>
        {c.emoji}
        <span className={`badge badge-${c.level?.toLowerCase()}`} style={{ position:'absolute', top:10, right:10 }}>{c.level}</span>
      </div>

      {/* Info */}
      <div style={{ padding:'1rem' }}>
        <div style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', color:c.color, marginBottom:'0.35rem' }}>{c.category}</div>
        <div style={{ fontFamily:'Sora', fontSize:'0.93rem', fontWeight:600, marginBottom:'0.5rem', lineHeight:1.3 }}>{c.title}</div>
        <div style={{ display:'flex', gap:'0.75rem', fontSize:'0.78rem', color:'var(--text2)' }}>
          <span style={{ color:'var(--amber)', fontWeight:600 }}>★ {c.rating}</span>
          <span>{((c.students_count||0)/1000).toFixed(1)}k students</span>
          <span>{c.duration}</span>
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'0.3rem', marginTop:'0.6rem' }}>
          {(c.tags||[]).slice(0,3).map(t => <span key={t} className="tag">{t}</span>)}
        </div>
      </div>

      {/* Progress if enrolled */}
      {enrolled && progress !== undefined && (
        <div style={{ padding:'0 1rem', marginBottom:'0.5rem' }}>
          <div className="progress-bar-wrap">
            <div className={`progress-bar-fill ${progress===100?'green':''}`} style={{ width:progress+'%' }} />
          </div>
          <div style={{ fontSize:'0.72rem', color:'var(--text3)', marginTop:'0.25rem' }}>{progress}% complete</div>
        </div>
      )}

      {/* Button */}
      <button onClick={e => { e.stopPropagation(); if (!enrolled && onEnroll) onEnroll(c.id) }} disabled={enrolled}
        style={{ display:'block', width:'calc(100% - 2rem)', margin:'0.25rem 1rem 1rem', background: enrolled?'var(--greenbg)':'var(--accentbg)', color: enrolled?'var(--green)':'var(--accent2)', border:`1px solid ${enrolled?'rgba(46,204,138,0.2)':'rgba(108,99,255,0.2)'}`, padding:'0.55rem', borderRadius:10, fontSize:'0.85rem', fontWeight:600, cursor: enrolled?'default':'pointer', transition:'all 0.2s' }}
        onMouseEnter={e => { if (!enrolled) { e.target.style.background='var(--accent)'; e.target.style.color='#fff' } }}
        onMouseLeave={e => { if (!enrolled) { e.target.style.background='var(--accentbg)'; e.target.style.color='var(--accent2)' } }}>
        {enrolled ? '✓ Enrolled' : 'Enroll Free'}
      </button>
    </div>
  )
}

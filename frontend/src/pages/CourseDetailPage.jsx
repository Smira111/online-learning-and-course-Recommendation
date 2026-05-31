import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  getCourseById, enrollCourse, checkEnrollment,
  getCourseProgress, completeLesson, saveQuizResult, getSimilarCourses
} from '../services/api'
import CourseCard from '../components/CourseCard'

const QUIZ_QUESTIONS = [
  { q:'What is the best way to solidify a new skill?', opts:['Watch more videos','Build a real project','Read theory only','Take notes only'], ans:1 },
  { q:'Which approach leads to the fastest learning?', opts:['Passive consumption','Active practice & repetition','Memorizing definitions','Skipping exercises'], ans:1 },
  { q:'What should you do when you encounter a bug?', opts:['Give up','Ask immediately','Debug systematically','Ignore it'], ans:2 },
  { q:'How often should you review past material?', opts:['Never','Once a year','Spaced repetition regularly','Only before exams'], ans:2 },
]

export default function CourseDetailPage() {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const courseId  = parseInt(id)

  const [course,   setCourse]   = useState(null)
  const [enrolled, setEnrolled] = useState(false)
  const [progress, setProgress] = useState({ completed_lessons:[], percentage:0 })
  const [similar,  setSimilar]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [quiz,     setQuiz]     = useState(null)   // null | { qIdx, score, phase }
  const [toast,    setToast]    = useState('')

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3500) }

  useEffect(() => {
    Promise.all([
      getCourseById(courseId),
      checkEnrollment(courseId),
      getCourseProgress(courseId),
      getSimilarCourses(courseId),
    ]).then(([cRes, eRes, pRes, sRes]) => {
      setCourse(cRes.data.course)
      setEnrolled(eRes.data.enrolled)
      setProgress(pRes.data.progress || { completed_lessons:[], percentage:0 })
      setSimilar(sRes.data.similar || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [courseId])

  const handleEnroll = async () => {
    try {
      await enrollCourse(courseId)
      setEnrolled(true)
      showToast('🎓 Enrolled! Start learning below.')
    } catch (err) { showToast(err.response?.data?.message || 'Failed to enroll.') }
  }

  const handleCompleteLesson = async idx => {
    try {
      const res     = await completeLesson(courseId, idx)
      const updated = res.data.progress
      setProgress(updated)
      if (updated.percentage === 100) {
        setTimeout(() => setQuiz({ qIdx:0, score:0, phase:'active' }), 600)
        showToast('🏆 All lessons done! Take the quiz.')
      } else {
        showToast('✅ Lesson completed! Keep going.')
      }
    } catch { showToast('Failed to mark lesson.') }
  }

  const submitAnswer = selectedIdx => {
    const correct  = QUIZ_QUESTIONS[quiz.qIdx].ans === selectedIdx
    const newScore = quiz.score + (correct ? 1 : 0)
    const nextIdx  = quiz.qIdx + 1
    if (nextIdx >= QUIZ_QUESTIONS.length) {
      const pct    = Math.round((newScore / QUIZ_QUESTIONS.length) * 100)
      const passed = pct >= 60
      saveQuizResult(courseId, { score:pct, passed }).catch(console.error)
      setQuiz({ phase:'result', score:pct, passed })
    } else {
      setQuiz(q => ({ ...q, qIdx:nextIdx, score:newScore }))
    }
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>
  if (!course)  return <div className="page"><p>Course not found.</p></div>

  const pct     = progress.percentage || 0
  const lessons = course.lessons || []

  return (
    <div className="page">
      {/* Back */}
      <button onClick={() => navigate('/courses')}
        style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', color:'var(--text2)', marginBottom:'1.5rem', background:'var(--card)', border:'1px solid var(--border)', padding:'0.4rem 0.85rem', borderRadius:8, fontSize:'0.85rem', cursor:'pointer' }}>
        ← Back to courses
      </button>

      {/* Hero card */}
      <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:20, overflow:'hidden', marginBottom:'2rem' }}>

        {/* Top section */}
        <div style={{ padding:'2rem', display:'grid', gridTemplateColumns:'1fr auto', gap:'2rem', alignItems:'start', borderBottom:'1px solid var(--border)' }}>
          <div>
            <div style={{ fontSize:'3.5rem', marginBottom:'1rem' }}>{course.emoji}</div>
            <div style={{ fontSize:'0.78rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:course.color, marginBottom:'0.5rem' }}>{course.category}</div>
            <h2 style={{ fontSize:'1.6rem', marginBottom:'0.75rem' }}>{course.title}</h2>
            <p style={{ color:'var(--text2)', fontSize:'0.93rem', lineHeight:1.7, marginBottom:'1rem' }}>{course.description}</p>
            <div style={{ display:'flex', gap:'1.5rem', flexWrap:'wrap' }}>
              {[['★ '+course.rating,'Rating'],[course.students_count?.toLocaleString(),'Students'],[course.duration,'Duration'],[course.level,'Level']].map(([v,k]) => (
                <div key={k}>
                  <div style={{ fontFamily:'Sora', fontWeight:600 }}>{v}</div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{k}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Action panel */}
          <div style={{ textAlign:'center', minWidth:160 }}>
            <div style={{ fontFamily:'Sora', fontSize:'1.6rem', fontWeight:700, color:'var(--green)', marginBottom:'0.5rem' }}>Free</div>
            {enrolled ? (
              <div>
                <div style={{ background:'var(--greenbg)', color:'var(--green)', border:'1px solid rgba(46,204,138,0.2)', padding:'0.75rem 1.5rem', borderRadius:12, fontWeight:700, fontFamily:'Sora', marginBottom:'1rem' }}>✓ Enrolled</div>
                <div style={{ fontSize:'0.82rem', color:'var(--text2)', marginBottom:'0.4rem' }}>{pct}% complete</div>
                <div className="progress-bar-wrap">
                  <div className={`progress-bar-fill ${pct===100?'green':''}`} style={{ width:pct+'%' }} />
                </div>
              </div>
            ) : (
              <button className="btn-primary" onClick={handleEnroll} style={{ width:'100%', justifyContent:'center' }}>
                Enroll Now — Free
              </button>
            )}
          </div>
        </div>

        {/* Tags row */}
        <div style={{ padding:'1rem 2rem', display:'flex', gap:'0.4rem', flexWrap:'wrap', borderBottom:'1px solid var(--border)' }}>
          {(course.tags||[]).map(t => <span key={t} className="tag">{t}</span>)}
          {(course.skills||[]).map(s => (
            <span key={s} style={{ fontSize:'0.7rem', padding:'0.2rem 0.6rem', borderRadius:6, background:'var(--accentbg)', color:'var(--accent2)', border:'1px solid rgba(108,99,255,0.2)' }}>{s}</span>
          ))}
        </div>

        {/* Lessons list */}
        <div style={{ padding:'1.5rem 2rem' }}>
          <h4 style={{ marginBottom:'1rem', fontSize:'0.98rem' }}>
            Course Curriculum — {lessons.length} lessons
          </h4>
          {lessons.map((lesson, i) => {
            const done = (progress.completed_lessons||[]).includes(i)
            return (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'0.85rem', borderRadius:12, border:`1px solid ${done?'rgba(46,204,138,0.2)':'var(--border)'}`, background: done?'var(--greenbg)':'transparent', marginBottom:'0.6rem', transition:'all 0.2s' }}>
                <div style={{ width:30, height:30, borderRadius:8, background: done?'var(--greenbg)':'var(--bg3)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Sora', fontSize:'0.8rem', fontWeight:600, color: done?'var(--green)':'var(--text2)', flexShrink:0 }}>
                  {done ? '✓' : i+1}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:500, fontSize:'0.92rem' }}>{lesson.title}</div>
                  <div style={{ fontSize:'0.76rem', color:'var(--text3)', marginTop:'0.1rem' }}>{lesson.duration}</div>
                </div>
                {enrolled && (
                  <button disabled={done} onClick={() => handleCompleteLesson(i)}
                    style={{ fontSize:'0.78rem', padding:'0.3rem 0.85rem', borderRadius:8, background: done?'var(--greenbg)':'var(--accentbg)', color: done?'var(--green)':'var(--accent2)', border:`1px solid ${done?'rgba(46,204,138,0.2)':'rgba(108,99,255,0.2)'}`, cursor: done?'default':'pointer', fontWeight:600, transition:'all 0.2s' }}
                    onMouseEnter={e => { if(!done){ e.target.style.background='var(--accent)'; e.target.style.color='#fff' } }}
                    onMouseLeave={e => { if(!done){ e.target.style.background='var(--accentbg)'; e.target.style.color='var(--accent2)' } }}>
                    {done ? '✓ Done' : 'Mark Done'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Similar courses */}
      {similar.length > 0 && (
        <div className="section">
          <div className="section-header"><h3>Similar Courses</h3></div>
          <div className="courses-grid">
            {similar.slice(0,4).map(c => <CourseCard key={c.id} course={c} enrolled={false} />)}
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {quiz && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
          <div style={{ background:'var(--card)', border:'1px solid var(--border2)', borderRadius:20, padding:'2rem', maxWidth:520, width:'100%' }}>
            {quiz.phase === 'result' ? (
              <div style={{ textAlign:'center' }}>
                <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>{quiz.passed?'🏆':'📖'}</div>
                <div style={{ fontFamily:'Sora', fontSize:'2.2rem', fontWeight:700, color: quiz.passed?'var(--green)':'var(--amber)', marginBottom:'0.5rem' }}>{quiz.score}%</div>
                <p style={{ color:'var(--text2)', marginBottom:'1.5rem' }}>
                  {quiz.passed ? 'Excellent! You passed and earned your certificate! 🎉' : 'Good effort! Review the material and try again.'}
                </p>
                <button className="btn-primary" onClick={() => setQuiz(null)} style={{ justifyContent:'center' }}>
                  {quiz.passed ? '🎓 Claim Certificate' : 'Close'}
                </button>
              </div>
            ) : (
              <>
                <div style={{ fontFamily:'Sora', fontWeight:600, marginBottom:'0.25rem' }}>
                  Quiz — Question {quiz.qIdx+1} of {QUIZ_QUESTIONS.length}
                </div>
                <div style={{ color:'var(--text2)', fontSize:'0.85rem', marginBottom:'1.25rem' }}>Select the best answer</div>
                <p style={{ fontWeight:500, marginBottom:'1rem', fontSize:'0.98rem' }}>{QUIZ_QUESTIONS[quiz.qIdx].q}</p>
                <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem', marginBottom:'1.25rem' }}>
                  {QUIZ_QUESTIONS[quiz.qIdx].opts.map((opt, i) => (
                    <button key={i} onClick={() => submitAnswer(i)}
                      style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:12, padding:'0.75rem 1rem', cursor:'pointer', fontSize:'0.9rem', color:'var(--text)', textAlign:'left', transition:'all 0.2s' }}
                      onMouseEnter={e => { e.target.style.borderColor='var(--accent)'; e.target.style.background='var(--accentbg)' }}
                      onMouseLeave={e => { e.target.style.borderColor='var(--border)'; e.target.style.background='var(--bg3)' }}>
                      {opt}
                    </button>
                  ))}
                </div>
                <div style={{ display:'flex', justifyContent:'flex-end' }}>
                  <button className="btn-secondary" onClick={() => setQuiz(null)}>Exit Quiz</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast"><span>ℹ️</span>{toast}</div>}
    </div>
  )
}

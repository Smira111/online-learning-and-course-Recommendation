import React, { useEffect, useState, useCallback } from 'react'
import { getCourses, enrollCourse, getMyEnrollments } from '../services/api'
import CourseCard from '../components/CourseCard'

const CATEGORIES = ['All','Web Development','Data Science','AI/ML','Cybersecurity','DevOps','Design']
const LEVELS     = ['All Levels','Beginner','Intermediate','Advanced']

export default function CoursesPage() {
  const [courses,     setCourses]     = useState([])
  const [enrolledIds, setEnrolledIds] = useState([])
  const [search,      setSearch]      = useState('')
  const [category,    setCategory]    = useState('All')
  const [level,       setLevel]       = useState('All Levels')
  const [loading,     setLoading]     = useState(true)
  const [toast,       setToast]       = useState('')

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (search)                 params.search   = search
      if (category !== 'All')     params.category = category
      if (level !== 'All Levels') params.level    = level

      const [cRes, eRes] = await Promise.all([getCourses(params), getMyEnrollments()])
      setCourses(cRes.data.courses || [])
      setEnrolledIds((eRes.data.enrollments || []).map(e => e.course_id))
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }, [search, category, level])

  useEffect(() => { fetchData() }, [fetchData])

  const handleEnroll = async courseId => {
    try {
      await enrollCourse(courseId)
      setEnrolledIds(ids => [...ids, courseId])
      showToast('🎓 Enrolled successfully! Happy learning.')
    } catch (err) {
      showToast(err.response?.data?.message || 'Enrollment failed.')
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>Browse Courses</h2>
        <p>{courses.length} courses available</p>
      </div>

      {/* Search + Level */}
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.25rem', flexWrap:'wrap' }}>
        <input className="form-control" placeholder="Search courses, topics, skills..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ flex:1, minWidth:200 }} />
        <select className="form-control" value={level} onChange={e => setLevel(e.target.value)}
          style={{ width:'auto', minWidth:140 }}>
          {LEVELS.map(l => <option key={l}>{l}</option>)}
        </select>
      </div>

      {/* Category chips */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', marginBottom:'1.5rem' }}>
        {CATEGORIES.map(cat => (
          <button key={cat} className={`chip ${category===cat?'active':''}`}
            onClick={() => setCategory(cat)}>{cat}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}>
          <div className="spinner" />
        </div>
      ) : courses.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🔍</div>
          <h3>No courses found</h3>
          <p>Try different keywords or filters.</p>
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map(c => (
            <CourseCard key={c.id} course={c}
              enrolled={enrolledIds.includes(c.id)}
              onEnroll={handleEnroll} />
          ))}
        </div>
      )}

      {toast && <div className="toast"><span>✅</span>{toast}</div>}
    </div>
  )
}

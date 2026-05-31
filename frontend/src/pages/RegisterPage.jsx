import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../services/api'
import { useAuth } from '../context/AuthContext'

const INTERESTS = ['Web Development','Data Science','AI/ML','Cybersecurity','DevOps','Design']
const SKILLS    = ['JavaScript','Python','React','Node.js','ML','Security','DevOps','Design']

export default function RegisterPage() {
  const [form,    setForm]    = useState({ name:'', email:'', password:'', interests:[], skills:[] })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const toggle = (field, val) =>
    setForm(f => ({ ...f, [field]: f[field].includes(val) ? f[field].filter(x => x !== val) : [...f[field], val] }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password) return setError('Please fill in all required fields.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    setLoading(true)
    try {
      const { data } = await registerUser(form)
      login(data.token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', padding:'2rem' }}>
      <div className="card" style={{ width:'100%', maxWidth:480 }}>
        <div style={{ textAlign:'center', marginBottom:'1.75rem' }}>
          <div style={{ fontSize:'2rem', marginBottom:'0.5rem' }}>✦</div>
          <h2 style={{ fontSize:'1.6rem', marginBottom:'0.35rem' }}>Create your account</h2>
          <p style={{ color:'var(--text2)', fontSize:'0.88rem' }}>Join 50,000+ learners worldwide</p>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name *</label>
            <input className="form-control" placeholder="Your full name"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input className="form-control" type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label>Password *</label>
            <input className="form-control" type="password" placeholder="Min 6 characters"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
          </div>

          <div className="form-group">
            <label>Your Interests</label>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', marginTop:'0.35rem' }}>
              {INTERESTS.map(i => (
                <button key={i} type="button" className={`chip ${form.interests.includes(i)?'active':''}`}
                  onClick={() => toggle('interests', i)}>{i}</button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Current Skills</label>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', marginTop:'0.35rem' }}>
              {SKILLS.map(s => (
                <button key={s} type="button" className={`chip ${form.skills.includes(s)?'active':''}`}
                  onClick={() => toggle('skills', s)}>{s}</button>
              ))}
            </div>
          </div>

          <button className="btn-primary" type="submit" disabled={loading}
            style={{ width:'100%', justifyContent:'center', marginTop:'0.5rem' }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'1.25rem', color:'var(--text2)', fontSize:'0.88rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'var(--accent2)', fontWeight:600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

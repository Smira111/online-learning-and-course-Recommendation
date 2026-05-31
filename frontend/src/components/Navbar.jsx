import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/courses',   label: 'Browse'    },
  { to: '/enrolled',  label: 'My Courses'},
  { to: '/profile',   label: 'Profile'   },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'U'

  return (
    <nav style={{ background:'var(--bg2)', borderBottom:'1px solid var(--border)', padding:'0 2rem', height:60, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
      <Link to="/dashboard" style={{ fontFamily:'Sora,sans-serif', fontSize:'1.2rem', fontWeight:700, background:'linear-gradient(135deg,#6c63ff,#ff6eb4)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
        LearnPath ✦
      </Link>

      <div style={{ display:'flex', gap:'0.25rem' }}>
        {LINKS.map(({ to, label }) => {
          const active = location.pathname.startsWith(to)
          return (
            <Link key={to} to={to} style={{ background: active ? 'var(--accentbg)' : 'none', color: active ? 'var(--accent2)' : 'var(--text2)', padding:'0.4rem 0.9rem', borderRadius:8, fontSize:'0.85rem', fontWeight:500, transition:'all 0.2s' }}>
              {label}
            </Link>
          )
        })}
      </div>

      <div style={{ display:'flex', gap:'0.75rem', alignItems:'center' }}>
        <div onClick={() => navigate('/profile')} title={user?.name}
          style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#6c63ff,#ff6eb4)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Sora', fontSize:'0.78rem', fontWeight:700, color:'#fff', cursor:'pointer' }}>
          {initials}
        </div>
        <button onClick={() => { logout(); navigate('/login') }}
          style={{ background:'rgba(255,92,92,0.1)', color:'var(--red)', border:'1px solid rgba(255,92,92,0.2)', padding:'0.35rem 0.9rem', borderRadius:8, fontSize:'0.82rem', fontWeight:500, cursor:'pointer' }}>
          Sign out
        </button>
      </div>
    </nav>
  )
}

import axios from 'axios'

const API = axios.create({ baseURL: '/api' })

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auth
export const registerUser  = (data)   => API.post('/auth/register', data)
export const loginUser     = (data)   => API.post('/auth/login',    data)
export const getMe         = ()       => API.get('/auth/me')
export const updateProfile = (data)   => API.put('/auth/profile',   data)

// Courses
export const getCourses    = (params) => API.get('/courses', { params })
export const getCourseById = (id)     => API.get(`/courses/${id}`)

// Enrollments
export const enrollCourse     = (courseId) => API.post('/enrollments',            { courseId })
export const getMyEnrollments = ()         => API.get('/enrollments/my')
export const checkEnrollment  = (courseId) => API.get(`/enrollments/check/${courseId}`)

// Progress
export const getCourseProgress = (courseId)          => API.get(`/progress/${courseId}`)
export const getAllProgress     = ()                  => API.get('/progress/all')
export const completeLesson    = (courseId, idx)      => API.put(`/progress/${courseId}/lesson/${idx}`)
export const saveQuizResult    = (courseId, data)     => API.put(`/progress/${courseId}/quiz`, data)

// Recommendations
export const getRecommendations = (limit = 8)    => API.get('/recommend', { params: { limit } })
export const getSimilarCourses  = (courseId)     => API.get(`/recommend/similar/${courseId}`)
export const getSkillGapRecs    = (targetSkills) => API.post('/recommend/skillgap', { targetSkills })

export default API

import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:3001',
  headers: { 'Content-Type': 'application/json' },
  timeout: 8000,
})

client.interceptors.response.use(
  res => res,
  err => {
    // Normalize network errors into a readable message
    if (!err.response) {
      err.message = 'Unable to reach server. Is the backend running?'
    }
    return Promise.reject(err)
  }
)

export default client

import axios from 'axios'

// One axios instance for the whole app.
// The backend base URL comes from the Vite env variable VITE_API_URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// Turns an axios error into a readable message from the server's JSON
export const getErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  const data = err?.response?.data
  if (data?.errors?.length) return data.errors.join(', ')
  return data?.message || fallback
}

// Builds the Authorization header for protected requests
export const authHeader = (token) => ({ Authorization: `Bearer ${token}` })

export default api

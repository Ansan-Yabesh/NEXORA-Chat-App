import { Navigate, Outlet } from 'react-router-dom'
import useAuthStore from '../store/authStore.js'

const AdminRoute = () => {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to='/login' />
  if (user?.role !== 'admin') return <Navigate to='/' />
  return <Outlet />
}

export default AdminRoute
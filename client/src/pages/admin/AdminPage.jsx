import { useState, useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, MessageSquare,
  Building2, LogOut, Menu, X, Shield,
  ExternalLink
} from 'lucide-react'
import useAuthStore from '../../store/authStore.js'
import { logoutUser } from '../../api/auth.api.js'
import AdminDashboard from './AdminDashboard.jsx'
import AdminUsers from './AdminUsers.jsx'
import AdminMessages from './AdminMessages.jsx'
import AdminCommunities from './AdminCommunities.jsx'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { path: '/admin/users', label: 'Users', icon: Users },
  { path: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { path: '/admin/communities', label: 'Communities', icon: Building2 },
]

const AdminPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    try { await logoutUser() } catch (_) {}
    logout()
    navigate('/login')
    toast.success('Logged out')
  }

  const isActive = (path, end) => {
    if (end) return location.pathname === path
    return location.pathname.startsWith(path)
  }

  return (
    <div className='flex h-screen bg-[#0A0A14] overflow-hidden'>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className='fixed inset-0 bg-black/60 z-40 lg:hidden'
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 lg:z-auto
        transform transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        w-64 flex-shrink-0 flex flex-col
        bg-[#0F0D1A] border-r border-purple-900/30
      `}>

        {/* Logo */}
        <div className='flex items-center justify-between px-5 py-5 border-b border-purple-900/30'>
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center'>
              <Shield className='w-5 h-5 text-white' />
            </div>
            <div>
              <h1 className='text-white font-bold text-base'>Nexora</h1>
              <p className='text-purple-400 text-xs'>Admin Panel</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className='lg:hidden p-1.5 text-gray-400 hover:text-white rounded-lg transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Nav Items */}
        <nav className='flex-1 px-3 py-4 space-y-1'>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path, item.end)
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); setSidebarOpen(false) }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition text-left ${
                  active
                    ? 'bg-purple-600/30 text-white border border-purple-600/30'
                    : 'text-gray-400 hover:bg-purple-600/10 hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-purple-400' : ''}`} />
                <span className='text-sm font-medium'>{item.label}</span>
                {active && (
                  <motion.div
                    layoutId='activeNav'
                    className='ml-auto w-1.5 h-1.5 rounded-full bg-purple-400'
                  />
                )}
              </button>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className='px-3 py-4 border-t border-purple-900/30 space-y-2'>
          {/* Back to App */}
          <button
            onClick={() => navigate('/')}
            className='w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-purple-600/10 hover:text-white transition text-left'
          >
            <ExternalLink className='w-4 h-4 flex-shrink-0' />
            <span className='text-sm'>Back to App</span>
          </button>

          {/* Admin Profile */}
          <div className='flex items-center gap-3 px-4 py-2.5 bg-purple-600/10 rounded-xl'>
            <div className='w-8 h-8 rounded-full bg-purple-700 overflow-hidden flex-shrink-0'>
              {user?.profilePicture ? (
                <img src={user.profilePicture} alt='' className='w-full h-full object-cover' />
              ) : (
                <span className='w-full h-full flex items-center justify-center text-white text-xs font-bold'>
                  {user?.username?.[0]?.toUpperCase()}
                </span>
              )}
            </div>
            <div className='flex-1 min-w-0'>
              <p className='text-white text-xs font-semibold truncate'>{user?.username}</p>
              <p className='text-purple-400 text-[10px]'>Administrator</p>
            </div>
            <button
              onClick={handleLogout}
              className='p-1.5 text-gray-500 hover:text-red-400 transition flex-shrink-0'
              title='Logout'
            >
              <LogOut className='w-4 h-4' />
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className='flex-1 flex flex-col min-w-0'>

        {/* Mobile Topbar */}
        <div className='flex items-center justify-between px-4 py-3 bg-[#0F0D1A] border-b border-purple-900/30 lg:hidden'>
          <button
            onClick={() => setSidebarOpen(true)}
            className='p-2 text-gray-400 hover:text-white transition'
          >
            <Menu className='w-6 h-6' />
          </button>
          <div className='flex items-center gap-2'>
            <Shield className='w-4 h-4 text-purple-400' />
            <span className='text-white font-bold text-sm'>Admin Panel</span>
          </div>
          <div className='w-8' />
        </div>

        {/* Page Content */}
        <div className='flex-1 overflow-y-auto'>
          <AnimatePresence mode='wait'>
            <Routes>
              <Route path='/' element={<AdminDashboard />} />
              <Route path='/users' element={<AdminUsers />} />
              <Route path='/messages' element={<AdminMessages />} />
              <Route path='/communities' element={<AdminCommunities />} />
            </Routes>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default AdminPage
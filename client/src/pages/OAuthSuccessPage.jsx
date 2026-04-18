import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useAuthStore from '../store/authStore.js'

const OAuthSuccessPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { setAuth } = useAuthStore()

  useEffect(() => {
    const data = searchParams.get('data')
    if (data) {
      const user = JSON.parse(decodeURIComponent(data))
      setAuth(user, user.token)
      navigate('/welcome')
    } else {
      navigate('/login')
    }
  }, [])

  return (
    <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center'>
      <p className='text-purple-400 text-lg animate-pulse'>
        Signing you in with Google... 💜
      </p>
    </div>
  )
}

export default OAuthSuccessPage
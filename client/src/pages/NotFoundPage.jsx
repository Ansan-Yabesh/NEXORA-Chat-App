import { Link } from 'react-router-dom'

const NotFoundPage = () => {
  return (
    <div className='min-h-screen bg-[#0F0F1A] flex flex-col items-center justify-center text-white'>
      <h1 className='text-6xl font-bold text-purple-400'>404</h1>
      <p className='text-gray-400 mt-4 text-lg'>Page not found!</p>
      <Link to='/' className='mt-6 bg-purple-600 px-6 py-3 rounded-xl hover:bg-purple-700 transition'>
        Go Home
      </Link>
    </div>
  )
}

export default NotFoundPage
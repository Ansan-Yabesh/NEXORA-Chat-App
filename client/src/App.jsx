import AppRouter from './routes/AppRouter.jsx'
import { Toaster } from 'react-hot-toast'
import { SocketProvider } from './context/SocketContext.jsx'

const App = () => {
  return (
    <SocketProvider>
      <div className='min-h-screen bg-[#0F0F1A]'>
        <Toaster
          position='bottom-right'
          toastOptions={{
            style: {
              background: '#1E1B2E',
              color: '#fff',
              border: '1px solid #7C3AED',
            },
          }}
        />
        <AppRouter />
      </div>
    </SocketProvider>
  )
}

export default App
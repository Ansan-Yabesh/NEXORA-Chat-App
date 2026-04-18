import { BrowserRouter, Routes, Route } from 'react-router-dom'
import PrivateRoute from './PrivateRoute.jsx'
import AdminRoute from './AdminRoute.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import RegisterPage from '../pages/RegisterPage.jsx'
import OTPPage from '../pages/OTPPage.jsx'
import OAuthSuccessPage from '../pages/OAuthSuccessPage.jsx'
import ForgotPasswordPage from '../pages/ForgotPasswordPage.jsx'
import ForgotOTPPage from '../pages/ForgotOTPPage.jsx'
import ResetPasswordPage from '../pages/ResetPasswordPage.jsx'
import WelcomePage from '../pages/WelcomePage.jsx'
import HomePage from '../pages/HomePage.jsx'
import ProfilePage from '../pages/ProfilePage.jsx'
import InvitePage from '../pages/InvitePage.jsx'
import AdminPage from '../pages/admin/AdminPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/login' element={<LoginPage />} />
        <Route path='/register' element={<RegisterPage />} />
        <Route path='/verify-otp' element={<OTPPage />} />
        <Route path='/oauth-success' element={<OAuthSuccessPage />} />
        <Route path='/invite/:token' element={<InvitePage />} />
        <Route path='/forgot-password' element={<ForgotPasswordPage />} />
        <Route path='/forgot-password/verify' element={<ForgotOTPPage />} />
        <Route path='/reset-password' element={<ResetPasswordPage />} />

        <Route element={<PrivateRoute />}>
          <Route path='/welcome' element={<WelcomePage />} />
          <Route path='/' element={<HomePage />} />
          <Route path='/profile' element={<ProfilePage />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path='/admin/*' element={<AdminPage />} />
        </Route>

        <Route path='*' element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter
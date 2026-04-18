import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { errorResponse } from '../utils/apiResponse.js'

export const protect = async (req, res, next) => {
  let token

  if (req.headers.authorization?.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.user = await User.findById(decoded.id).select('-password')

      if (!req.user) return errorResponse(res, 401, 'User not found')
      if (req.user.isBlocked) return errorResponse(res, 403, 'Your account has been blocked')

      next()
    } catch (error) {
      return errorResponse(res, 401, 'Invalid token')
    }
  } else {
    return errorResponse(res, 401, 'No token provided')
  }
}
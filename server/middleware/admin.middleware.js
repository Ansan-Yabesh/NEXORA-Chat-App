import { errorResponse } from '../utils/apiResponse.js'

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next()
  } else {
    return errorResponse(res, 403, 'Admin access only')
  }
}
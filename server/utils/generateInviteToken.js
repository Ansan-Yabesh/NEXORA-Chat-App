import crypto from 'crypto'

export const generateInviteToken = () => {
  return crypto.randomBytes(16).toString('hex')
}
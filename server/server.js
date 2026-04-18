import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { createServer } from 'http'
import { connectDB } from './config/db.js'
import { initSocket } from './config/socket.js'
import passport from './config/passport.js'

import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import communityRoutes from './routes/community.routes.js'
import channelRoutes from './routes/channel.routes.js'
import messageRoutes from './routes/message.routes.js'
import dmRoutes from './routes/dm.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import inviteRoutes from './routes/invite.routes.js'
import adminRoutes from './routes/admin.routes.js'

dotenv.config()
connectDB()

const app = express()
const httpServer = createServer(app)

initSocket(httpServer)

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())
app.use(passport.initialize())

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/communities', communityRoutes)
app.use('/api/channels', channelRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/dm', dmRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/invite', inviteRoutes)
app.use('/api/admin', adminRoutes)

app.get('/', (req, res) => res.send('Nexora API Running 🚀'))

const PORT = process.env.PORT || 5000
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT} 💜`))
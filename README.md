# Nexora

A full-stack real-time community chat platform built with the MERN stack. Nexora enables users to create and join communities, communicate through channels and direct messages, and engage with each other in real time.

## Overview

Nexora is a production-grade web application that combines community-based messaging with direct communication, real-time notifications, and a comprehensive admin panel. The platform is designed to scale and serves as a showcase of modern full-stack development practices including WebSocket integration, cloud media storage, and role-based access control.

## Tech Stack

**Frontend** — React 19 (Vite), Tailwind CSS, Framer Motion, Zustand, Socket.io Client, Axios

**Backend** — Node.js, Express.js, MongoDB Atlas, Mongoose, Socket.io, Passport.js

**Infrastructure** — Cloudinary (media storage), Nodemailer (transactional email), JSON Web Tokens (authentication), bcrypt (password hashing)

## Features

**Authentication** — Email registration with OTP verification, Google OAuth, forgot password via OTP, JWT-based session management

**Communities** — Create public or private communities, invite-link system with expiry, channel management, community settings restricted to owners and admins

**Real-Time Chat** — Channel-based messaging with Socket.io, typing indicators, @mention support with instant notifications, message pinning, and leaderboard tracking

**Direct Messages** — Private conversations between users, real-time unread count with automatic clearing on open, typing indicators

**Profiles** — Profile picture and cover photo upload with in-browser cropping before upload, custom status selection, bio

**Notifications** — Real-time bell badge updates, rich toast notifications on mention and DM, mark-as-read support

**Admin Panel** — Live dashboard with user, message, and community statistics, user management with block/unblock/delete, message moderation, community management, and direct messaging to any user

## Deployment

The backend is deployable to Render with MongoDB Atlas as the cloud database. The frontend is deployable to Vercel. Ensure all environment variables are configured in the respective platform dashboards before deploying. Set `NODE_ENV=production` on the server and update `CLIENT_URL` and `VITE_API_URL` to reflect the live domain.

## License

MIT

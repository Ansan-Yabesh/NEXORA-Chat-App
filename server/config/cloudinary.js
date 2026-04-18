import { v2 as cloudinary } from "cloudinary"
import multer from "multer"
import dotenv from "dotenv"

dotenv.config()

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

/* -------------------------------------------------- */
/* MULTER MEMORY STORAGE */
/* -------------------------------------------------- */

const storage = multer.memoryStorage()

/* -------------------------------------------------- */
/* PROFILE + COVER UPLOAD MIDDLEWARE */
/* -------------------------------------------------- */

export const uploadFieldsMiddleware = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
}).fields([
  { name: "profilePicture", maxCount: 1 },
  { name: "coverPhoto", maxCount: 1 },
])

/* -------------------------------------------------- */
/* COMMUNITY AVATAR + COVER */
/* -------------------------------------------------- */

export const communityUploadMiddleware = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
}).fields([
  { name: "avatar", maxCount: 1 },
  { name: "coverPhoto", maxCount: 1 },
])

/* -------------------------------------------------- */
/* CLOUDINARY UPLOAD FUNCTION */
/* -------------------------------------------------- */

export const uploadToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) return reject(error)
        resolve(result)
      }
    )
    stream.end(buffer)
  })
}

export default cloudinary
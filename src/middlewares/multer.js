import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Project root directory
const projectRoot = path.resolve(__dirname, '../../')

// Uploads folder
const uploadPath = path.join(projectRoot, 'uploads')

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true })
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath)
    },

    filename: (req, file, cb) => {
        const filename = Date.now() + path.extname(file.originalname)
        cb(null, filename)
    }
})

const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
        return cb(null, true)
    }
    const error = new Error('Only jpg or png files are allowed')
    return cb(error, false)
}

const upload = multer({
    storage: storage,
    limits: {
        files: 5,
        fileSize: 10 * 1024 * 1024 //2MB
    },
    fileFilter
})

export default upload
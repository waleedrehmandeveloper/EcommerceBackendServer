import color from 'colors'
import dotenv from 'dotenv'
dotenv.config()

if (!process.env.MONGO_URI) {
    throw new Error(color.red('MONGO_URI is not defined in .env file'))
}
if (!process.env.JWT_SECRET) {
    throw new Error(color.red('JWT_SECRET is not defined in .env file'))
}
if (!process.env.REDIS_URI) {
    throw new Error(color.red('REDIS URI is not defined in .env file'))
}
if (!process.env.EMAIL_USER) {
    throw new Error(color.red('EMAIL USER is not defined in .env file'))
}
if (!process.env.EMAIL_PASS) {
    throw new Error(color.red('EMAIL PASSWORD is not defined in .env file'))
}
if (process.env.EMAIL_PASS.length !== 16) {
    throw new Error(color.red('Invalid EMAIL PASSWORD'))
}

const MONGO_URI = process.env.MONGO_URI
const JWT_SECRET = process.env.JWT_SECRET
const REDIS_URI = process.env.REDIS_URI
const EMAIL_USER = process.env.EMAIL_USER
const EMAIL_PASS = process.env.EMAIL_PASS

export default { MONGO_URI, JWT_SECRET, REDIS_URI, EMAIL_USER, EMAIL_PASS }

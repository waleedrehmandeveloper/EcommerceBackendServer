import nodemailer from 'nodemailer'
import config from './dotenv.js'

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: config.EMAIL_USER,
        pass: config.EMAIL_PASS
    }
})
console.log('EMAIL USER:', config.EMAIL_USER)
console.log('EMAIL PASS LENGTH:', config.EMAIL_PASS?.length)

export default transporter
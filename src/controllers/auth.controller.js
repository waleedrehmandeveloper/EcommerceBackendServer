import UserModel from '../models/user.model.js'
import SessionModel from '../models/session.model.js'
import config from '../config/dotenv.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import redis from '../config/redis.js'
import { emailQueue } from '../queues/email.queue.js'
import { createHash, randomInt, randomUUID, timingSafeEqual } from 'node:crypto'

const OTP_TTL_SECONDS = 300
const RESEND_COOLDOWN_SECONDS = 60
const RESEND_ATTEMPT_LIMIT = 5
const RESEND_ATTEMPT_WINDOW_SECONDS = 3600
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const RESERVE_RESEND_SCRIPT = `
if redis.call('EXISTS', KEYS[1]) == 1 then
    return 0
end

local attempts = tonumber(redis.call('GET', KEYS[2]) or '0')
if attempts >= tonumber(ARGV[3]) then
    return -1
end

redis.call('SET', KEYS[1], ARGV[1], 'EX', ARGV[2])
attempts = redis.call('INCR', KEYS[2])
if attempts == 1 then
    redis.call('EXPIRE', KEYS[2], ARGV[4])
end

return 1
`

const CLEANUP_RESEND_SCRIPT = `
local ownsCooldown = redis.call('GET', KEYS[2]) == ARGV[1]
local ownsOtp = redis.call('GET', KEYS[1]) == ARGV[2]

if ownsOtp then
    redis.call('DEL', KEYS[1])
end

if ownsCooldown then
    redis.call('DEL', KEYS[2])
    local attempts = tonumber(redis.call('GET', KEYS[3]) or '0')
    if attempts > 0 then
        redis.call('DECR', KEYS[3])
    end
end

return 1
`

// User registration controller
const registerUser = async (req, res) => {
    try {

        const { username, useremail, userpassword } = req.body

        if (!username || !useremail || !userpassword) {
            return res.status(400).json({ message: 'Please provide all required fields' })
        }

        const hashedPassword = await bcrypt.hash(userpassword, 10)

        const user = await UserModel.create({ username, useremail, userpassword: hashedPassword })
        const otp = randomInt(100000, 1000000).toString()
        const hashedOtp = createHash('sha256').update(otp).digest('hex')

        await redis.set(`otp:${useremail}`, hashedOtp, 'EX', OTP_TTL_SECONDS)
        await emailQueue.add('send-otp', { useremail, otp }, {
            attempts: 3, backoff: {
                type: 'exponential',
                delay: 1000
            }
        })

        res.status(201).json({ message: 'User created successfully. OTP queued for email delivery', user })

    } catch (error) {
        res.status(500).json({ message: 'Error creating user', error: error.message })
    }
}

const verifyOtp = async (req, res) => {
    try {
        const { useremail, otp } = req.body

        if (!useremail || otp === undefined || otp === null) {
            return res.status(400).json({ message: 'Please provide your email and OTP' })
        }

        const otpString = String(otp)
        if (!/^\d{6}$/.test(otpString)) {
            return res.status(400).json({ message: 'Please provide a valid 6-digit OTP' })
        }

        const otpKey = `otp:${useremail}`
        const storedHashedOtp = await redis.get(otpKey)
        const ttl = await redis.ttl(otpKey)

        if (ttl === -2 || ttl <= 0 || !storedHashedOtp) {
            return res.status(400).json({ message: 'OTP is invalid or expired' })
        }

        if (!/^[a-f\d]{64}$/i.test(storedHashedOtp)) {
            return res.status(400).json({ message: 'OTP is invalid or expired' })
        }

        const submittedHashedOtp = createHash('sha256').update(otpString).digest()
        const storedHashBuffer = Buffer.from(storedHashedOtp, 'hex')

        if (!timingSafeEqual(submittedHashedOtp, storedHashBuffer)) {
            return res.status(400).json({ message: 'Invalid OTP' })
        }

        await redis.del(otpKey)

        const user = await UserModel.findOneAndUpdate(
            { useremail },
            { $set: { isVerified: true } },
            { new: true }
        ).select('-userpassword')

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        return res.status(200).json({ message: 'Email verified successfully', user })
    } catch (error) {
        res.status(500).json({ message: 'Error verifying OTP', error: error.message })
    }
}
 

const resendOtp = async (req, res) => {
    let otpKey
    let cooldownKey
    let attemptsKey
    let reservationToken
    let hashedOtp
    let reservationCreated = false

    try {
        const useremail = typeof req.body?.useremail === 'string' ? req.body.useremail.trim() : ''

        if (!EMAIL_PATTERN.test(useremail)) {
            return res.status(400).json({ message: 'Please provide a valid email address' })
        }

        const user = await UserModel.findOne({ useremail })
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        if (user.isVerified) {
            return res.status(400).json({ message: 'Email is already verified' })
        }

        otpKey = `otp:${useremail}`
        cooldownKey = `otp-resend-cooldown:${useremail}`
        attemptsKey = `otp-resend-attempts:${useremail}`
        reservationToken = randomUUID()

        const otp = randomInt(100000, 1000000).toString()
        hashedOtp = createHash('sha256').update(otp).digest('hex')

        const reservationResult = Number(await redis.eval(
            RESERVE_RESEND_SCRIPT,
            2,
            cooldownKey,
            attemptsKey,
            reservationToken,
            RESEND_COOLDOWN_SECONDS,
            RESEND_ATTEMPT_LIMIT,
            RESEND_ATTEMPT_WINDOW_SECONDS
        ))

        if (reservationResult === 0) {
            return res.status(429).json({ message: 'Please wait before requesting another OTP' })
        }

        if (reservationResult === -1) {
            return res.status(429).json({ message: 'OTP resend limit reached. Try again later' })
        }

        if (reservationResult !== 1) {
            throw new Error('Could not reserve OTP resend attempt')
        }

        reservationCreated = true
        await redis.set(otpKey, hashedOtp, 'EX', OTP_TTL_SECONDS)
        await emailQueue.add('resend-otp', { useremail, otp }, {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 1000
            }
        })

        return res.status(200).json({ message: 'Verification OTP queued for delivery' })
    } catch (error) {
        if (reservationCreated) {
            try {
                await redis.eval(
                    CLEANUP_RESEND_SCRIPT,
                    3,
                    otpKey,
                    cooldownKey,
                    attemptsKey,
                    reservationToken,
                    hashedOtp
                )
            } catch (cleanupError) {
                console.error('Failed to clean up OTP resend reservation:', cleanupError)
            }
        }

        console.error('OTP resend failed:', error)
        return res.status(500).json({ message: 'Failed to resend verification OTP' })
    }
}


// User login controller
const loginUser = async (req, res) => {
    try {
        const { useremail, userpassword } = req.body

        if (!useremail || !userpassword) {
            return res.status(400).json({ message: 'Please provide all required fields' })
        }
        const user = await UserModel.findOne({ useremail, isVerified: true })

        if (!user) {
            return res.status(404).json({ message: 'Invalid credentials' })
        }

        const isMatch = await bcrypt.compare(userpassword, user.userpassword)

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' })
        }

        const refreshToken = jwt.sign(
            {
                userId: user._id,
                useremail: user.useremail,
                userrole: user.userRole
            },
            config.JWT_SECRET,
            {
                expiresIn: '4d'
            }
        );

        const accessToken = jwt.sign(
            {
                userId: user._id,
                useremail: user.useremail,
                userrole: user.userRole
            },
            config.JWT_SECRET,
            {
                expiresIn: '15m'
            })

        const session = await SessionModel.create({
            userId: user._id,
            userAgent: req.headers['user-agent'],
            userIp: req.ip
        })

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            sameSite: 'strict',
            maxAge: 15 * 24 * 60 * 60 * 1000 // 15 days
        })

        res.status(200).json({ message: 'User logged in successfully', session, accessToken })

    } catch (error) {
        res.status(500).json({ message: 'Error logging in user', error: error.message })
    }
}

const refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.cookies

        if (!refreshToken) {
            return res.status(401).json({ message: 'Refresh token not found' })
        }
        const decoded = jwt.verify(refreshToken, config.JWT_SECRET)
        if (!decoded) {
            return res.status(401).json({ message: 'Invalid refresh token' })
        }
        const newAccessToken = jwt.sign(
            {
                userId: decoded.userId,
                useremail: decoded.useremail,
                userrole: decoded.userrole
            }, config.JWT_SECRET, { expiresIn: '15m' })

        const newRefreshToken = jwt.sign(
            {
                userId: decoded.userId,
                useremail: decoded.useremail,
                userrole: decoded.userrole
            }, config.JWT_SECRET, { expiresIn: '4d' })

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            sameSite: 'strict',
            maxAge: 15 * 24 * 60 * 60 * 1000 // 15 days
        })

        res.status(200).json({ message: 'Token refreshed successfully', accessToken: newAccessToken })
    } catch (error) {
        res.status(500).json({ message: 'Error refreshing token', error: error.message })
    }
}

// LogoutSingle devices
const singlelogoutUser = async (req, res) => {
    try {
        res.clearCookie('refreshToken')

        const session = await SessionModel.updateOne(
            {
                userId: req.user_id,
                revoked: false
            },
            {
                $set: { revoked: true }
            }
        );
        if (!session) {
            return res.status(404).json({ message: 'No active session found for user' })
        }

        res.status(200).json({ message: 'User logged out successfully' })
    } catch (error) {
        res.status(500).json({ message: 'Error logging out user', error: error.message })
    }
}
// LogoutAll devices
const logoutUser = async (req, res) => {
    try {
        res.clearCookie('refreshToken')

        const session = await SessionModel.updateMany(
            {
                userId: req.user_id,
                revoked: false
            },
            {
                $set: { revoked: true }
            }
        );
        console.log(session);

        if (!session) {
            return res.status(404).json({ message: 'No active session found for user' })
        }

        res.status(200).json({ message: 'User logged out successfully' })
    } catch (error) {
        res.status(500).json({ message: 'Error logging out user', error: error.message })
    }
}
// Getme api identify karwana ha frontend ko user ke fresh info deti ha getme api

const getme = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user.user_id).select('-userpassword')

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json({ message: 'User profile fetched successfully', user })

    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch user profile', error: error.message })
    }
}


export default { registerUser, verifyOtp, resendOtp, loginUser, refreshToken, logoutUser, singlelogoutUser, getme }
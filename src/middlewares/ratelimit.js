import { rateLimit } from 'express-rate-limit'

const rateLimitMiddleware = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests, please try again after a minute.' },
})

export default rateLimitMiddleware

import { Queue } from 'bullmq';
import Redis from 'ioredis'
import config from '../config/dotenv.js'

export const connection = new Redis(config.REDIS_URI, {
    maxRetriesPerRequest: null
    // maxRetriesPerRequest: 2	Redis command ki request ko maximum 2 retries
    // per-request retry limit disable. connection stable hojayga phir retry karega request ko 
})

export const emailQueue = new Queue('emails', { connection })

export default { connection, emailQueue }
import Redis from 'ioredis'
import color from 'colors'
import config from './dotenv.js'

const redis = new Redis(config.REDIS_URI)

redis.on('connect',()=>{
    console.log(color.green('Redis server is connected'))
})
redis.on("error", (error) => {
    console.log("Redis connection error:", error.message);
});

export default redis
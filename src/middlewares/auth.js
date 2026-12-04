import jwt from 'jsonwebtoken'
import config from '../config/dotenv.js'

const authMiddleware = async (req, res, next) => {
    try {
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Unauthorized access' })
        }
        const token = req.headers.authorization.split(' ')[1]

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized access' })
        }

        const decoded = jwt.verify(token, config.JWT_SECRET)

        req.user = {
            user_id: decoded.userId,
            role: decoded.userrole,
        }
        next()
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' })
    }
}

export default authMiddleware
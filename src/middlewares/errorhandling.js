import multer from 'multer'
import color from 'colors'

const errorHandlingMiddleware = (err, req, res, next) => {

    if (err instanceof multer.MulterError) {
        console.log(color.red('Multer error:', err.message))
        return res.status(400).json({ message: err.message })
    }

    next(err)
}

export default errorHandlingMiddleware
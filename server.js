import express, { urlencoded } from 'express'
import color from 'colors'
import Db from './src/config/db.js'
import dotenv from 'dotenv'
import morgan from 'morgan'
import cookie from 'cookie-parser'
import userRouter from './src/routes/auth.route.js'
import categoryRouter, { categoryStatusRouter } from './src/routes/admin/category/category.route.js'
import subCategoryRouter from './src/routes/admin/category/subcategory.route.js'
import productRouter from './src/routes/admin/product/product.route.js'
import adminOrderRouter from './src/routes/admin/order/order.route.js'
import stockRouter from './src/routes/admin/stock/stock.route.js'
import cartRouter from './src/routes/cart.route.js'
import reviewRouter from './src/routes/review.routes.js'
import orderRouter from './src/routes/order.routes.js'
import bannerRouter from './src/routes/admin/website-management/banner.routes.js'
import contactRouter from './src/routes/admin/contact/contact.routes.js'
import announcementRouter from './src/routes/admin/website-management/announcement.routes.js'
import websiteBrandingRouter from './src/routes/admin/website-setting/websitebranding.routes.js'
import websiteGeneralSettingRouter from './src/routes/admin/website-setting/websiteGeneralSetting.route.js'
import errorHandlingMiddleware from './src/middlewares/errorhandling.js'
import notFoundMiddleware from './src/middlewares/notfound.js'
import rateLimitMiddleware from './src/middlewares/ratelimit.js'
import redis from './src/config/redis.js'
import './src/workers/email.worker.js'
import compression from 'compression'
dotenv.config()

const app = express()
app.use(compression({
    threshold: 10 * 1024, // Compress responses only if the response size is greater than 10KB
    filter: (req, res) => {
    if (req.headers['x-no-compression']) {
        return false
    }
}}))
app.use(morgan('dev'))
app.use(rateLimitMiddleware)
Db()
// Middlewares
app.use(express.json())
app.use(urlencoded({ extended: true }))
app.use(cookie())
// Prefixes
app.use('/auth/api', userRouter)
// admin Prefix
// category routes
app.use('/admin/api', categoryRouter)
app.use('/admin/api', categoryStatusRouter)
// subcategory routes
app.use('/admin/api', subCategoryRouter)
// product routes
app.use('/admin/api', productRouter)
app.use('/admin/api', adminOrderRouter)
app.use('/admin/api', stockRouter)
// cart routes
app.use('/cart/api', cartRouter)
// review routes
app.use('/review/api', reviewRouter)
// order routes
app.use('/order/api', orderRouter)
// website management routes
app.use('/admin/api', bannerRouter)
app.use('/admin/api', contactRouter)
app.use('/admin/api', announcementRouter)
// website setting routes
app.use('/admin/api', websiteBrandingRouter)
app.use('/admin/api', websiteGeneralSettingRouter)

// Not-found middleware must come after all route mounts.
app.use(notFoundMiddleware)

// Error handling middleware
app.use(errorHandlingMiddleware)
// Server's Start
const startServer = async () => {
    try {
        const result = await redis.ping()

        console.log(color.green(`Redis: ${result}`))

        app.listen(3000, () => {
            console.log(color.green(`Server is running on port 3000`))
        })

    } catch (error) {
        console.log(color.red(`Redis connection failed: ${error.message}`))
    }
}

startServer()
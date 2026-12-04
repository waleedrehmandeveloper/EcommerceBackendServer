import { unlink } from 'fs/promises'
import BannerModel from '../../../models/banner.model.js'

const parseBoolean = (value, fieldName, defaultValue = false) => {
    if (value === undefined) {
        return defaultValue
    }

    if (value === true || value === 'true') {
        return true
    }

    if (value === false || value === 'false') {
        return false
    }

    const error = new Error(`${fieldName} must be true or false`)
    error.statusCode = 400
    throw error
}

const optionalText = (value, fieldName) => {
    if (value === undefined) {
        return undefined
    }

    if (typeof value !== 'string') {
        const error = new Error(`${fieldName} must be a string`)
        error.statusCode = 400
        throw error
    }

    const trimmedValue = value.trim()
    return trimmedValue || undefined
}

const removeUploadedBanner = async (filePath) => {
    try {
        await unlink(filePath)
    } catch (error) {
        console.error('Failed to remove uploaded banner image:', error)
    }
}

const addBanner = async (req, res) => {
    const uploadedFile = req.file || null

    try {
        if (!uploadedFile) {
            const error = new Error('Banner image is required')
            error.statusCode = 400
            throw error
        }

        const { name } = req.body || {}
        const showText = parseBoolean(req.body?.showText, 'showText')
        const showButton = parseBoolean(req.body?.showButton, 'showButton')
        const heading = showText ? optionalText(req.body?.heading, 'heading') : undefined
        const text = showText ? optionalText(req.body?.text, 'text') : undefined
        const buttonText = showButton ? optionalText(req.body?.buttonText, 'buttonText') : undefined
        const buttonLink = showButton ? optionalText(req.body?.buttonLink, 'buttonLink') : undefined

        if (typeof name !== 'string' || !name.trim()) {
            const error = new Error('Banner name is required')
            error.statusCode = 400
            throw error
        }

        if (showText && !heading && !text) {
            const error = new Error('Provide a heading or text when showText is enabled')
            error.statusCode = 400
            throw error
        }

        if (showButton && (!buttonText || !buttonLink)) {
            const error = new Error('buttonText and buttonLink are required when showButton is enabled')
            error.statusCode = 400
            throw error
        }

        const banner = await BannerModel.create({
            name: name.trim(),
            imageName: uploadedFile.filename,
            imagePath: uploadedFile.path,
            showText,
            heading,
            text,
            link: optionalText(req.body?.link, 'link'),
            showButton,
            buttonText,
            buttonLink
        })

        return res.status(201).json({ message: 'Banner created successfully', banner })
    } catch (error) {
        if (uploadedFile) {
            await removeUploadedBanner(uploadedFile.path)
        }

        if (error.statusCode === 400 || error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message })
        }

        console.error('Banner creation failed:', error)
        return res.status(500).json({ message: 'Banner creation failed' })
    }
}

const fetchAllBanners = async (req, res) => {
    try {
        const banners = await BannerModel.find().sort({ createdAt: -1 })
        return res.status(200).json({
            message: 'Banners fetched successfully',
            banners
        })
    } catch (error) {
        console.error('Banner fetch failed:', error)
        return res.status(500).json({ message: 'Banners fetch failed' })
    }
}

const fetchSingleBanner = async (req, res) => {
    try {
        const banner = await BannerModel.findById(req.params.id)

        if (!banner) {
            return res.status(404).json({ message: 'Banner not found' })
        }

        return res.status(200).json({
            message: 'Banner fetched successfully',
            banner
        })
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid banner id' })
        }

        console.error('Single banner fetch failed:', error)
        return res.status(500).json({ message: 'Banner fetch failed' })
    }
}
// update banner
const updateBanner = async (req, res) => {
    const uploadedFile = req.file || null

    try {
        const banner = await BannerModel.findById(req.params.id)

        if (!banner) {
            if (uploadedFile) {
                await removeUploadedBanner(uploadedFile.path)
            }
            return res.status(404).json({ message: 'Banner not found' })
        }

        const body = req.body || {}
        const {
            name,
            heading,
            text,
            link,
            buttonText,
            buttonLink
        } = body
        
        let hasUpdates = false
        const previousImagePath = uploadedFile ? banner.imagePath : null

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                const error = new Error('Banner name must be a non-empty string')
                error.statusCode = 400
                throw error
            }
            banner.name = name.trim()
            hasUpdates = true
        }

        if (body.showText !== undefined) {
            banner.showText = parseBoolean(body.showText, 'showText', banner.showText)
            hasUpdates = true
        }
        if (heading !== undefined) {
            banner.heading = optionalText(heading, 'heading')
            hasUpdates = true
        }
        if (text !== undefined) {
            banner.text = optionalText(text, 'text')
            hasUpdates = true
        }
        if (body.showText !== undefined && !banner.showText) {
            banner.heading = undefined
            banner.text = undefined
        } else if (banner.showText && !banner.heading && !banner.text) {
            const error = new Error('Provide a heading or text when showText is enabled')
            error.statusCode = 400
            throw error
        }

        if (link !== undefined) {
            banner.link = optionalText(link, 'link')
            hasUpdates = true
        }

        if (body.showButton !== undefined) {
            banner.showButton = parseBoolean(body.showButton, 'showButton', banner.showButton)
            hasUpdates = true
        }
        if (buttonText !== undefined) {
            banner.buttonText = optionalText(buttonText, 'buttonText')
            hasUpdates = true
        }
        if (buttonLink !== undefined) {
            banner.buttonLink = optionalText(buttonLink, 'buttonLink')
            hasUpdates = true
        }
        if (body.showButton !== undefined && !banner.showButton) {
            banner.buttonText = undefined
            banner.buttonLink = undefined
        } else if (banner.showButton && (!banner.buttonText || !banner.buttonLink)) {
            const error = new Error('buttonText and buttonLink are required when showButton is enabled')
            error.statusCode = 400
            throw error
        }

        if (body.isActive !== undefined) {
            banner.isActive = parseBoolean(body.isActive, 'isActive', banner.isActive)
            hasUpdates = true
        }

        if (uploadedFile) {
            banner.imageName = uploadedFile.filename
            banner.imagePath = uploadedFile.path
            hasUpdates = true
        }

        if (!hasUpdates) {
            const error = new Error('No banner update data provided')
            error.statusCode = 400
            throw error
        }

        await banner.save()

        if (previousImagePath) {
            await removeUploadedBanner(previousImagePath)
        }

        return res.status(200).json({ message: 'Banner updated successfully', banner })
    } catch (error) {
        if (uploadedFile) {
            await removeUploadedBanner(uploadedFile.path)
        }

        if (error.statusCode === 400 || error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message })
        }

        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid banner id' })
        }

        console.error('Banner update failed:', error)
        return res.status(500).json({ message: 'Banner update failed' })
    }
}
// delete banner
const deleteBanner = async (req, res) => {
    try {
        const banner = await BannerModel.findByIdAndDelete(req.params.id)

        if (!banner) {
            return res.status(404).json({ message: 'Banner not found' })
        }

        if (banner.imagePath) {
            try {
                await unlink(banner.imagePath)
            } catch (error) {
                if (error.code !== 'ENOENT') {
                    console.error('Banner deleted but image cleanup failed:', error)
                    return res.status(500).json({ message: 'Banner deleted but image cleanup failed' })
                }
            }
        }

        return res.status(200).json({ message: 'Banner deleted successfully', banner })
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid banner id' })
        }

        console.error('Banner deletion failed:', error)
        return res.status(500).json({ message: 'Banner deletion failed' })
    }
}
// update banner status
const updateBannerStatus = async (req, res) => {
    try {
        const status = req.body?.isActive
        if (status === undefined) {
            return res.status(400).json({ message: 'isActive is required and must be true or false' })
        }

        const isActive = parseBoolean(status, 'isActive')
        const banner = await BannerModel.findByIdAndUpdate(
            req.params.id,
            { isActive },
            { new: true, runValidators: true }
        )

        if (!banner) {
            return res.status(404).json({ message: 'Banner not found' })
        }

        return res.status(200).json({
            message: `Banner ${isActive ? 'activated' : 'deactivated'} successfully`,
            banner
        })
    } catch (error) {
        if (error.statusCode === 400) {
            return res.status(400).json({ message: error.message })
        }

        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid banner id' })
        }

        console.error('Banner status update failed:', error)
        return res.status(500).json({ message: 'Banner status update failed' })
    }
}

export default { addBanner, fetchAllBanners, fetchSingleBanner, updateBanner, deleteBanner, updateBannerStatus }
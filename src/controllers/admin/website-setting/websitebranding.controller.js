import websiteBrandingModel from '../../../models/websitebranding.model.js'
import removeUploadedFiles from '../../../utils/removeimages.js'
import { unlink } from 'fs/promises'

const logoTypes = ['headerLogo', 'footerLogo', 'favicon']

const validationError = (message) => {
    const error = new Error(message)
    error.statusCode = 400
    return error
}

const addLogo = async (req, res) => {
    const body = req.body || {}
    const files = req.files || {}

    try {
        if (typeof body !== 'object' || Array.isArray(body)) {
            throw validationError('Request body must be an object')
        }

        const allowedBodyFields = [
            'headerLogo',
            'footerLogo',
            'favicon',
            'headerLogoFile',
            'footerLogoFile',
            'faviconFile'
        ];
        const invalidField = Object.keys(body).find((field) => !allowedBodyFields.includes(field))
        if (invalidField) {
            throw validationError(`Invalid branding field: ${invalidField}`)
        }

        const brandingData = {}

        if (body.headerLogo) {
            let config = body.headerLogo;
            if (typeof config === "string") {
                config = JSON.parse(config);
            }
            const file = files.headerLogoFile?.[0];

            if (config.enabled && file && config.logoAltText) {
                brandingData.headerLogo = {
                    enabled: config.enabled,
                    imageName: file.filename,
                    imagePath: file.path,
                    logoAltText: config.logoAltText
                };
            }
        }

        if (body.footerLogo) {
            let config = body.footerLogo;
            if (typeof config === "string") {
                config = JSON.parse(config);
            }
            const file = files.footerLogoFile?.[0];

            if (config.enabled && file && config.logoAltText) {
                brandingData.footerLogo = {
                    enabled: config.enabled,
                    imageName: file.filename,
                    imagePath: file.path,
                    logoAltText: config.logoAltText
                };
            }
        }

        if (body.favicon) {
            let config = body.favicon;
            if (typeof config === "string") {
                config = JSON.parse(config);
            }
            const file = files.faviconFile?.[0];

            if (config.enabled && file && config.logoAltText) {
                brandingData.favicon = {
                    enabled: config.enabled,
                    imageName: file.filename,
                    imagePath: file.path,
                    logoAltText: config.logoAltText
                }
            }
        }
        const branding = await websiteBrandingModel.create(brandingData)
        return res.status(201).json({
            message: 'Website branding created successfully',
            branding
        })
    } catch (error) {
        const uploadedFiles = Object.values(files).flat()
        console.log('Uploaded files:', uploadedFiles)
        await removeUploadedFiles(uploadedFiles)

        if (error.statusCode === 400 || error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message })
        }

        console.error('Error adding website branding:', error)
        return res.status(500).json({ message: 'Internal server error' })
    }
}

const fetchAllLogo = async (req, res) => {
    try {
        const logos = await websiteBrandingModel.find().sort({ createdAt: -1 })
        return res.status(200).json({
            message: 'Website branding fetched successfully',
            logos
        })
    } catch (error) {
        console.error('Error fetching website branding:', error)
        return res.status(500).json({ message: 'Internal server error' })
    }
}

const deleteLogo = async (req, res) => {
    const { type, logoId } = req.params
    if (!logoTypes.includes(type)) {
        return res.status(400).json({
            message: `Invalid logo type. Type must be one of: ${logoTypes.join(', ')}`
        })
    }

    try {
        const logo = await websiteBrandingModel.findOneAndUpdate(
            { _id: logoId, [`${type}.enabled`]: true },
            {
                $set: {
                    [type]: {
                        enabled: false,
                        imageName: null,
                        imagePath: null,
                        logoAltText: null
                    }
                }
            },
            {
                sort: { createdAt: -1 },
                new: true
            }
        );

        if (!logo) {
            return res.status(404).json({ message: `${type} not found` })
        }

        const deletedLogo = {
            enabled: false,
            imageName: null,
            imagePath: null,
            logoAltText: null
        }

        const imagePath = [logo[type]?.imagePath]
        if (!imagePath) {
            removeUploadedFiles(imagePath)
        }

        return res.status(200).json({
            message: `${type} deleted successfully`,
            logo: {[type]: deletedLogo }
        })
    } catch (error) {
        console.error('Error deleting website logo:', error)
        return res.status(500).json({ message: 'Internal server error' })
    }
}

export default { addLogo, fetchAllLogo, deleteLogo }

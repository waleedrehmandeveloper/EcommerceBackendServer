import mongoose from 'mongoose'

const bannerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Banner name is required'],
        trim: true
    },

    imageName: {
        type: String,
        required: [true, 'Banner image name is required'],
        trim: true
    },

    imagePath: {
        type: String,
        required: [true, 'Banner image path is required'],
        trim: true
    },

    showText: {
        type: Boolean,
        default: false
    },

    heading: {
        type: String,
        trim: true
    },

    text: {
        type: String,
        trim: true
    },

    link: {
        type: String,
        trim: true
    },

    showButton: {
        type: Boolean,
        default: false
    },

    buttonText: {
        type: String,
        trim: true
    },

    buttonLink: {
        type: String,
        trim: true
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true })

const BannerModel = mongoose.model('Banner', bannerSchema)

export default BannerModel

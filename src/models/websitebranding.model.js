import mongoose from "mongoose";

const websiteBrandingSchema = new mongoose.Schema({

    headerLogo: {
        enabled: {
            type: Boolean,
            default: false
        },
        imageName: {
            type: String,
            default: null
        },
        imagePath: {
            type: String,
            default: null
        },
        logoAltText: {
            type: String,
            default: null
        }
    },

    footerLogo: {
        enabled: {
            type: Boolean,
            default: false
        },
        imageName: {
            type: String,
            default: null
        },
        imagePath: {
            type: String,
            default: null
        },
        logoAltText: {
            type: String,
            default: null
        }
    },

    favicon: {
        enabled: {
            type: Boolean,
            default: false
        },
        imageName: {
            type: String,
            default: null
        },
        imagePath: {
            type: String,
            default: null
        },
        logoAltText: {
            type: String,
            default: null
        }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const websiteBrandingModel = mongoose.model(
    "WebsiteBranding",
    websiteBrandingSchema
)

export default websiteBrandingModel
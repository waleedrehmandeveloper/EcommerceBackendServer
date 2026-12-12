import mongoose from 'mongoose';

const websiteGeneralSettingSchema = new mongoose.Schema({
    storeName: {
        value: {
            type: String,
            trim: true,
            default: null
        },
        display: {
            header: {
                type: Boolean,
                default: true
            },
            footer: {
                type: Boolean,
                default: true
            },
            contactPage: {
                type: Boolean,
                default: true
            }
        }
    },
    storeDescription: {
        type: String,
        trim: true,
        default: null
    },
    supportEmail: {
        type: String,
        trim: true,
        lowercase: true,
        default: null
    },
    supportPhone: {
        type: String,
        trim: true,
        default: null
    },
    address: {
        type: String,
        trim: true,
        default: null
    },
    copyrightText: {
        type: String,
        trim: true,
        default: null
    }

}, {
    timestamps: true
});

const websiteGeneralSettingModel = mongoose.model(
    'WebsiteGeneralSetting',
    websiteGeneralSettingSchema
)

export default websiteGeneralSettingModel

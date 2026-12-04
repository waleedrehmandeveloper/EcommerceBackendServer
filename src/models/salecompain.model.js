
import mongoose from 'mongoose'

const saleRuleSchema = new mongoose.Schema({
    targetType: {
        type: String,
        enum: ['all', 'category', 'subcategory', 'product'],
        required: true
    },

    categoryIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    }],

    subcategoryIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subcategory'
    }],

    productIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    }],

    discountType: {
        type: String,
        enum: ['percentage', 'fixed'],
        required: [ true, 'Discount type is required']
    },

    discountValue: {
        type: Number,
        required: [ true, 'Discount value is required'],
        min: [0.01, 'Discount value must be greater than 0']
    },

    minProductPrice: {
        type: Number,
        default: 0,
        min: [0, 'Minimum product price must be a positive number']
    }
}, { _id: true })


const saleCampaignSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    description: {
        type: String,
        trim: true,
        default: ''
    },

    rules: {
        type: [saleRuleSchema],
        required: true,
        validate: {
            validator: rules => rules.length > 0,
            message: 'At least one sale rule is required'
        }
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ['draft', 'scheduled', 'active', 'paused', 'expired'],
        default: 'draft'
    }

}, { timestamps: true })

const SaleCampaignModel = mongoose.model('SaleCampaign', saleCampaignSchema)

export default SaleCampaignModel

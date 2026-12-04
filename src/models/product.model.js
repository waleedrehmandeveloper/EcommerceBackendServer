import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true
    },

    slug: {
        type: String,
        required: [true, 'Product slug is required'],
        unique: [true, 'Product slug already exists'],
        lowercase: true,
        trim: true
    },

    description: {
        type: String,
        trim: true
    },

    price: {
        type: Number,
        required: [true, 'Product price is required'],
        min: 0
    },

    discountPrice: {
        type: Number,
        min: 0
    },

    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category is required']
    },

    subcategoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subcategory',
        required: [true, 'Subcategory is required']
    },

    imagePath: {
        type: [{ type: String, trim: true }],
        default: []
    },

    imageName: {
        type: [{ type: String, trim: true }],
        default: []
    },

    variants: [{
        size: {
            type: String,
            trim: true
        },
        color: {
            type: String,
            trim: true
        },
        stock: {
            type: Number,
            min: 0,
            default: 0
        }
    }],

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true })

const ProductModel = mongoose.model('Product', productSchema)

export default ProductModel

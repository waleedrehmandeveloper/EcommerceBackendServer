import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Category name is required'],
        trim: true
    },

    slug: {
        type: String,
        required: [true, 'Category slug is required'],
        unique: [true, 'Category slug already exists'],
        lowercase: true,
        trim: true
    },

    description: {
        type: String,
        trim: true
    },

    imageName: {
        type: String,
        required: [true, 'Category image name is required']
    },

    imagePath: {
        type: String,
        required: [true, 'Category image path is required']
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true })

const CategoryModel = mongoose.model('Category', categorySchema)

export default CategoryModel
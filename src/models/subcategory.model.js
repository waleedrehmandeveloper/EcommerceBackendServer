import mongoose from 'mongoose'

const subcategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Subcategory name is required'],
        trim: true
    },

    slug: {
        type: String,
        required: [true, 'Subcategory slug is required'],
        lowercase: true,
        trim: true
    },

    description: {
        type: String
    },

    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category is required']
    },

    imageName: {
        type: String
    },

    imagePath: {    
        type: String
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true })

const SubCategoryModel = mongoose.model('Subcategory', subcategorySchema)

export default SubCategoryModel
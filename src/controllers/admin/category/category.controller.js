import { error } from "console"
import CategoryModel from "../../../models/category.model.js"
import fs from 'fs/promises'
// create Category
const createCategory = async (req, res) => {
    // console.log('Uploaded File:', req.file)
    // console.log('File Exists:', fs.existsSync(req.file.path))
    // isme true ata ha agar true ata ha to upload ho raha ha images
    try {
        const { name, description, } = req.body
        const imageName = req.file.filename
        const imagePath = req.file.path
        const slug = name.trim().toLowerCase()

        if (!req.file) {
            return res.status(400).json({ message: 'Category image is required' })
        }
        const category = await CategoryModel.create({ name, slug, description, imageName, imagePath })

        if (!category) {
            return res.status(400).json({ message: "Category creation failed" })
        }
        res.status(201).json({ message: "Category created successfully", category })
    } catch (error) {
       res.status(500).json({ message: 'Category creation failed', error: error.message })
    }
}
// fetch Category
const fetchAllCategory = async (req, res) => {
    try {
        const category = await CategoryModel.find()
        if (!category) {
            return res.status(400).json({ message: "Category fetched failed" })
        }
        res.status(200).json({ message: 'Category fetched successfully', category })
    } catch (error) {
        res.status(500).json({ message: 'Category fetched failed', error: error.message })
    }
}

// fetch Specific Category
const fetchSingleCategory = async (req, res) => {
    try {
        const _id = req.params.id
        const category = await CategoryModel.find({ _id })
        if (!category) {
            return res.status(400).json({ message: "Single Category fetched failed" })
        }
        res.status(200).json({ message: 'Single Category fetched successfully', category })
    } catch (error) {
        res.status(500).json({ message: 'Single Category fetched failed', error: error.message })
    }
}

// update Category
const updateCategory = async (req, res) => {
    try {
        const _id = req.params.id
        const { name, description } = req.body
        const imageName = req.file.filename
        const imagePath = req.file.path
        const slug = name.trim().toLowerCase()
        const category = await CategoryModel.findByIdAndUpdate(_id, { name, slug, description, imageName, imagePath })
        if (!category) {
            return res.status(400).json({ message: "Update Category failed" })
        }
        const imageOldPath = category.imagePath
        await fs.unlink(imageOldPath) 
        res.status(200).json({ message: 'Update Category successfully', category })
    } catch (error) {
        res.status(500).json({ message: 'Update Category failed', error: error.message })
    }
}
// delete category
const deleteCategory = async (req,res)=>{
    try {
        const _id = req.params.id
        const category = await CategoryModel.findByIdAndDelete(_id)
        if (!category) {
            return res.status(400).json({ message: "Delete Category failed" })
        }
        const imageOldPath = category.imagePath
        await fs.unlink(imageOldPath)
        res.status(200).json({ message: 'Deleted Category successfully', category })
    } catch (error) {
        res.status(500).json({ message: 'Delete Category failed', error: error.message })
    }
}

// update a category's active status
const updateCategoryStatus = async (req, res) => {
    try {
        const { isActive } = req.body || {}
        if (typeof isActive !== "boolean") {
            return res.status(400).json({ message: "isActive must be a boolean" })
        }

        const category = await CategoryModel.findByIdAndUpdate(
            req.params.id,
            { isActive },
            // runvalidator ek bar [hir check karga schema me boolean nhi hoga tor reject]
            { new: true, runValidators: true }
        )
        if (!category) {
            return res.status(404).json({ message: "Category not found" })
        }

        return res.status(200).json({ message: "Category status updated successfully", category })
    } catch (error) {
        return res.status(500).json({ message: "Category status update failed", error: error.message })
    }
}

export default { createCategory, fetchAllCategory, fetchSingleCategory, updateCategory, deleteCategory, updateCategoryStatus }
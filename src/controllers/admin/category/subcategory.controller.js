import SubCategoryModel from "../../../models/subcategory.model.js";
import fs from "fs/promises";
import color from 'colors'

// create subcategory
const createSubCategory = async (req, res) => {
    try {
        const { name, description, categoryId } = req.body
        const slug = name.trim().toLowerCase()
        const imageName = req.file.filename
        const imagePath = req.file.path

        if (!req.file) {
            return res.status(400).json({ message: 'Subcategory image is required' })
        }
        const subcategory = await SubCategoryModel.create({ name, slug, description, categoryId, imageName, imagePath })
        if (!subcategory) {
            return res.status(400).json({ message: "Subcategory creation failed" })
        }
        res.status(201).json({ message: "Subcategory created successfully", subcategory })
    } catch (error) {
        res.status(500).json({ message: 'Subcategory creation failed', error: error.message })
    }
}

// subcategory fetched
const readAllSubCategory = async (req, res) => {
    try {
        const subategory = await SubCategoryModel.find()
        if (!subategory) {
            return res.status(400).json({ message: "Subcategory fetched failed" })
        }
        res.status(200).json({ message: "Subcategory fetched successfully", subcategory })
    } catch (error) {
        res.status(500).json({ message: 'Subcategory fetched failed', error: error.message })
    }
}

// fetchSubcategoriesByCategory
// Specific category ki subcategories
const readSubcategoriesByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params

        const subcategories = await SubCategoryModel.find({ categoryId })
        if (!subcategories) {
            return res.status(400).json({ message: "Subcategory fetched by category failed" })
        }

        return res.status(200).json({ message: "Subcategory by Category fetched successfully", subcategories })

    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

// fetch a specific subcategory
const readSingleSubCategory = async (req, res) => {
    try {
        const subcategory = await SubCategoryModel.findById(req.params.id)
        if (!subcategory) {
            return res.status(404).json({ message: "Single Subcategory fetched failed" })
        }
        return res.status(200).json({ message: "Single Subcategory fetched successfully", subcategory })
    } catch (error) {
        return res.status(500).json({ message: "Single Subcategory fetched failed", error: error.message })
    }
}

// update a specific subcategory
const updateSubCategory = async (req, res) => {
    try {
        const subcategory = await SubCategoryModel.findById(req.params.id)
        if (!subcategory) {
            return res.status(404).json({ message: "Subcategory not found" })
        }

        const { name, description, categoryId, isActive } = req.body || {}
        let hasUpdates = false

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({ message: "Subcategory name must be a non-empty string" })
            }
            subcategory.name = name.trim()
            subcategory.slug = name.trim().toLowerCase()
            hasUpdates = true
        }
        if (description !== undefined) {
            subcategory.description = description
            hasUpdates = true
        }
        if (categoryId !== undefined) {
            subcategory.categoryId = categoryId
            hasUpdates = true
        }
        if (isActive !== undefined) {
            subcategory.isActive = isActive
            hasUpdates = true
        }

        const previousImagePath = subcategory.imagePath
        if (req.file) {
            subcategory.imageName = req.file.filename
            subcategory.imagePath = req.file.path
            hasUpdates = true
        }

        if (!hasUpdates) {
            return res.status(400).json({ message: "No subcategory update data provided" })
        }

        await subcategory.save()

        if (req.file && previousImagePath) {
            try {
                await fs.unlink(previousImagePath)
            } catch (error) {
                console.error(color.red('Old image delete failed:'), error.message)
            }
        }

        return res.status(200).json({ message: "Subcategory updated successfully", subcategory })
    } catch (error) {
        return res.status(500).json({ message: "Subcategory update failed", error: error.message })
    }
}

// delete a specific subcategory
const deleteSubCategory = async (req, res) => {
    try {
        const subcategory = await SubCategoryModel.findByIdAndDelete(req.params.id)
        if (!subcategory) {
            return res.status(404).json({ message: "Subcategory not found" })
        }

        if (subcategory.imagePath) {
            try {
                await fs.unlink(subcategory.imagePath)
            } catch (error) {
                // ENOENT ka matlab hai Error: No such file or directory.
                if (error.code !== "ENOENT") {
                    console.error(color.red('Subcategory deleted but image cleanup failed'))
                }
            }
        }

        return res.status(200).json({ message: "Subcategory deleted successfully", subcategory })
    } catch (error) {
        return res.status(500).json({ message: "Subcategory deletion failed", error: error.message })
    }
}

// update a subcategory's active status
const updateSubCategoryStatus = async (req, res) => {
    try {
        const { isActive } = req.body || {}
        if (typeof isActive !== "boolean") {
            return res.status(400).json({ message: "isActive must be a boolean" })
        }

        const subcategory = await SubCategoryModel.findByIdAndUpdate(
            req.params.id,
            { isActive },
            { new: true, runValidators: true }
        )
        if (!subcategory) {
            return res.status(404).json({ message: "Subcategory not found" })
        }

        return res.status(200).json({ message: "Subcategory status updated successfully", subcategory })
    } catch (error) {
        return res.status(500).json({ message: "Subcategory status update failed", error: error.message })
    }
}

export default { createSubCategory, readAllSubCategory, readSubcategoriesByCategory, readSingleSubCategory, updateSubCategory, deleteSubCategory, updateSubCategoryStatus }
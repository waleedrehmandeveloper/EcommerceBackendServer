import slugify from '../../../utils/slug.js'
import parseVariants from '../../../utils/parsevariants.js'
import ProductModel from '../../../models/product.model.js'
import removeProductImageFiles from '../../../utils/removeimages.js'

const createProduct = async (req, res) => {
    const uploadedFiles = Array.isArray(req.files) ? req.files : []

    try {
        const body = req.body || {}
        const variants = parseVariants(body.variants)

        const slug = slugify(body.name)

        const product = await ProductModel.create({
            name: body.name,
            slug,
            description: body.description,
            price: body.price,
            discountPrice: body.discountPrice,
            categoryId: body.categoryId,
            subcategoryId: body.subcategoryId,
            imagePath: uploadedFiles.map((file) => file.path),
            imageName: uploadedFiles.map((file) => file.filename),
            variants,
            isActive: body.isActive
        })

        return res.status(201).json({ message: 'Product created successfully', product })
    } catch (error) {
        await removeProductImageFiles(uploadedFiles.map((file) => file.path))

        if (error.statusCode === 400) {
            return res.status(400).json({ message: error.message })
        }

        if (error.name === 'ValidationError') {
            const errors = Object.fromEntries(
                Object.entries(error.errors).map(([field, validationError]) => [field, validationError.message])
            )
            return res.status(400).json({ message: 'Product validation failed', errors })
        }

        if (error.code === 11000) {
            return res.status(409).json({ message: 'Product slug already exists' })
        }

        console.error('Product creation failed:', error)
        return res.status(500).json({ message: 'Product creation failed' })
    }
}

const readAllProduct = async (req, res) => {
    try {
        const products = await ProductModel.find()

        if (!products || products.length === 0) {
            return res.status(404).json({ message: 'No products found' })
        }

        return res.status(200).json({ message: 'Products fetched successfully', products })
    } catch (error) {
        console.error('Product fetch failed:', error)
        return res.status(500).json({ message: 'Product fetch failed' })
    }
}

const fetchSingleProduct = async (req, res) => {
    try {
        const product = await ProductModel.findById(req.params.id)

        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }

        return res.status(200).json({ message: 'Product fetched successfully', product })
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid product ID' })
        }

        console.error('Single product fetch failed:', error)
        return res.status(500).json({ message: 'Single product fetch failed' })
    }
}

const fetchProductsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params
        const products = await ProductModel.find({ categoryId })

        if (!products || products.length === 0) {
            return res.status(404).json({ message: 'No products found for this category' })
        }

        return res.status(200).json({ message: 'Products fetched successfully', products })
    } catch (error) {
        // ObjectId ka format hi galat hai. -> Cast Error
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid category ID' })
        }

        console.error('Products by category fetch failed:', error)
        return res.status(500).json({ message: 'Products by category fetch failed' })
    }
}

const fetchProductsBySubcategory = async (req, res) => {
    try {
        const { subcategoryId } = req.params
        const products = await ProductModel.find({ subcategoryId })

        if (!products || products.length === 0) {
            return res.status(404).json({ message: 'No products found for this subcategory' })
        }

        return res.status(200).json({ message: 'Products fetched successfully', products })
    } catch (error) {
        // ObjectId ka format hi galat hai. -> Cast Error
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid subcategory ID' })
        }

        console.error('Products by subcategory fetch failed:', error)
        return res.status(500).json({ message: 'Products by subcategory fetch failed' })
    }
}

const updateProduct = async (req, res) => {
    const uploadedFiles = Array.isArray(req.files) ? req.files : []

    try {
        const product = await ProductModel.findById(req.params.id)

        if (!product) {
            // Agar request ke saath nayi images upload hui thin, unhein delete kar dete hain. Warna database mein product na milne ke bawajood files server par reh jaatin.
            await removeProductImageFiles(uploadedFiles.map((file) => file.path))
            return res.status(404).json({ message: 'Product not found' })
        }

        const previousImagePaths = uploadedFiles.length > 0 ? (product.imagePath || []).slice() : []
        const {
            name,
            description,
            price,
            discountPrice,
            categoryId,
            subcategoryId,
            variants,
            isActive
        } = req.body || {}
        let hasUpdates = false

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                await removeProductImageFiles(uploadedFiles.map((file) => file.path))
                return res.status(400).json({ message: 'Product name must be a non-empty string' })
            }

            product.name = name.trim()
            product.slug = slugify(product.name)
            hasUpdates = true
        }
        if (description !== undefined) {
            product.description = description
            hasUpdates = true
        }
        if (price !== undefined) {
            product.price = price
            hasUpdates = true
        }
        if (discountPrice !== undefined) {
            product.discountPrice = discountPrice
            hasUpdates = true
        }
        if (categoryId !== undefined) {
            product.categoryId = categoryId
            hasUpdates = true
        }
        if (subcategoryId !== undefined) {
            product.subcategoryId = subcategoryId
            hasUpdates = true
        }
        if (variants !== undefined) {
            product.variants = parseVariants(variants)
            hasUpdates = true
        }
        if (isActive !== undefined) {
            product.isActive = isActive
            hasUpdates = true
        }

        if (uploadedFiles.length > 0) {
            product.imagePath = uploadedFiles.map((file) => file.path)
            product.imageName = uploadedFiles.map((file) => file.filename)
            hasUpdates = true
        }

        if (!hasUpdates) {
            // Agar na koi field bheji gayi aur na image, to request bekaar hai.
            // 400 response bhejte hain.
            // Koi uploaded file ho to cleanup bhi karte hain.
            await removeProductImageFiles(uploadedFiles.map((file) => file.path))
            return res.status(400).json({ message: 'No product update data provided' })
        }

        await product.save()

        // Agar nayi images lagayi gayi thin, to save ke baad purani image files delete hoti hain.
        if (previousImagePaths.length > 0) {
            await removeProductImageFiles(previousImagePaths)
        }

        return res.status(200).json({ message: 'Product updated successfully', product })
    } catch (error) {
        await removeProductImageFiles(uploadedFiles.map((file) => file.path))

        if (error.statusCode === 400) {
            return res.status(400).json({ message: error.message })
        }

        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid product ID or field value' })
        }

        if (error.name === 'ValidationError') {
            const errors = Object.fromEntries(
                Object.entries(error.errors).map(([field, validationError]) => [field, validationError.message])
            )
            return res.status(400).json({ message: 'Product validation failed', errors })
        }
        // Yahan sirf slug is liye likha hai kyunki product.model.js mein slug par unique constraint laga hua hai. Is constraint ki wajah se do products ka slug same nahi ho sakta. MongoDB aisi duplicate value par error.code === 11000 deta hai.
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Product slug already exists' })
        }

        console.error('Product update failed:', error)
        return res.status(500).json({ message: 'Product update failed' })
    }
}

const deleteProduct = async (req, res) => {
    try {
        const product = await ProductModel.findByIdAndDelete(req.params.id)

        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }

        await removeProductImageFiles(product.imagePath || [])

        return res.status(200).json({ message: 'Product deleted successfully', product })
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid product ID' })
        }

        console.error('Product deletion failed:', error)
        return res.status(500).json({ message: 'Product deletion failed' })
    }
}

const updateProductStatus = async (req, res) => {
    try {
        const { isActive } = req.body || {}
        if (typeof isActive !== 'boolean') {
            return res.status(400).json({ message: 'isActive must be a boolean' })
        }

        const product = await ProductModel.findByIdAndUpdate(
            req.params.id,
            { isActive },
            { new: true, runValidators: true }
        )

        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }

        return res.status(200).json({ message: 'Product status updated successfully', product })
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid product ID' })
        }

        console.error('Product status update failed:', error)
        return res.status(500).json({ message: 'Product status update failed' })
    }
}

export default { createProduct, readAllProduct, fetchSingleProduct, fetchProductsByCategory, fetchProductsBySubcategory, updateProduct, deleteProduct, updateProductStatus }
import { isValidObjectId } from "mongoose"
import ProductModel from "../../../models/product.model.js"

const fetchAllStocks = async (req, res) => {
    try {
        const { productId } = req.params

        if (!isValidObjectId(productId)) {
            return res.status(400).json({ message: 'Invalid product ID' })
        }

        const product = await ProductModel.findById(productId).select('_id name variants')

        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }

        const stocks = product.variants.map(({ _id, size, color, stock }) => ({
            variantId: _id,
            size,
            color,
            stock
        }))

        return res.status(200).json({
            message: 'Product stocks fetched successfully',
            productId: product._id,
            productName: product.name,
            stocks
        })
    } catch (error) {
        console.error('Fetch product stocks failed:', error)
        return res.status(500).json({ message: 'Failed to fetch product stocks' })
    }
}

const managestock = async (req, res) => {
    try {
        const { productId } = req.params
        const { variantId, size, color, stock } = req.body || {}

        if (!isValidObjectId(productId)) {
            return res.status(400).json({
                message: "Invalid product ID"
            })
        }

        if (
            typeof size !== 'string' ||
            !size.trim() ||
            typeof color !== 'string' ||
            !color.trim() ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            return res.status(400).json({ message: 'Valid size, color, and non-negative stock are required' })
        }

        const product = await ProductModel.findById(productId)
        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            })
        }
        const variant = product.variants.id(variantId)
        
        if(!variant){
            return res.status(404).json({
                message: "Product variant not found"
            })
        }

        variant.size = size.trim()
        variant.color = color.trim()
        variant.stock += stock
        await product.save()

        return res.status(200).json({
            message: "Stock updated successfully",
            product
        })

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: 'Invalid stock data' })
        }

        console.error("Manage stock error:", error)
        return res.status(500).json({
            message: "Failed to update stock"
        })
    }
}

const deleteStock = async (req, res) => {
    try {
        const { productId, variantId } = req.params

        if (!isValidObjectId(productId)) {
            return res.status(400).json({ message: 'Invalid product ID' })
        }

        if (!isValidObjectId(variantId)) {
            return res.status(400).json({ message: 'Invalid variant ID' })
        }

        const product = await ProductModel.findById(productId)

        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }

        const variant = product.variants.id(variantId)

        if (!variant) {
            return res.status(404).json({ message: 'Product variant not found' })
        }

        variant.deleteOne()
        await product.save()

        return res.status(200).json({
            message: 'Product variant stock deleted successfully',
            productId: product._id,
            variantId
        })
    } catch (error) {
        console.error('Delete product stock failed:', error)
        return res.status(500).json({ message: 'Failed to delete product stock' })
    }
}

export default { fetchAllStocks, managestock, deleteStock }

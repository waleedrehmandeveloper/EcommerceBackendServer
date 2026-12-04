import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User is required']
    },
    items: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: [true, 'Product ID is required']
        },
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true
        },
        imagePath: {
            type: [{ type: String, trim: true }],
            default: []
        },
        imageName: {
            type: [{ type: String, trim: true }],
            default: []
        },
        price: {
            type: Number,
            required: [true, 'Product price is required'],
            min: [0, 'Product price cannot be negative']
        },
        size: {
            type: String,
            trim: true
        },
        color: {
            type: String,
            trim: true
        },
        quantity: {
            type: Number,
            required: [true, 'Product quantity is required'],
            min: [1, 'Product quantity must be at least 1']
        }
    }],
    shippingAddress: {
        fullName: {
            type: String,
            required: [true, 'Full name is required'],
            trim: true
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            trim: true
        },
        city: {
            type: String,
            required: [true, 'City is required'],
            trim: true
        },
        area: {
            type: String,
            required: [true, 'Area is required'],
            trim: true
        },
        completeAddress: {
            type: String,
            required: [true, 'Complete address is required'],
            trim: true
        },
        postalCode: {
            type: String,
            trim: true
        }
    },
    subtotal: {
        type: Number,
        required: [true, 'Subtotal is required'],
        min: [0, 'Subtotal cannot be negative']
    },
    deliveryCharges: {
        type: Number,
        default: 0,
        min: [0, 'Delivery charges cannot be negative']
    },
    totalAmount: {
        type: Number,
        required: [true, 'Total amount is required'],
        min: [0, 'Total amount cannot be negative']
    },
    paymentMethod: {
        type: String,
        enum: ['COD', 'Online'],
        default: 'COD'
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
        default: 'Pending'
    },
    orderStatus: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Pending'
    }
}, { timestamps: true })

const OrderModel = mongoose.model('Order', orderSchema)

export default OrderModel

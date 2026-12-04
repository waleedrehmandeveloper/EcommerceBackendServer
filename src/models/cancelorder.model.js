import mongoose from "mongoose"

const cancellationSchema = new mongoose.Schema({
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reason: {
        type: String,
        enum: [
            'ORDERED_BY_MISTAKE',
            'WRONG_SIZE_OR_COLOR',
            'WRONG_DELIVERY_ADDRESS',
            'NO_LONGER_NEEDED',
            'OTHER'
        ],
        required: true
    },

    otherReason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: null
    },

    cancelledBy: {
        type: String,
        enum: ['customer'],
        default: 'customer'
    },

    cancelledAt: {
        type: Date,
        default: Date.now
    }
})

const cancelOrderModel = mongoose.model('cancelorders', cancellationSchema)
export default cancelOrderModel

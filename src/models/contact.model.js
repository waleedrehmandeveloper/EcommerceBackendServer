import mongoose from 'mongoose'

const contactSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, 'name is required']
    },
    phone: {
        type: String,
        trim: true,
        required: [true, 'phone is required']
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'email must be valid'],
        required: [true, 'email is required']
    },
    city: {
        type: String,
        trim: true,
        required: [true, 'city is required']
    },
    comment: {
        type: String,
        trim: true,
        required: [true, 'comment is required']
    },
    status: {
        type: String,
        enum: ['unread', 'read', 'replied'],
        default: 'unread'
    }
}, {
    timestamps: true
})

const ContactModel = mongoose.model('Contact', contactSchema)

export default ContactModel
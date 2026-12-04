import ContactModel from '../../../models/contact.model.js'
import { isValidObjectId } from 'mongoose'

const submitcontacts = async (req, res) => {
    try {
        const { name, phone, email, city, comment } = req.body || {}
        const contactMessage = await ContactModel.create({ name, phone, email, city, comment })

        return res.status(201).json({
            message: 'Contact message submitted successfully',
            contactMessage
        })
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.fromEntries(
                Object.entries(error.errors).map(([field, validationError]) => [field, validationError.message])
            )
            return res.status(400).json({ message: 'Contact validation failed', errors })
        }

        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid contact data' })
        }

        console.error('Contact submission failed:', error)
        return res.status(500).json({ message: 'Failed to submit contact message' })
    }
}

const fetchAllContactMessages = async (req, res) => {
    try {
        const contactMessages = await ContactModel.find().sort({ createdAt: -1 })

        return res.status(200).json({
            message: 'Contact messages fetched successfully',
            contactMessages
        })
    } catch (error) {
        console.error('Fetching contact messages failed:', error)
        return res.status(500).json({ message: 'Failed to fetch contact messages' })
    }
}

const fetchContactMessageById = async (req, res) => {
    try {
        const { id } = req.params

        if (!isValidObjectId(id)) {
            return res.status(400).json({ message: 'Invalid contact message ID' })
        }

        const contactMessage = await ContactModel.findById(id)

        if (!contactMessage) {
            return res.status(404).json({ message: 'Contact message not found' })
        }

        return res.status(200).json({
            message: 'Contact message fetched successfully',
            contactMessage
        })
    } catch (error) {
        console.error('Fetching contact message failed:', error)
        return res.status(500).json({ message: 'Failed to fetch contact message' })
    }
}

const updateContactMessageStatus = async (req, res) => {
    try {
        const { id } = req.params
        const { status } = req.body || {}

        if (!isValidObjectId(id)) {
            return res.status(400).json({ message: 'Invalid contact message ID' })
        }

        const allowedStatuses = ['unread', 'read', 'replied']
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Status must be one of: unread, read, replied'
            })
        }

        const contactMessage = await ContactModel.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        )

        if (!contactMessage) {
            return res.status(404).json({ message: 'Contact message not found' })
        }

        return res.status(200).json({
            message: 'Contact message status updated successfully',
            contactMessage
        })
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Contact message status validation failed',
                errors: Object.fromEntries(
                    Object.entries(error.errors).map(([field, validationError]) => [
                        field,
                        validationError.message
                    ])
                )
            })
        }

        console.error('Updating contact message status failed:', error)
        return res.status(500).json({ message: 'Failed to update contact message status' })
    }
}

const deleteContactMessage = async (req, res) => {
    try {
        const { id } = req.params

        if (!isValidObjectId(id)) {
            return res.status(400).json({ message: 'Invalid contact message ID' })
        }

        const contactMessage = await ContactModel.findByIdAndDelete(id)

        if (!contactMessage) {
            return res.status(404).json({ message: 'Contact message not found' })
        }

        return res.status(200).json({
            message: 'Contact message deleted successfully',
            contactMessage
        })
    } catch (error) {
        console.error('Deleting contact message failed:', error)
        return res.status(500).json({ message: 'Failed to delete contact message' })
    }
}

export default { submitcontacts, fetchAllContactMessages, fetchContactMessageById, updateContactMessageStatus, deleteContactMessage }
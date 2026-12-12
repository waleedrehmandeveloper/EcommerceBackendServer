import websiteGeneralSettingModel from '../../../models/websiteGeneralSetting.model.js'
import mongoose, { isValidObjectId } from 'mongoose'

const settingFields = [
    'storeName',
    'storeDescription',
    'supportEmail',
    'supportPhone',
    'address',
    'copyrightText'
]

const displayOptions = ['header', 'footer', 'contactPage']
const stringFields = [
    'storeDescription',
    'supportEmail',
    'supportPhone',
    'address',
    'copyrightText'
]

const createGeneralSetting = async (req, res) => {
    const body = req.body

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ message: 'Request body must be an object' })
    }

    const invalidField = Object.keys(body).find((field) => !settingFields.includes(field))
    if (invalidField) {
        return res.status(400).json({ message: `Invalid setting field: ${invalidField}` })
    }

    if (body.storeName !== undefined) {
        const { storeName } = body
        if (!storeName || typeof storeName !== 'object' || Array.isArray(storeName)) {
            return res.status(400).json({ message: 'storeName must be an object' })
        }

        const invalidStoreNameField = Object.keys(storeName).find(
            (field) => !['value', 'display'].includes(field)
        )
        if (invalidStoreNameField) {
            return res.status(400).json({ message: `Invalid storeName field: ${invalidStoreNameField}` })
        }

        if (storeName.value !== undefined && storeName.value !== null && typeof storeName.value !== 'string') {
            return res.status(400).json({ message: 'storeName.value must be a string or null' })
        }

        if (storeName.display !== undefined) {
            const { display } = storeName
            if (!display || typeof display !== 'object' || Array.isArray(display)) {
                return res.status(400).json({ message: 'storeName.display must be an object' })
            }

            const invalidOption = Object.keys(display).find((option) => !displayOptions.includes(option))
            if (invalidOption) {
                return res.status(400).json({ message: `Invalid storeName display option: ${invalidOption}` })
            }

            const invalidBooleanOption = displayOptions.find(
                (option) => display[option] !== undefined && typeof display[option] !== 'boolean'
            )
            if (invalidBooleanOption) {
                return res.status(400).json({
                    message: `storeName.display.${invalidBooleanOption} must be a boolean`
                })
            }
        }
    }

    const invalidStringField = stringFields.find(
        (field) => body[field] !== undefined && body[field] !== null && typeof body[field] !== 'string'
    )
    if (invalidStringField) {
        return res.status(400).json({ message: `${invalidStringField} must be a string or null` })
    }

    try {
        const existingSetting = await websiteGeneralSettingModel.findOne()
        if (existingSetting) {
            return res.status(409).json({ message: 'General website settings have already been created' })
        }

        const setting = await websiteGeneralSettingModel.create(body)
        return res.status(201).json({
            message: 'General website settings created successfully',
            setting
        })
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ message: error.message })
        }

        console.error('Creating general website settings failed:', error)
        return res.status(500).json({ message: 'Failed to create general website settings' })
    }
}


const fetchGeneralSetting = async (req, res) => {
    try {
        const setting = await websiteGeneralSettingModel.find();

        if (!setting) {
            return res.status(404).json({
                message: 'General website settings not found'
            });
        }

        return res.status(200).json({
            message: 'General website settings fetched successfully',
            setting
        });
    } catch (error) {
        console.error('Fetching general website settings failed:', error);
        return res.status(500).json({
            message: 'Failed to fetch general website settings'
        });
    }
};

const updateGeneralSetting = async (req, res) => {
    const body = req.body;

    // Validate request body
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({
            message: 'Request body must be an object'
        });
    }

    const { id } = req.params;

    // Validate MongoDB ID
    if (!isValidObjectId(id)) {
        return res.status(400).json({
            message: 'Invalid setting ID'
        });
    }

    const allowedFields = [
        'storeName',
        'storeDescription',
        'supportEmail',
        'supportPhone',
        'address',
        'copyrightText'
    ];

    // Reject unknown fields
    const invalidField = Object.keys(body).find(
        field => !allowedFields.includes(field)
    );

    if (invalidField) {
        return res.status(400).json({
            message: `Invalid field: ${invalidField}`
        });
    }

    let updateData = {};

    // Handle storeName
    if (body.storeName !== undefined) {
        const storeName = body.storeName;

        if (!storeName || typeof storeName !== 'object' || Array.isArray(storeName)) {
            return res.status(400).json({
                message: 'storeName must be an object'
            });
        }

        const allowedStoreNameFields = ['value', 'display'];

        const invalidStoreNameField = Object.keys(storeName).find(
            field => !allowedStoreNameFields.includes(field)
        )

        if (invalidStoreNameField) {
            return res.status(400).json({
                message: `Invalid storeName field: ${invalidStoreNameField}`
            });
        }

        // Update storeName.value
        if (storeName.value !== undefined) {
            if (storeName.value !== null && typeof storeName.value !== 'string') {
                return res.status(400).json({
                    message: 'storeName.value must be a string or null'
                });
            }

            updateData['storeName.value'] = storeName.value;
        }

        // Handle storeName.display
        if (storeName.display !== undefined) {
            const display = storeName.display;

            if (!display || typeof display !== 'object' || Array.isArray(display)) {
                return res.status(400).json({
                    message: 'storeName.display must be an object'
                });
            }

            const allowedDisplayFields = ['header', 'footer', 'contactPage'];

            const invalidDisplayField = Object.keys(display).find(
                field => !allowedDisplayFields.includes(field)
            );

            if (invalidDisplayField) {
                return res.status(400).json({
                    message: `Invalid display field: ${invalidDisplayField}`
                });
            }

            const invalidDisplayValue = Object.keys(display).find(
                field => typeof display[field] !== 'boolean'
            );

            if (invalidDisplayValue) {
                return res.status(400).json({
                    message: `storeName.display.${invalidDisplayValue} must be a boolean`
                });
            }

            // Update only supplied display properties
            for (const field of Object.keys(display)) {
                updateData[`storeName.display.${field}`] = display[field];
            }
        }
    }

    // Validate simple string fields
    const stringFields = [
        'storeDescription',
        'supportEmail',
        'supportPhone',
        'address',
        'copyrightText'
    ];

    for (const field of stringFields) {
        if (body[field] !== undefined) {
            if (body[field] !== null && typeof body[field] !== 'string') {
                return res.status(400).json({
                    message: `${field} must be a string or null`
                });
            }

            updateData[field] = body[field];
        }
    }

    // Reject empty updates
    if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
            message: 'Please provide at least one field to update'
        });
    }

    try {
        const updatedSetting = await websiteGeneralSettingModel.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!updatedSetting) {
            return res.status(404).json({
                message: 'General website settings not found'
            });
        }

        return res.status(200).json({
            message: 'General website settings updated successfully',
            setting: updatedSetting
        })

    } catch (error) {
        if (
            error.name === 'ValidationError' ||
            error.name === 'CastError'
        ) {
            return res.status(400).json({
                message: error.message
            })
        }

        return res.status(500).json({
            message: 'Failed to update general website settings'
        })
    }
}

export default { createGeneralSetting, fetchGeneralSetting, updateGeneralSetting }
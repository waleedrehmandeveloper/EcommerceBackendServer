import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        message: {
            type: String,
            required: true,
            trim: true
        },

        // Message styling
        messageColor: {
            type: String,
            default: "#FFFFFF"
        },

        backgroundColor: {
            type: String,
            default: "#000000"
        },

        // Optional button
        button: {
            enabled: {
                type: Boolean,
                default: false
            },
            text: {
                type: String,
                trim: true
            },
            link: {
                type: String,
                trim: true
            },
            textColor: {
                type: String,
                default: "#FFFFFF"
            },
            backgroundColor: {
                type: String,
                default: "#FF0000"
            }
        },

        // Optional message destination
        destination: {
            enabled: {
                type: Boolean,
                default: false
            },
            link: {
                type: String,
                trim: true
            }
        },

        // Optional animation
        animation: {
            enabled: {
                type: Boolean,
                default: false
            },
            type: {
                type: String,
                enum: ["slideLeft", "slideRight", "fade"],
                default: "slideLeft"
            }
        },

        // Optional countdown
        countdown: {
            enabled: {
                type: Boolean,
                default: false
            },
            endAt: {
                type: Date
            }
        },

        // Optional scheduling
        schedule: {
            enabled: {
                type: Boolean,
                default: false
            },
            startAt: {
                type: Date
            },
            endAt: {
                type: Date
            }
        },

        // Link announcement with a Sale
        saleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Sale",
            default: null
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const announcementModel = mongoose.model(
    "Announcement",
    announcementSchema
)
export default announcementModel

import announcementModel from "../../../models/announcement.model.js";
import mongoose from "mongoose";

// Create Announcement
const addAnnouncement = async (req, res) => {
    try {
        const {
            name,
            message,
            messageColor,
            backgroundColor,
            button,
            destination,
            animation,
            countdown,
            schedule,
            saleId,
            isActive
        } = req.body || {}

        // 1. Required fields validation
        if (!name?.trim() || !message?.trim()) {
            return res.status(400).json({ message: "Announcement name and message are required" })
        }

        // 2. Button validation
        if (button?.enabled) {
            if (!button.text?.trim() || !button.link?.trim()) {
                return res.status(400).json({ message: "Button text and link are required" });
            }
        }

        // 3. Destination validation
        if (destination?.enabled && !destination.link?.trim()) {
            return res.status(400).json({
                message: "Destination link is required"
            });
        }

        // 4. Animation validation
        const allowedAnimations = [
            "slideLeft",
            "slideRight",
            "fade"
        ];

        if (
            animation?.enabled &&
            !allowedAnimations.includes(animation.type)
        ) {
            return res.status(400).json({
                message: "Invalid animation type"
            });
        }

        // 5. Countdown validation
        if (countdown?.enabled) {
            if (
                !countdown.endAt ||
                isNaN(new Date(countdown.endAt).getTime())
            ) {
                return res.status(400).json({
                    message: "Valid countdown end date is required"
                });
            }
        }

        // 6. Schedule validation
        if (schedule?.enabled) {
            const startAt = new Date(schedule.startAt);
            const endAt = new Date(schedule.endAt);
            if (
                !schedule.startAt ||
                !schedule.endAt ||
                isNaN(startAt.getTime()) ||
                isNaN(endAt.getTime())
            ) {
                return res.status(400).json({
                    message: "Valid start and end dates are required"
                });
            }

            if (endAt <= startAt) {
                return res.status(400).json({
                    message: "End date must be after start date"
                });
            }
        }

        // 7. Sale ID validation
        if (saleId && !mongoose.isValidObjectId(saleId)) {
            return res.status(400).json({
                message: "Invalid sale ID"
            });
        }

        // 8. Prepare clean announcement data
        const announcementData = {
            name: name.trim(),
            message: message.trim(),

            messageColor: messageColor || "#FFFFFF",
            backgroundColor: backgroundColor || "#000000",

            button: button?.enabled
                ? button
                : { enabled: false },

            destination: destination?.enabled
                ? destination
                : { enabled: false },

            animation: animation?.enabled
                ? animation
                : { enabled: false },

            countdown: countdown?.enabled
                ? countdown
                : { enabled: false },

            schedule: schedule?.enabled
                ? schedule
                : { enabled: false },

            saleId: saleId || null,

            isActive: isActive ?? true
        };

        // 9. Save in database
        const newAnnouncement = await announcementModel.create(
            announcementData
        );

        return res.status(201).json({
            message: "Announcement created successfully",
            announcement: newAnnouncement
        });

    } catch (error) {
        console.error("Add Announcement Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

const fetchAllAnnouncements = async (req, res) => {
    try {
        const announcements = await announcementModel.find().sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Announcements fetched successfully",
            announcements
        });
    } catch (error) {
        console.error("Fetching announcements failed:", error);
        return res.status(500).json({
            message: "Failed to fetch announcements"
        });
    }
};

const getActiveAnnouncements = async (req, res) => {
    try {
        const announcements = await announcementModel.find({ isActive: true }).sort({ createdAt: -1 });
        return res.status(200).json({ announcements });
    } catch (error) {
        console.error("Fetching website announcements failed:", error);
        return res.status(500).json({ message: "Failed to fetch announcements" });
    }
};

const fetchSingleAnnouncement = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid announcement ID" });
        }

        const announcement = await announcementModel.findById(req.params.id);
        if (!announcement) {
            return res.status(404).json({ message: "Announcement not found" });
        }

        return res.status(200).json({
            message: "Announcement fetched successfully",
            announcement
        });
    } catch (error) {
        console.error("Fetching announcement failed:", error);
        return res.status(500).json({
            message: "Failed to fetch announcement"
        });
    }
}


const updateAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid announcement ID"
            });
        }

        const announcement = await announcementModel.findById(id);

        if (!announcement) {
            return res.status(404).json({
                message: "Announcement not found"
            });
        }

        const {
            name,
            message,
            messageColor,
            backgroundColor,
            button,
            destination,
            animation,
            countdown,
            schedule,
            saleId,
            isActive
        } = req.body;

        let hasUpdate = false;

        // 1. Simple fields
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Invalid announcement name"
                });
            }

            announcement.name = name.trim();
            hasUpdate = true;
        }

        if (message !== undefined) {
            if (typeof message !== "string" || !message.trim()) {
                return res.status(400).json({
                    message: "Invalid announcement message"
                });
            }

            announcement.message = message.trim();
            hasUpdate = true;
        }

        if (messageColor !== undefined) {
            announcement.messageColor = messageColor;
            hasUpdate = true;
        }

        if (backgroundColor !== undefined) {
            announcement.backgroundColor = backgroundColor;
            hasUpdate = true;
        }

        if (typeof isActive !== "undefined") {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    message: "isActive must be boolean"
                });
            }

            announcement.isActive = isActive;
            hasUpdate = true;
        }

        // 2. Button object
        if (button !== undefined) {
            if (!button || typeof button !== "object" || Array.isArray(button)) {
                return res.status(400).json({
                    message: "Invalid button object"
                });
            }

            if (button.enabled !== undefined) {
                announcement.set("button.enabled", button.enabled);
            }

            if (button.text !== undefined) {
                announcement.set("button.text", button.text);
            }

            if (button.link !== undefined) {
                announcement.set("button.link", button.link);
            }

            if (button.textColor !== undefined) {
                announcement.set("button.textColor", button.textColor);
            }

            if (button.backgroundColor !== undefined) {
                announcement.set("button.backgroundColor", button.backgroundColor);
            }

            hasUpdate = true;
        }

        // 3. Destination object
        if (destination !== undefined) {
            if (!destination || typeof destination !== "object" || Array.isArray(destination)) {
                return res.status(400).json({
                    message: "Invalid destination object"
                });
            }

            if (destination.enabled !== undefined) {
                announcement.set("destination.enabled", destination.enabled);
            }

            if (destination.link !== undefined) {
                announcement.set("destination.link", destination.link);
            }

            hasUpdate = true;
        }

        // 4. Animation object
        if (animation !== undefined) {
            if (!animation || typeof animation !== "object" || Array.isArray(animation)) {
                return res.status(400).json({
                    message: "Invalid animation object"
                });
            }

            if (animation.enabled !== undefined) {
                announcement.set("animation.enabled", animation.enabled);
            }

            if (animation.type !== undefined) {
                const allowedAnimations = [
                    "slideLeft",
                    "slideRight",
                    "fade"
                ];

                if (!allowedAnimations.includes(animation.type)) {
                    return res.status(400).json({
                        message: "Invalid animation type"
                    });
                }

                announcement.set("animation.type", animation.type);
            }

            hasUpdate = true;
        }

        // 5. Countdown object
        if (countdown !== undefined) {
            if (!countdown || typeof countdown !== "object" || Array.isArray(countdown)) {
                return res.status(400).json({
                    message: "Invalid countdown object"
                });
            }

            if (countdown.enabled !== undefined) {
                announcement.set("countdown.enabled", countdown.enabled);
            }

            if (countdown.endAt !== undefined) {
                if (isNaN(new Date(countdown.endAt).getTime())) {
                    return res.status(400).json({
                        message: "Invalid countdown end date"
                    });
                }

                announcement.set("countdown.endAt", countdown.endAt);
            }

            hasUpdate = true;
        }

        // 6. Schedule object
        if (schedule !== undefined) {
            if (!schedule || typeof schedule !== "object" || Array.isArray(schedule)) {
                return res.status(400).json({
                    message: "Invalid schedule object"
                });
            }

            if (schedule.enabled !== undefined) {
                announcement.set("schedule.enabled", schedule.enabled);
            }

            if (schedule.startAt !== undefined) {
                announcement.set("schedule.startAt", schedule.startAt);
            }

            if (schedule.endAt !== undefined) {
                announcement.set("schedule.endAt", schedule.endAt);
            }

            hasUpdate = true;
        }

        // 7. Sale ID
        if (saleId !== undefined) {
            if (saleId !== null && !mongoose.isValidObjectId(saleId)) {
                return res.status(400).json({
                    message: "Invalid sale ID"
                });
            }

            announcement.saleId = saleId;
            hasUpdate = true;
        }

        // 8. Check update data
        if (!hasUpdate) {
            return res.status(400).json({
                message: "No update data provided"
            });
        }

        // 9. Save
        await announcement.save();

        return res.status(200).json({
            message: "Announcement updated successfully",
            announcement
        });

    } catch (error) {
        if (
            error.name === "CastError" ||
            error.name === "ValidationError"
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error("Updating announcement failed:", error);

        return res.status(500).json({
            message: "Failed to update announcement"
        });
    }
};

const deleteAnnouncement = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid announcement ID" });
        }

        const announcement = await announcementModel.findByIdAndDelete(req.params.id);
        if (!announcement) {
            return res.status(404).json({ message: "Announcement not found" });
        }

        return res.status(200).json({
            message: "Announcement deleted successfully"
        });
    } catch (error) {
        console.error("Deleting announcement failed:", error);
        return res.status(500).json({
            message: "Failed to delete announcement"
        });
    }
};

const updateAnnouncementStatus = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid announcement ID" });
        }

        const { isActive } = req.body || {};
        if (typeof isActive !== "boolean") {
            return res.status(400).json({ message: "isActive is required and must be a boolean" });
        }

        const announcement = await announcementModel.findByIdAndUpdate(
            req.params.id,
            { isActive },
            { new: true, runValidators: true }
        );
        if (!announcement) {
            return res.status(404).json({ message: "Announcement not found" });
        }

        return res.status(200).json({
            message: `Announcement ${isActive ? "activated" : "deactivated"} successfully`,
            announcement
        });
    } catch (error) {
        console.error("Updating announcement status failed:", error);
        return res.status(500).json({ message: "Failed to update announcement status" });
    }
};


export default { addAnnouncement, fetchAllAnnouncements, getActiveAnnouncements, fetchSingleAnnouncement, updateAnnouncement, deleteAnnouncement, updateAnnouncementStatus }

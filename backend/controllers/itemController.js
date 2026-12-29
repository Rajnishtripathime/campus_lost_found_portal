
const Item = require("../models/Item");
const cloudinary = require("../config/cloudinary");

const {
    getImageEmbedding,
    getTextEmbedding
} = require("../services/aiService");

const {
    findMatches
} = require("../services/matchingService");


// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {

    return new Promise((resolve, reject) => {

        const uploadStream =
            cloudinary.uploader.upload_stream(
                {
                    folder: "college-lost-found",
                    resource_type: "image"
                },
                (error, result) => {

                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

        uploadStream.end(fileBuffer);
    });
};


// Create lost or found item
const createItem = async (req, res, next) => {

    let uploadedImage = null;
    let itemSaved = false;

    try {

        const {
            title,
            description = "",
            category,
            type,
            location,
            date
        } = req.body || {};

        // Validate required fields
        if (
            [title, category, type, location, date]
                .some(value =>
                    typeof value !== "string" ||
                    !value.trim()
                )
        ) {
            return res.status(400).json({
                message: "Required fields are missing"
            });
        }

        // Validate item details
        if (
            typeof description !== "string" ||
            description.length > 1000 ||
            title.trim().length > 100 ||
            location.trim().length > 200
        ) {
            return res.status(400).json({
                message: "Invalid item details"
            });
        }

        const categories = [
            "Bags",
            "Electronics",
            "Books",
            "Documents",
            "Accessories",
            "Clothing",
            "Keys",
            "Other"
        ];

        if (!categories.includes(category)) {
            return res.status(400).json({
                message: "Invalid category"
            });
        }

        // Validate item type
        if (!["lost", "found"].includes(type)) {
            return res.status(400).json({
                message: "Type must be lost or found"
            });
        }

        // Validate date
        const itemDate = new Date(date);

        if (Number.isNaN(itemDate.getTime())) {
            return res.status(400).json({
                message: "Invalid date"
            });
        }

        const cleanDescription = description.trim();

        // Require at least an image or description
        if (!req.file && !cleanDescription) {
            return res.status(400).json({
                message: "Provide an image or description"
            });
        }

        let imageEmbedding;
        let textEmbedding;


        // Generate image embedding using CLIP
        if (req.file) {

            imageEmbedding =
                await getImageEmbedding(req.file);
        }


        // Generate text embedding using CLIP
        if (cleanDescription) {

            textEmbedding =
                await getTextEmbedding(cleanDescription);
        }


        // Upload image to Cloudinary
        if (req.file) {

            uploadedImage = await uploadToCloudinary(
                req.file.buffer
            );
        }


        // Save item and embeddings in MongoDB
        const item = await Item.create({

            title: title.trim(),

            description: cleanDescription,

            category,

            type,

            location: location.trim(),

            date: itemDate,

            imageUrl:
                uploadedImage?.secure_url || "",

            imagePublicId:
                uploadedImage?.public_id || "",

            imageEmbedding,

            textEmbedding,

            owner: req.user._id
        });

        itemSaved = true;


        // Automatic AI matching
        let matchCount = 0;
        let matchingStatus = "completed";

        try {

            const matches = await findMatches(
                item._id
            );

            matchCount = matches.filter(
                match => match.status === "suggested"
            ).length;

        } catch (matchingError) {

            matchingStatus = "failed";

            console.error(
                "Automatic matching failed:",
                matchingError.message
            );
        }


        // Remove private and unnecessary fields
        const itemData = item.toObject();

        delete itemData.imageEmbedding;
        delete itemData.textEmbedding;
        delete itemData.imagePublicId;


        // Return successful response
        res.status(201).json({

            success: true,

            message: "Item posted successfully",

            item: itemData,

            embeddings: {
                imageGenerated: Boolean(imageEmbedding),
                textGenerated: Boolean(textEmbedding)
            },

            matching: {
                status: matchingStatus,
                matchCount
            }
        });

    } catch (error) {

        // Delete uploaded image if item was not saved
        if (!itemSaved && uploadedImage?.public_id) {

            try {

                await cloudinary.uploader.destroy(
                    uploadedImage.public_id
                );

            } catch (cleanupError) {

                console.error(
                    "Image cleanup failed:",
                    cleanupError.message
                );
            }
        }

        next(error);
    }
};


// Get all available items
const getItems = async (req, res, next) => {

    try {

        const filter = {
            status: "available"
        };

        const { type, category } = req.query;

        // Filter by lost or found
        if (type) {

            if (!["lost", "found"].includes(type)) {
                return res.status(400).json({
                    message: "Invalid item type"
                });
            }

            filter.type = type;
        }

        // Filter by category
        if (typeof category === "string" && category) {

            filter.category = category;
        }

        const items = await Item.find(filter)
            .populate("owner", "name")
            .sort({ createdAt: -1 })
            .limit(100);

        res.status(200).json({

            success: true,

            count: items.length,

            items
        });

    } catch (error) {

        next(error);
    }
};


// Get single item
const getItemById = async (req, res, next) => {

    try {

        const item = await Item.findById(
            req.params.id
        ).populate("owner", "name");

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json({

            success: true,

            item
        });

    } catch (error) {

        next(error);
    }
};


// Get logged-in user's items
const getMyItems = async (req, res, next) => {

    try {

        const items = await Item.find({

            owner: req.user._id

        }).sort({ createdAt: -1 });

        res.status(200).json({

            success: true,

            count: items.length,

            items
        });

    } catch (error) {

        next(error);
    }
};


// Delete item
const deleteItem = async (req, res, next) => {

    try {

        const item = await Item.findById(
            req.params.id
        ).select("+imagePublicId");

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        // Check whether the user posted this item
        if (
            item.owner.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "You cannot delete this item"
            });
        }

        // Only available items can be deleted
        if (item.status !== "available") {

            return res.status(409).json({
                message: "Only available items can be deleted"
            });
        }

        // Delete item from MongoDB
        const deletedItem = await Item.findOneAndDelete({

            _id: item._id,

            owner: req.user._id,

            status: "available"
        });

        if (!deletedItem) {

            return res.status(409).json({
                message: "Item is no longer available"
            });
        }

        // Delete image from Cloudinary
        if (item.imagePublicId) {

            try {

                await cloudinary.uploader.destroy(
                    item.imagePublicId
                );

            } catch (cleanupError) {

                console.error(
                    "Image cleanup failed:",
                    cleanupError.message
                );
            }
        }

        res.status(200).json({

            success: true,

            message: "Item deleted successfully"
        });

    } catch (error) {

        next(error);
    }
};


module.exports = {
    createItem,
    getItems,
    getItemById,
    getMyItems,
    deleteItem
};


const Item = require("../models/Item");
const Match = require("../models/Match");

const {
    findMatches
} = require("../services/matchingService");


// Helper function to retrieve available matches
const getAvailableMatches = async (filter) => {

    const matches = await Match.find({
        ...filter,
        status: "suggested"
    })

    .populate({
        path: "lostItem",
        match: { status: "available" },
        populate: {
            path: "owner",
            select: "name"
        }
    })

    .populate({
        path: "foundItem",
        match: { status: "available" },
        populate: {
            path: "owner",
            select: "name"
        }
    })

    .sort({
        finalScore: -1
    });

    return matches.filter(
        match =>
            match.lostItem &&
            match.foundItem
    );
};


// Get matches for a particular item
const getItemMatches = async (req, res, next) => {

    try {

        const item = await Item.findById(
            req.params.itemId
        );

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (
            item.owner.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const matches = await getAvailableMatches({
            $or: [
                { lostItem: item._id },
                { foundItem: item._id }
            ]
        });

        res.status(200).json({
            success: true,
            count: matches.length,
            matches
        });

    } catch (error) {
        next(error);
    }
};


// Get all matches belonging to logged-in user
const getMyMatches = async (req, res, next) => {

    try {

        const items = await Item.find({
            owner: req.user._id,
            status: "available"
        }).select("_id");

        const itemIds = items.map(
            item => item._id
        );

        const matches = await getAvailableMatches({
            $or: [
                {
                    lostItem: { $in: itemIds }
                },
                {
                    foundItem: { $in: itemIds }
                }
            ]
        });

        res.status(200).json({
            success: true,
            count: matches.length,
            matches
        });

    } catch (error) {
        next(error);
    }
};


// Manually retry matching
const refreshMatches = async (req, res, next) => {

    try {

        const item = await Item.findById(
            req.params.itemId
        );

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (
            item.owner.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        if (item.status !== "available") {
            return res.status(409).json({
                message: "Item is not available"
            });
        }

        await findMatches(item._id);

        const matches = await getAvailableMatches({
            $or: [
                { lostItem: item._id },
                { foundItem: item._id }
            ]
        });

        res.status(200).json({
            success: true,
            message: "Matching completed",
            count: matches.length,
            matches
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getItemMatches,
    getMyMatches,
    refreshMatches
};

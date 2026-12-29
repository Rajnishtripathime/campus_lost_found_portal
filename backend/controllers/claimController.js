
const mongoose = require("mongoose");

const Claim = require("../models/Claim");
const Item = require("../models/Item");
const Match = require("../models/Match");

const {
    createNotification
} = require("../services/notificationService");


// Helper for custom errors
const createError = (message, status) => {

    const error = new Error(message);

    error.status = status;

    return error;
};


// Submit ownership claim
const createClaim = async (req, res, next) => {

    try {

        const {
            matchId,
            evidence
        } = req.body || {};

        if (!mongoose.isValidObjectId(matchId)) {

            return res.status(400).json({
                message: "Valid match ID is required"
            });
        }

        if (
            typeof evidence !== "string" ||
            evidence.trim().length < 20 ||
            evidence.trim().length > 2000
        ) {

            return res.status(400).json({
                message:
                    "Ownership evidence must contain 20 to 2000 characters"
            });
        }

        let claim;

        await mongoose.connection.transaction(
            async (session) => {

                const match = await Match.findById(
                    matchId
                ).session(session);

                if (!match) {
                    throw createError(
                        "Match not found",
                        404
                    );
                }

                if (match.status !== "suggested") {
                    throw createError(
                        "Match is no longer available",
                        409
                    );
                }

                const lostItem = await Item.findById(
                    match.lostItem
                ).session(session);

                const foundItem = await Item.findById(
                    match.foundItem
                ).session(session);

                if (!lostItem || !foundItem) {
                    throw createError(
                        "Related item not found",
                        404
                    );
                }

                if (
                    lostItem.owner.toString() !==
                    req.user._id.toString()
                ) {
                    throw createError(
                        "Only the lost item reporter can submit a claim",
                        403
                    );
                }

                if (
                    lostItem.status !== "available" ||
                    foundItem.status !== "available"
                ) {
                    throw createError(
                        "Item is no longer available",
                        409
                    );
                }

                const existingClaim =
                    await Claim.findOne({
                        match: match._id
                    }).session(session);

                if (existingClaim) {
                    throw createError(
                        "A claim already exists for this match",
                        409
                    );
                }

                const claims = await Claim.create(
                    [{
                        match: match._id,
                        lostItem: lostItem._id,
                        foundItem: foundItem._id,
                        claimant: req.user._id,
                        finder: foundItem.owner,
                        evidence: evidence.trim()
                    }],
                    { session }
                );

                claim = claims[0];

                await createNotification({
                    recipient: foundItem.owner,
                    type: "claim_received",
                    message:
                        `Someone submitted an ownership claim for ${foundItem.title}`,
                    claim: claim._id,
                    session
                });
            }
        );

        res.status(201).json({
            success: true,
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        next(error);
    }
};


// Get claims submitted by logged-in student
const getMyClaims = async (req, res, next) => {

    try {

        const claims = await Claim.find({
            claimant: req.user._id
        })
        .populate(
            "lostItem",
            "title imageUrl status"
        )
        .populate(
            "foundItem",
            "title imageUrl status"
        )
        .populate("finder", "name")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: claims.length,
            claims
        });

    } catch (error) {
        next(error);
    }
};


// Get claims received by finder
const getReceivedClaims = async (req, res, next) => {

    try {

        const claims = await Claim.find({
            finder: req.user._id
        })
        .populate(
            "lostItem",
            "title imageUrl status"
        )
        .populate(
            "foundItem",
            "title imageUrl status"
        )
        .populate("claimant", "name")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: claims.length,
            claims
        });

    } catch (error) {
        next(error);
    }
};


// Approve or reject claim
const reviewClaim = async (req, res, next) => {

    try {

        const {
            status,
            reviewMessage = ""
        } = req.body || {};

        if (
            !["approved", "rejected"].includes(status)
        ) {

            return res.status(400).json({
                message:
                    "Status must be approved or rejected"
            });
        }

        if (
            typeof reviewMessage !== "string" ||
            reviewMessage.length > 500
        ) {

            return res.status(400).json({
                message: "Invalid review message"
            });
        }

        let claim;

        await mongoose.connection.transaction(
            async (session) => {

                claim = await Claim.findById(
                    req.params.id
                ).session(session);

                if (!claim) {
                    throw createError(
                        "Claim not found",
                        404
                    );
                }

                if (
                    claim.finder.toString() !==
                    req.user._id.toString()
                ) {
                    throw createError(
                        "Only the finder can review this claim",
                        403
                    );
                }

                if (claim.status !== "pending") {
                    throw createError(
                        "Claim has already been reviewed",
                        409
                    );
                }


                // Approve claim
                if (status === "approved") {

                    const match =
                        await Match.findOneAndUpdate(
                            {
                                _id: claim.match,
                                status: "suggested"
                            },
                            {
                                status: "accepted"
                            },
                            {
                                new: true,
                                session
                            }
                        );

                    if (!match) {
                        throw createError(
                            "Match is no longer available",
                            409
                        );
                    }

                    const foundItem =
                        await Item.findOneAndUpdate(
                            {
                                _id: claim.foundItem,
                                owner: claim.finder,
                                status: "available"
                            },
                            {
                                status: "claimed"
                            },
                            {
                                new: true,
                                session
                            }
                        );

                    const lostItem =
                        await Item.findOneAndUpdate(
                            {
                                _id: claim.lostItem,
                                owner: claim.claimant,
                                status: "available"
                            },
                            {
                                status: "claimed"
                            },
                            {
                                new: true,
                                session
                            }
                        );

                    if (!foundItem || !lostItem) {
                        throw createError(
                            "One of the items is no longer available",
                            409
                        );
                    }


                    // Find competing pending claims
                    const competingClaims =
                        await Claim.find({
                            _id: { $ne: claim._id },
                            status: "pending",
                            $or: [
                                {
                                    foundItem:
                                        claim.foundItem
                                },
                                {
                                    lostItem:
                                        claim.lostItem
                                }
                            ]
                        }).session(session);


                    // Reject competing claims
                    for (const competing of competingClaims) {

                        competing.status = "rejected";

                        competing.reviewMessage =
                            "Another claim has been approved for this item";

                        competing.reviewedAt =
                            new Date();

                        await competing.save({
                            session
                        });

                        await createNotification({
                            recipient:
                                competing.claimant,
                            type: "claim_rejected",
                            message:
                                "Your claim was closed because another claim was approved",
                            claim: competing._id,
                            session
                        });
                    }


                    // Close competing suggested matches
                    await Match.updateMany(
                        {
                            _id: { $ne: claim.match },
                            status: "suggested",
                            $or: [
                                {
                                    foundItem:
                                        claim.foundItem
                                },
                                {
                                    lostItem:
                                        claim.lostItem
                                }
                            ]
                        },
                        {
                            status: "rejected"
                        },
                        { session }
                    );

                } else {

                    // Reject the selected match
                    await Match.updateOne(
                        {
                            _id: claim.match,
                            status: "suggested"
                        },
                        {
                            status: "rejected"
                        },
                        { session }
                    );
                }


                // Update claim
                claim.status = status;

                claim.reviewMessage =
                    reviewMessage.trim();

                claim.reviewedAt = new Date();

                await claim.save({ session });


                // Notify claimant
                await createNotification({

                    recipient: claim.claimant,

                    type:
                        status === "approved"
                            ? "claim_approved"
                            : "claim_rejected",

                    message:
                        status === "approved"
                            ? "Your ownership claim has been approved"
                            : "Your ownership claim has been rejected",

                    claim: claim._id,

                    session
                });
            }
        );

        res.status(200).json({
            success: true,
            message: `Claim ${status} successfully`,
            claim
        });

    } catch (error) {
        next(error);
    }
};


// Confirm physical recovery
const confirmRecovery = async (req, res, next) => {

    try {

        let claim;

        await mongoose.connection.transaction(
            async (session) => {

                claim = await Claim.findById(
                    req.params.id
                ).session(session);

                if (!claim) {
                    throw createError(
                        "Claim not found",
                        404
                    );
                }

                if (
                    claim.claimant.toString() !==
                    req.user._id.toString()
                ) {
                    throw createError(
                        "Only the claimant can confirm recovery",
                        403
                    );
                }

                if (claim.status !== "approved") {
                    throw createError(
                        "Claim must be approved first",
                        409
                    );
                }

                const result = await Item.updateMany(
                    {
                        _id: {
                            $in: [
                                claim.lostItem,
                                claim.foundItem
                            ]
                        },
                        status: "claimed"
                    },
                    {
                        status: "recovered"
                    },
                    { session }
                );

                if (result.modifiedCount !== 2) {
                    throw createError(
                        "Unable to complete item recovery",
                        409
                    );
                }

                claim.status = "recovered";

                claim.recoveredAt = new Date();

                await claim.save({ session });

                await createNotification({
                    recipient: claim.finder,
                    type: "item_recovered",
                    message:
                        "The claimant confirmed successful item recovery",
                    claim: claim._id,
                    session
                });
            }
        );

        res.status(200).json({
            success: true,
            message: "Item recovered successfully",
            claim
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createClaim,
    getMyClaims,
    getReceivedClaims,
    reviewClaim,
    confirmRecovery
};

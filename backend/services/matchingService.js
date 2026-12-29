
const Item = require("../models/Item");
const Match = require("../models/Match");

const cosineSimilarity = require(
    "../utils/similarity"
);

const {
    searchSimilarItems
} = require("./vectorSearchService");

const {
    createNotification
} = require("./notificationService");


// Ranking configuration
const WEIGHTS = {
    imageToImage: 0.40,
    textToImage: 0.20,
    imageToText: 0.20,
    category: 0.10,
    location: 0.05,
    date: 0.05
};

const MIN_MATCH_SCORE = 0.45;
const MIN_AI_SCORE = 0.20;
const MAX_MATCHES = 10;


// Check embedding
const hasEmbedding = (embedding) => {

    return (
        Array.isArray(embedding) &&
        embedding.length === 512 &&
        embedding.every(Number.isFinite)
    );
};


// Calculate AI similarity
const calculateAIScore = (vectorA, vectorB) => {

    if (
        !hasEmbedding(vectorA) ||
        !hasEmbedding(vectorB)
    ) {
        return null;
    }

    const score = cosineSimilarity(
        vectorA,
        vectorB
    );

    if (score === null) {
        return null;
    }

    return Math.max(0, score);
};


// Category similarity
const calculateCategoryScore = (itemA, itemB) => {

    return itemA.category === itemB.category
        ? 1
        : 0;
};


// Location similarity
const calculateLocationScore = (itemA, itemB) => {

    const locationA =
        itemA.location.trim().toLowerCase();

    const locationB =
        itemB.location.trim().toLowerCase();

    return locationA === locationB ? 1 : 0;
};


// Date similarity
const calculateDateScore = (itemA, itemB) => {

    const millisecondsPerDay =
        1000 * 60 * 60 * 24;

    const difference = Math.abs(
        new Date(itemA.date).getTime() -
        new Date(itemB.date).getTime()
    );

    const differenceInDays =
        difference / millisecondsPerDay;

    return Math.max(
        0,
        1 - differenceInDays / 30
    );
};


// Calculate hybrid score
const calculateHybridScore = (lostItem, foundItem) => {

    const scores = {

        imageToImage: calculateAIScore(
            lostItem.imageEmbedding,
            foundItem.imageEmbedding
        ),

        textToImage: calculateAIScore(
            lostItem.textEmbedding,
            foundItem.imageEmbedding
        ),

        imageToText: calculateAIScore(
            lostItem.imageEmbedding,
            foundItem.textEmbedding
        ),

        category: calculateCategoryScore(
            lostItem,
            foundItem
        ),

        location: calculateLocationScore(
            lostItem,
            foundItem
        ),

        date: calculateDateScore(
            lostItem,
            foundItem
        )
    };

    const aiScores = [
        scores.imageToImage,
        scores.textToImage,
        scores.imageToText
    ].filter(score => score !== null);

    if (aiScores.length === 0) {
        return null;
    }

    if (Math.max(...aiScores) < MIN_AI_SCORE) {
        return null;
    }

    let weightedScore = 0;
    let totalWeight = 0;

    for (const key of Object.keys(WEIGHTS)) {

        const score = scores[key];

        if (score !== null) {

            weightedScore +=
                score * WEIGHTS[key];

            totalWeight += WEIGHTS[key];
        }
    }

    return {
        scores,
        finalScore: weightedScore / totalWeight
    };
};


// Retrieve candidates
const getCandidates = async (sourceItem) => {

    const targetType =
        sourceItem.type === "lost"
            ? "found"
            : "lost";

    const searches = [];

    if (hasEmbedding(sourceItem.imageEmbedding)) {

        searches.push(
            searchSimilarItems(
                sourceItem.imageEmbedding,
                "imageEmbedding",
                targetType,
                sourceItem.embeddingModel
            )
        );

        searches.push(
            searchSimilarItems(
                sourceItem.imageEmbedding,
                "textEmbedding",
                targetType,
                sourceItem.embeddingModel
            )
        );
    }

    if (hasEmbedding(sourceItem.textEmbedding)) {

        searches.push(
            searchSimilarItems(
                sourceItem.textEmbedding,
                "imageEmbedding",
                targetType,
                sourceItem.embeddingModel
            )
        );
    }

    const searchResults =
        await Promise.all(searches);

    const candidateIds = [
        ...new Set(
            searchResults
                .flat()
                .map(result =>
                    result._id.toString()
                )
        )
    ];

    if (candidateIds.length === 0) {
        return [];
    }

    return await Item.find({

        _id: { $in: candidateIds },

        type: targetType,

        status: "available",

        embeddingModel:
            sourceItem.embeddingModel,

        owner: { $ne: sourceItem.owner }

    }).select(
        "+imageEmbedding +textEmbedding"
    );
};


// Notify both students
const notifyMatchedUsers = async (
    match,
    lostItem,
    foundItem
) => {

    await Promise.all([

        createNotification({

            recipient: lostItem.owner,

            type: "match_found",

            message:
                `A potential match was found for your lost item: ${lostItem.title}`,

            match: match._id
        }),

        createNotification({

            recipient: foundItem.owner,

            type: "match_found",

            message:
                `Someone may have lost the item you found: ${foundItem.title}`,

            match: match._id
        })
    ]);
};


// Find and save matches
const findMatches = async (itemId) => {

    const sourceItem = await Item.findById(
        itemId
    ).select(
        "+imageEmbedding +textEmbedding"
    );

    if (
        !sourceItem ||
        sourceItem.status !== "available"
    ) {
        return [];
    }

    const candidates = await getCandidates(
        sourceItem
    );

    const rankedMatches = [];

    for (const candidate of candidates) {

        const lostItem =
            sourceItem.type === "lost"
                ? sourceItem
                : candidate;

        const foundItem =
            sourceItem.type === "found"
                ? sourceItem
                : candidate;

        const result = calculateHybridScore(
            lostItem,
            foundItem
        );

        if (!result) {
            continue;
        }

        if (
            result.finalScore >= MIN_MATCH_SCORE
        ) {

            rankedMatches.push({
                lostItem,
                foundItem,
                scores: result.scores,
                finalScore: result.finalScore
            });
        }
    }

    rankedMatches.sort(
        (a, b) => b.finalScore - a.finalScore
    );

    const topMatches = rankedMatches.slice(
        0,
        MAX_MATCHES
    );

    const savedMatches = [];

    for (const match of topMatches) {

        const savedMatch =
            await Match.findOneAndUpdate(
                {
                    lostItem: match.lostItem._id,
                    foundItem: match.foundItem._id
                },

                {
                    $set: {
                        scores: match.scores,
                        finalScore: match.finalScore
                    },

                    $setOnInsert: {
                        status: "suggested"
                    }
                },

                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );

        savedMatches.push(savedMatch);

        if (savedMatch.status === "suggested") {

            try {

                await notifyMatchedUsers(
                    savedMatch,
                    match.lostItem,
                    match.foundItem
                );

            } catch (error) {

                console.error(
                    "Match notification failed:",
                    error.message
                );
            }
        }
    }

    return savedMatches;
};


module.exports = {
    findMatches,
    calculateHybridScore
};

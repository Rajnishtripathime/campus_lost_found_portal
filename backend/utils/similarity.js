
const cosineSimilarity = (vectorA, vectorB) => {

    if (
        !Array.isArray(vectorA) ||
        !Array.isArray(vectorB) ||
        vectorA.length !== vectorB.length ||
        vectorA.length === 0
    ) {
        return null;
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {

        dotProduct += vectorA[i] * vectorB[i];

        magnitudeA += vectorA[i] ** 2;

        magnitudeB += vectorB[i] ** 2;
    }

    if (magnitudeA === 0 || magnitudeB === 0) {
        return null;
    }

    const similarity = dotProduct / (
        Math.sqrt(magnitudeA) *
        Math.sqrt(magnitudeB)
    );

    return Math.max(-1, Math.min(1, similarity));
};

module.exports = cosineSimilarity;

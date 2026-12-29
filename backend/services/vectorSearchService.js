
const Item = require("../models/Item");

const searchSimilarItems = async (
    queryVector,
    targetField,
    targetType,
    model
) => {

    if (
        !Array.isArray(queryVector) ||
        queryVector.length !== 512
    ) {
        return [];
    }

    const indexes = {
        imageEmbedding: "image_vector_index",
        textEmbedding: "text_vector_index"
    };

    const indexName = indexes[targetField];

    if (!indexName) {
        throw new Error("Invalid vector search field");
    }

    const results = await Item.aggregate([
        {
            $vectorSearch: {

                index: indexName,

                path: targetField,

                queryVector: queryVector,

                numCandidates: 400,

                limit: 20,

                filter: {
                    type: targetType,
                    status: "available",
                    embeddingModel: model
                }
            }
        },

        {
            $project: {
                _id: 1,

                vectorScore: {
                    $meta: "vectorSearchScore"
                }
            }
        }
    ]);

    return results;
};

module.exports = {
    searchSimilarItems
};


const express = require("express");

const {
    getItemMatches,
    getMyMatches,
    refreshMatches
} = require("../controllers/matchController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
    "/my-matches",
    protect,
    getMyMatches
);

router.get(
    "/:itemId",
    protect,
    getItemMatches
);

router.post(
    "/:itemId/refresh",
    protect,
    refreshMatches
);

module.exports = router;

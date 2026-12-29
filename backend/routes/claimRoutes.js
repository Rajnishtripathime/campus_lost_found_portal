
const express = require("express");

const {
    createClaim,
    getMyClaims,
    getReceivedClaims,
    reviewClaim,
    confirmRecovery
} = require("../controllers/claimController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();


// Submit claim
router.post(
    "/",
    protect,
    createClaim
);


// Get submitted claims
router.get(
    "/my-claims",
    protect,
    getMyClaims
);


// Get received claims
router.get(
    "/received",
    protect,
    getReceivedClaims
);


// Approve or reject claim
router.patch(
    "/:id/review",
    protect,
    reviewClaim
);


// Confirm item recovery
router.patch(
    "/:id/recover",
    protect,
    confirmRecovery
);

module.exports = router;

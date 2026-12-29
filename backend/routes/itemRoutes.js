
const express = require("express");

const {
    createItem,
    getItems,
    getItemById,
    getMyItems,
    deleteItem
} = require("../controllers/itemController");

const {
    protect
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();


// Create item
router.post(
    "/",
    protect,
    upload.single("image"),
    createItem
);


// Get all items
router.get(
    "/",
    protect,
    getItems
);


// Get my items
router.get(
    "/my-items",
    protect,
    getMyItems
);


// Get single item
router.get(
    "/:id",
    protect,
    getItemById
);


// Delete item
router.delete(
    "/:id",
    protect,
    deleteItem
);

module.exports = router;

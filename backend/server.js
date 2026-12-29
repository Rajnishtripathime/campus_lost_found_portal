
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");
const matchRoutes = require("./routes/matchRoutes");
const claimRoutes = require("./routes/claimRoutes");

const notificationRoutes = require(
    "./routes/notificationRoutes"
);

const Claim = require("./models/Claim");
const Match = require("./models/Match");
const Notification = require("./models/Notification");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const app = express();


// Middleware
app.use(cors({
    origin:
        process.env.FRONTEND_URL ||
        "http://localhost:5173"
}));

app.use(express.json({
    limit: "100kb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "100kb"
}));


// Health check
app.get("/", (req, res) => {

    res.json({
        message:
            "Multimodal Lost and Found API is running"
    });
});


// Routes
app.use("/api/auth", authRoutes);

app.use("/api/items", itemRoutes);

app.use("/api/matches", matchRoutes);

app.use("/api/claims", claimRoutes);

app.use(
    "/api/notifications",
    notificationRoutes
);


// Error middleware
app.use(notFound);
app.use(errorHandler);


// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {

    try {

        if (
            !process.env.MONGO_URI ||
            !process.env.JWT_SECRET
        ) {
            throw new Error(
                "Required environment variables are missing"
            );
        }

        await connectDB();

        // Initialize collections and indexes
        await Promise.all([
            Claim.init(),
            Match.init(),
            Notification.init()
        ]);

        app.listen(PORT, () => {

            console.log(
                `Server running on port ${PORT}`
            );
        });

    } catch (error) {

        console.error(error.message);

        process.exit(1);
    }
};

startServer();

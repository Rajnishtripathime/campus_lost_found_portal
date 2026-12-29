
const notFound = (req, res, next) => {

    const error = new Error(
        `Route not found: ${req.originalUrl}`
    );

    res.status(404);

    next(error);
};


const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    let statusCode =
        err.status ||
        (res.statusCode === 200 ? 500 : res.statusCode);

    let message = err.message;

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    if (err.name === "ValidationError") {
        statusCode = 400;
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = "Duplicate record already exists";
    }

    if (statusCode >= 500) {
        console.error(err);
        message = "Internal server error";
    }

    if (err.name === "MulterError") {
    statusCode = 400;

    message = err.code === "LIMIT_FILE_SIZE"
        ? "Image size must not exceed 5 MB"
        : err.message;
}

    res.status(statusCode).json({
        success: false,
        message,
        stack: process.env.NODE_ENV === "development"
            ? err.stack
            : undefined
    });
};

module.exports = {
    notFound,
    errorHandler
};

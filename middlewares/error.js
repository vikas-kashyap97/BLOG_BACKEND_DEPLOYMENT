class ErrorHandler extends Error {
    constructor(message, statusCode) {
      super(message);
      this.statusCode = statusCode;
    }
  }


  export const errorMiddleware = (err, req, res, next) => {
    err.message = err.message || "Internal Server Error";
    err.statusCode = err.statusCode || 500;

    if (err.name === "CastError") {
      const message = `Invalid: Resource not found: ${err.path}`;
      err = new ErrorHandler(message, 404);
    }
    if (err.name === "ValidationError" && err.errors) {
      const message = Object.values(err.errors)
        .map((e) => e.message)
        .join(" ");
      err = new ErrorHandler(message, 400);
    }
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {}).join(", ") || "value";
      err = new ErrorHandler(`Duplicate ${field} entered!`, 400);
    }
    if (err.name === "JsonWebTokenError") {
      err = new ErrorHandler("Invalid session, please login again!", 401);
    }
    if (err.name === "TokenExpiredError") {
      err = new ErrorHandler("Session expired, please login again!", 401);
    }
    if (
      err.name === "MongooseServerSelectionError" ||
      /buffering timed out/.test(err.message)
    ) {
      err = new ErrorHandler(
        "Database is not reachable. Please try again in a moment.",
        503
      );
    }
    if (err.statusCode >= 500) {
      console.error(
        `${req.method} ${req.originalUrl} -> ${err.statusCode}:`,
        err instanceof ErrorHandler ? err.message : err
      );
    }

    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  };
  export default ErrorHandler;

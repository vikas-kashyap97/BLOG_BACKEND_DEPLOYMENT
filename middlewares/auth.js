import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import { User } from "../models/userSchema.js";
import ErrorHandler from "../middlewares/error.js";
import jwt from "jsonwebtoken";

//AUTHENTICATION
export const isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) {
    return next(new ErrorHandler("User is not authenticated!", 401));
  }
  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

  const user = await User.findById(decoded.id);
  if (!user) {
    return next(
      new ErrorHandler("User no longer exists, please login again!", 401)
    );
  }
  req.user = user;

  next();
});

//AUTHORIZATION
export const isAuthorized = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `User with this role(${req.user && req.user.role}) not allowed to access this resource`,
          403
        )
      );
    }
    next();
  };
};

//OPTIONAL AUTHENTICATION
// Sets req.user when a valid login cookie is present, but lets visitors without
// one (or with an expired one) through. Used for public pages that show extra
// content to the owner, such as a blog author's own drafts.
export const optionalAuth = async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await User.findById(decoded.id);
    if (user) req.user = user;
  } catch (error) {
    // Invalid or expired token: treat the visitor as logged out.
  }
  next();
};

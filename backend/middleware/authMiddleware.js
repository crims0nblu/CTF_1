// middleware/authMiddleware.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Main authentication middleware
 * - Verifies JWT token
 * - Attaches user to req.user
 * - Handles token expiration and errors
 */
export const protect = async (req, res, next) => {
  let token;

  // 1. Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }
  // 2. Fallback to cookies if not in header
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // 3. No token found
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, no token provided"
    });
  }

  try {
    // 4. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Find user and attach to request
    const user = await User.findById(decoded.id).select("-password -refreshToken -verificationCode");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists"
      });
    }

    // 6. Optional: Check if user is verified
    // if (!user.isVerified) {
    //   return res.status(403).json({ message: "Please verify your email first" });
    // }

    // 7. Attach user to request
    req.user = user;
    next();

  } catch (error) {
    console.error("JWT Error:", error.name, "-", error.message);

    // 8. Handle specific JWT errors
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired, please log in again",
        errorCode: "TOKEN_EXPIRED"
      });
    }
    else if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
        errorCode: "INVALID_TOKEN"
      });
    }
    else {
      return res.status(401).json({
        success: false,
        message: "Not authorized, token failed",
        errorCode: "AUTH_FAILED"
      });
    }
  }
};

/**
 * Alternative auth middleware for optional authentication
 * - Attaches user if token is valid, but doesn't reject if missing
 */
export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password -refreshToken -verificationCode");
      if (user) req.user = user;
    }

    next();
  } catch (error) {
    // Silently fail for optional auth
    next();
  }
};

// Alias for backwards compatibility
export const requireAuth = protect;
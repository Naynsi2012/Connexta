import jwt from "jsonwebtoken";
import { getJwtSecret } from "../utils/auth.js";

const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "User not authenticated",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    if (!decoded?.userId) {
      return res.status(401).json({
        message: "Invalid token",
      });
    }

    req.id = String(decoded.userId);
    return next();
  } catch (error) {
    console.log(`Auth error: ${error.message}`);

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

export default isAuthenticated;

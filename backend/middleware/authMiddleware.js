import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    console.error('❌ Auth error: No token provided');
    return res.status(401).json({ message: "No token" });
  }

  try {
    console.log('🔍 Verifying token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Token verified, user ID:', decoded.id);
    
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      console.error('❌ Auth error: User not found with ID:', decoded.id);
      return res.status(401).json({ message: "User not found, authorization denied" });
    }

    console.log('✅ User authenticated:', req.user.email);
    next();
  } catch (error) {
    console.error('❌ Auth error:', error.message);
    res.status(401).json({ message: "Token expired or invalid" });
  }
};

import jwt from "jsonwebtoken";

const isAuth = (req, res, next) => {
  try {
    console.log("Cookie header present:", Boolean(req.headers.cookie));
    console.log("Parsed cookie names:", Object.keys(req.cookies || {}));

    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Authentication token missing. Please login again.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;

    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};

export default isAuth;
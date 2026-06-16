const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Mechanic = require("../models/Mechanic");

/**
 * Verify JWT and attach the user/mechanic to req.user
 */
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: "No token provided. Unauthorized." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { id, role } = decoded;

    if (role === "mechanic") {
      const mechanic = await Mechanic.findById(id);
      if (!mechanic) return res.status(401).json({ success: false, message: "Mechanic not found." });
      req.user = mechanic;
      req.user.role = "mechanic";
    } else {
      const user = await User.findById(id);
      if (!user) return res.status(401).json({ success: false, message: "User not found." });
      req.user = user;
    }

    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token. Unauthorized." });
  }
};

/**
 * Restrict to specific roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not permitted to access this resource.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };

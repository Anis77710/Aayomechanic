const crypto = require("crypto");
const User = require("../models/User");
const Mechanic = require("../models/Mechanic");
const generateToken = require("../utils/generateToken");
const sendEmail = require("../utils/sendEmail");

// ─── Customer Registration ────────────────────────────────────────────────────
exports.registerCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already in use" });
    }

    const user = await User.create({ name, email, phone, password, role: "customer" });
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Customer / Admin Login ───────────────────────────────────────────────────
exports.loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(user._id, user.role);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Mechanic Registration ────────────────────────────────────────────────────
exports.registerMechanic = async (req, res, next) => {
  try {
    const { name, email, phone, password, experience, workshopName } = req.body;

    // Field validation
    const errors = [];
    if (!name || !name.trim()) errors.push("Name is required");
    if (!phone || !/^\d{7,15}$/.test(phone)) errors.push("Phone must be 7–15 digits");
    if (!password || password.length < 8) errors.push("Password must be at least 8 characters");
    if (experience === undefined || experience === null || parseInt(experience) < 0)
      errors.push("Experience must be a non-negative integer");
    if (!workshopName || !workshopName.trim()) errors.push("Workshop name is required");
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join("; ") });
    }

    const existing = await Mechanic.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already in use" });
    }

    const mechanic = await Mechanic.create({
      name,
      email,
      phone,
      password,
      experience: parseInt(experience),
      workshopName,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful. Your account is pending admin verification.",
      mechanic: {
        id: mechanic._id,
        name: mechanic.name,
        email: mechanic.email,
        verified: mechanic.verified,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Mechanic Login ───────────────────────────────────────────────────────────
exports.loginMechanic = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const mechanic = await Mechanic.findOne({ email: email.toLowerCase() }).select("+password");
    if (!mechanic || !(await mechanic.matchPassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    if (!mechanic.verified) {
      return res.status(403).json({
        success: false,
        message: "Account pending verification. Please wait for admin approval.",
      });
    }

    let token;
    try {
      token = generateToken(mechanic._id, "mechanic");
    } catch (jwtErr) {
      return res.status(500).json({ success: false, message: "Could not issue token. Please try again." });
    }

    res.json({
      success: true,
      token,
      mechanic: {
        id: mechanic._id,
        name: mechanic.name,
        email: mechanic.email,
        role: "mechanic",
        workshopName: mechanic.workshopName,
        verified: mechanic.verified,
        status: mechanic.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Forgot Password ──────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    // Always return same response to prevent enumeration
    const successResponse = {
      success: true,
      message: "If that email is registered, a reset link has been sent.",
    };

    if (!email) return res.json(successResponse);

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.json(successResponse);

    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    const html = `
      <h2>Password Reset Request</h2>
      <p>You requested a password reset for your Aayo Mechanic account.</p>
      <p>Click the link below to reset your password. This link expires in 1 hour.</p>
      <a href="${resetUrl}" style="background:#f97316;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:16px;">Reset Password</a>
      <p style="margin-top:16px;color:#666;">If you did not request this, please ignore this email.</p>
    `;

    try {
      await sendEmail({ to: user.email, subject: "Aayo Mechanic — Password Reset", html });
    } catch (emailErr) {
      // Rollback token if email fails
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return res.status(500).json({ success: false, message: "Email could not be sent. Please try again." });
    }

    res.json(successResponse);
  } catch (err) {
    next(err);
  }
};

// ─── Reset Password ───────────────────────────────────────────────────────────
exports.resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select("+resetPasswordToken +resetPasswordExpire");

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ success: true, message: "Password reset successfully. You can now log in." });
  } catch (err) {
    next(err);
  }
};

// ─── Get current logged-in user ───────────────────────────────────────────────
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// ─── Update Profile ───────────────────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await require('../models/User').findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (name) user.name = name;
    if (phone) user.phone = phone;
    await user.save();
    res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
  } catch (err) { next(err); }
};

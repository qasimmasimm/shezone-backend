const Auth = require("../models/auth.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction, 
  sameSite: isProduction ? "none" : "lax", 
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

class AuthController {
  async Register(req, res) {
    try {
      const { fullName, email, phone, password } = req.body;
      if (!fullName || !email || !phone || !password) {
        return res.status(400).json({
          message: "All fields are required",
        });
      }
      if (password.length < 8) {
        return res.status(400).json({
          message: "Password must be at least 8 characters",
        });
      }
      const normalizedEmail = email.trim().toLowerCase();
      const existingAdmin = await Auth.findOne({
        email: normalizedEmail,
      });
      if (existingAdmin) {
        return res.status(409).json({
          message: "Email already registered",
        });
      }
      const hashedPassword = await bcrypt.hash(password, 12);
      const user = await Auth.create({
        fullName,
        email: normalizedEmail,
        phone,
        password: hashedPassword,
        role: "user",
      });
      const token = jwt.sign(
        {
          id: user._id,
          role: user.role,
        },
        process.env.JWT_KEY,
        { expiresIn: "7d" }
      );
      res.cookie("token", token, cookieOptions);
      return res.status(201).json({
        message: "User registered successfully",
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Register error:", error);

      return res.status(500).json({
        message: "Registration failed",
      });
    }
  }

  async Login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({
          message: "Email and password are required",
        });
      }
      const admin = await Auth.findOne({
        email: email.trim().toLowerCase(),
        role: "admin",
      });
      if (!admin) {
        return res.status(401).json({
          message: "Invalid email or password",
        });
      }
      const isMatch = await bcrypt.compare(
        password,
        admin.password
      );
      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid email or password",
        });
      }
      const token = jwt.sign(
        {
          id: admin._id,
          role: admin.role,
        },
        process.env.JWT_KEY,
        { expiresIn: "7d" }
      );
      res.cookie("token", token, cookieOptions);
      return res.status(200).json({
        message: "Login successful",
        admin: {
          id: admin._id,
          fullName: admin.fullName,
          email: admin.email,
          phone: admin.phone,
          role: admin.role,
        },
      });

    } catch (error) {
      console.error("Login error:", error);

      return res.status(500).json({
        message: "Login failed",
      });
    }
  }

  async Logout(req, res) {
    res.clearCookie("token", cookieOptions);

    return res.status(200).json({
      message: "Logout successful",
    });
  }

  async GetMe(req, res) {
    try {
      const admin = await Auth.findById(req.user.id)
        .select("-password");

      if (!admin || admin.role !== "admin") {
        return res.status(404).json({
          message: "Admin not found",
        });
      }

      return res.status(200).json({ admin });
    } catch (error) {
      console.error("GetMe error:", error);

      return res.status(500).json({
        message: "Failed to get admin profile",
      });
    }
  }
}

module.exports = new AuthController();

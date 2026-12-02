// Kimlik doğrulama denetleyicisi: Kullanıcı kayıt (register), giriş (login) ve oturum bilgisi (me) işlemlerini yönetir.
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/user-model.js";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim()
    ) {
      return res
        .status(400)
        .json({ error: { message: "Name, email and password are required" } });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: { message: "Password must be at least 6 characters" } });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ error: { message: "Email is already registered" } });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: { message: "Email is already registered" } });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res
        .status(401)
        .json({ error: { message: INVALID_CREDENTIALS_MESSAGE } });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res
        .status(401)
        .json({ error: { message: INVALID_CREDENTIALS_MESSAGE } });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res
        .status(401)
        .json({ error: { message: INVALID_CREDENTIALS_MESSAGE } });
    }

    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );

    res.status(200).json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me
export async function me(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.user?.id)) {
      return res
        .status(401)
        .json({ error: { message: "Authentication required" } });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res
        .status(401)
        .json({ error: { message: "Authentication required" } });
    }

    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
}

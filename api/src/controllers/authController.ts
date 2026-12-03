// this is the auth controller

import type { NextFunction, Request, Response } from "express";
import bcrypt from "bcryptjs";
import User from "../models/user.js";
import jwt from "jsonwebtoken";
import type {
  LoginUserInput,
  RegisterUserInput,
} from "../schemas/auth.schema.js";
import { JWT_SECRET } from "../config/env.js";
import { toPublicUser } from "../utils/toPublicUser.js";

export const registerUser = async (
  req: Request<unknown, unknown, RegisterUserInput>,
  res: Response,
  next: NextFunction,
) => {
  // Registration logic goes here

  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    // create token

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "15m" },
    );

    // send the token to the client within a cookie
    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    res.status(201).json({
      message: "User registered successfully",
      user: toPublicUser(user),
    });
  } catch (err) {
    next(err);
  }
};

export const loginUser = async (
  req: Request<unknown, unknown, LoginUserInput>,
  res: Response,
  next: NextFunction,
) => {
  // compare credentials
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Compare passwords

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "15m" },
    );

    // send the token to the client within a cookie
    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    res.status(200).json({
      message: "Login successful",
      user: toPublicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = (req: Request, res: Response, next: NextFunction) => {
  try {
    //destroy cookie...

    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    // fetch user
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    res.status(200).json({
      message: "User found",
      user: toPublicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

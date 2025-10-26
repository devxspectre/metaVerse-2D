import { Router } from "express";
import { userRouter } from "./user.js";
import { adminRouter } from "./admin.js";
import { spaceRouter } from "./space.js";
import { SigninSchema, SignupSchema } from "../../types/index.js";
import client from "@repo/db/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_PASSWORD } from "../../config.js";

export const router = Router();
router.post("/signup", async (req, res) => {
  const parsedData = SignupSchema.safeParse(req.body);
  if (!parsedData.success) {
    return res.status(400).json({
      message: "Validation failed",
    });
  }
  try {
    const hashedPassword = bcrypt.hashSync(parsedData.data.password);
    const user = await client.user.create({
      data: {
        username: parsedData.data.username,
        password: hashedPassword,
        role: parsedData.data.type,
      },
      select: {
        id: true,
      },
    });
    return res.json({
      userId: user.id,
    });
  } catch {
    res.status(400).json({
      message: "User already exists",
    });
  }
});

router.post("/signin", async (req, res) => {
  const parsedData = SigninSchema.safeParse(req.body);
  if (!parsedData.success) {
    return res.status(403).json({
      message: "Validation failed",
    });
  }
  try {
    const user = await client.user.findFirst({
      where: {
        username: parsedData.data.username,
      },
    });
    if (!user) {
      return res.status(403).json({
        message: "User not found",
      });
    }
    const isValid = bcrypt.compareSync(parsedData.data.password, user.password);
    if (!isValid) {
      return res.status(403).json({
        message: "Invalid password",
      });
    }
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      JWT_PASSWORD,
    );
    return res.json({ token });
  } catch (e) {
    return res.status(500).json({
      msg: "Error signing in",
    });
  }
});

router.get("/elements", (req, res) => {});

router.get("/avatars", (req, res) => {});

router.use("/user", userRouter);
router.use("/admin", adminRouter);
router.use("/space", spaceRouter);

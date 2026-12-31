import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import Thread from "../models/Thread.js";
import User from "../models/User.js";
import requireAuth from "../middleware/auth.js";
import sendEmail from "../utils/sendEmail.js";

const router = express.Router();
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { err: "Too many tries. Wait 15 minutes." } });
const cookie = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" };
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, guest: u.guest, msLeft: u.msLeft });
const safe = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error(e);
  res.status(500).json({ err: "Something went wrong" });
});

function readGuest(req) {
  try {
    const data = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    return data.guest ? data : null;
  } catch {
    return null;
  }
}

async function signIn(req, res, user) {
  // keep the chats made as a guest
  const guest = readGuest(req);
  if (guest) await Thread.updateMany({ userId: guest.id }, { userId: user._id });
  const token = jwt.sign({ id: user._id, v: user.tokenVersion }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, { ...cookie, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ user: publicUser(user) });
}
const read = (req) => ({
  name: String(req.body?.name || "").trim(),
  email: String(req.body?.email || "").trim().toLowerCase(),
  password: String(req.body?.password || ""),
});

router.post("/register", limit, safe(async (req, res) => {
  const { name, email, password } = read(req);
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8)
    return res.status(400).json({ err: "Enter a name, a valid email and 8+ character password" });
  if (await User.findOne({ email })) return res.status(409).json({ err: "Email already registered" });
  await signIn(req, res, await User.create({ name, email, password: await bcrypt.hash(password, 12) }));
}));

router.post("/login", limit, safe(async (req, res) => {
  const { email, password } = read(req);
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ err: "Wrong email or password" });
  await signIn(req, res, user);
}));

router.post("/guest", limit, safe(async (req, res) => {
  let guest = readGuest(req); // reuse it, so the 15 minutes don't restart
  if (!guest) {
    guest = { id: String(new mongoose.Types.ObjectId()), guest: true, until: Date.now() + 15 * 60 * 1000 };
    const token = jwt.sign(guest, process.env.JWT_SECRET, { expiresIn: "24h" });
    res.cookie("token", token, { ...cookie, maxAge: 24 * 60 * 60 * 1000 });
  }
  const msLeft = Math.max(0, guest.until - Date.now());
  res.json({ user: { id: guest.id, name: "Guest", email: "Not signed in", guest: true, msLeft } });
}));

router.post("/logout", (req, res) => {
  if (!readGuest(req)) res.clearCookie("token", cookie);
  res.json({ msg: "Signed out" });
});
router.get("/me", requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

router.post("/forgot", limit, safe(async (req, res) => {
  const user = await User.findOne({ email: read(req).email });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetToken = sha(token);
    user.resetExpires = Date.now() + 15 * 60 * 1000;
    await user.save();
    await sendEmail(user.email, "Reset your AskNest password",
      `Open within 15 minutes: ${process.env.CLIENT_URL}/?token=${token}`);
  }
  // same reply either way, so nobody can check which emails exist
  res.json({ msg: "If that email is registered, a reset link has been sent." });
}));

router.post("/reset", limit, safe(async (req, res) => {
  const { password } = read(req);
  if (password.length < 8) return res.status(400).json({ err: "Use 8+ characters" });
  const user = await User.findOne({ resetToken: sha(String(req.body.token)), resetExpires: { $gt: Date.now() } });
  if (!user) return res.status(400).json({ err: "Link is invalid or expired" });
  user.password = await bcrypt.hash(password, 12);
  user.tokenVersion += 1;
  user.resetToken = user.resetExpires = undefined;
  await user.save();
  res.json({ msg: "Password changed. You can sign in now." });
}));

export default router;

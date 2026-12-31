import jwt from "jsonwebtoken";
import User from "../models/User.js";

export default async function requireAuth(req, res, next) {
  try {
    const { id, v, guest, until } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    if (guest) {
      const msLeft = Math.max(0, until - Date.now());
      // after time is up, a guest can only ask "who am I"
      if (!msLeft && req.originalUrl !== "/api/auth/me") throw new Error("guest time over");
      req.user = { _id: id, name: "Guest", email: "Not signed in", guest: true, msLeft };
      return next();
    }
    const user = await User.findById(id);
    if (!user || user.tokenVersion !== v) throw new Error("expired");
    req.user = user;
    next();
  } catch {
    res.status(401).json({ err: "Please sign in" });
  }
}

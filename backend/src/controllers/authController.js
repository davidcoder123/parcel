import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function loginAdmin(req, res, next) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required." });
    }

    const expectedUsername = process.env.ADMIN_USERNAME;
    const expectedHash = process.env.ADMIN_PASSWORD_HASH;

    if (!expectedUsername || !expectedHash || !process.env.JWT_SECRET) {
      console.error("Auth env vars missing — cannot authenticate.");
      return res
        .status(500)
        .json({ message: "Server auth is not configured." });
    }

    // Constant-ish time: always run bcrypt.compare, even on bad username
    const usernameMatches = username === expectedUsername;
    const passwordMatches = await bcrypt.compare(password, expectedHash);

    if (!usernameMatches || !passwordMatches) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { role: "admin", username: expectedUsername },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
    );

    return res.json({
      token,
      admin: { username: expectedUsername },
    });
  } catch (err) {
    return next(err);
  }
}

export function getSession(req, res) {
  // Only reached if requireAdmin already validated the token
  return res.json({ admin: req.admin });
}

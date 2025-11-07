import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import dbConnect from "../config/db.js";
import Admin from "../models/Admin.js";

dotenv.config();
await dbConnect();

const seed = async () => {
  try {
    const username = process.env.ADMIN_USER || "admin";
    const password = process.env.ADMIN_PASS || "admin123";
    const passwordHash = await bcrypt.hash(password, 10);

    await Admin.deleteMany({});
    await Admin.create({ username, passwordHash });
    console.log(`✅ Admin created: username=${username} password=${password}`);
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
};

await seed();

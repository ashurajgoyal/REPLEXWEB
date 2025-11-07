import express from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import Admin from "../models/Admin.js";
import Product from "../models/Product.js";
import Blog from "../models/Blog.js";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "./public/uploads"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Helper: require authentication
function requireAuth(req, res, next) {
  if (req.session && req.session.adminUser) return next();
  res.redirect("/admin/login");
}

// Login page
router.get("/login", (req, res) => {
  res.render("admin/login", { error: null });
});

// Handle login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });

  if (!admin) return res.render("admin/login", { error: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) return res.render("admin/login", { error: "Invalid credentials" });

  req.session.adminUser = admin.username;
  res.redirect("/admin/dashboard");
});

// Logout
router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/admin/login"));
});

// Dashboard
router.get("/dashboard", requireAuth, async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 }).limit(50);
  const blogs = await Blog.find().sort({ createdAt: -1 }).limit(50);
  res.render("admin/dashboard", { products, blogs });
});

// Add Product form
router.get("/product/add", requireAuth, (req, res) => {
  res.render("admin/product-form", { product: null });
});

// Handle Add Product
router.post("/product/add", requireAuth, upload.single("image"), async (req, res) => {
  const { name, description, price } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : "";
  await Product.create({ name, description, price: Number(price || 0), image });
  res.redirect("/admin/dashboard");
});

// Delete Product
router.post("/product/:id/delete", requireAuth, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.redirect("/admin/dashboard");
});

// Add Blog form
router.get("/blog/add", requireAuth, (req, res) => {
  res.render("admin/blog-form", { blog: null });
});

// Handle Add Blog
router.post("/blog/add", requireAuth, upload.single("image"), async (req, res) => {
  const { title, content } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : "";
  await Blog.create({ title, content, image });
  res.redirect("/admin/dashboard");
});

// Delete Blog
router.post("/blog/:id/delete", requireAuth, async (req, res) => {
  await Blog.findByIdAndDelete(req.params.id);
  res.redirect("/admin/dashboard");
});

export default router;

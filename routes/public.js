import express from "express";
import Product from "../models/Product.js";
import Blog from "../models/Blog.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 }).limit(6);
  const blogs = await Blog.find().sort({ createdAt: -1 }).limit(4);
  res.render("index", { products, blogs });
});

router.get("/about", (req, res) => res.render("about"));

router.get("/products", async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.render("products", { products });
});

router.get("/product/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).send("Product not found");
  res.render("product", { product });
});

router.get("/blogs", async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 });
  res.render("blogs", { blogs });
});

router.get("/blog/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).send("Blog not found");
  res.render("blog", { blog });
});

export default router;

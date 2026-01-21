import express from "express";
import { readDB, writeDB } from "../utils/db.js";

const router = express.Router();

router.post("/", (req, res) => {
  const { products } = readDB();
  const newProduct = {
    id: products.length + 1,
    ...req.body
  };
  products.push(newProduct);
  writeDB({ products, orders: readDB().orders });
  res.status(201).json(newProduct);
});

export default router;

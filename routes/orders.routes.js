import express from "express";
import { readDB, writeDB } from "../utils/db.js";

const router = express.Router();

/* 1️⃣ Create Order */
router.post("/", (req, res) => {
  const { productId, quantity } = req.body;
  const data = readDB();

  const product = data.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  if (product.stock === 0 || quantity > product.stock) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  const order = {
    id: data.orders.length + 1,
    productId,
    quantity,
    totalAmount: product.price * quantity,
    status: "placed",
    createdAt: new Date().toISOString().split("T")[0]
  };

  product.stock -= quantity;
  data.orders.push(order);

  writeDB(data);
  res.status(201).json(order);
});

/* 2️⃣ Get All Orders */
router.get("/", (req, res) => {
  res.status(200).json(readDB().orders);
});

/* 3️⃣ Cancel Order */
router.delete("/:orderId", (req, res) => {
  const data = readDB();
  const order = data.orders.find(o => o.id == req.params.orderId);

  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status === "cancelled") {
    return res.status(400).json({ message: "Already cancelled" });
  }

  const today = new Date().toISOString().split("T")[0];
  if (order.createdAt !== today) {
    return res.status(400).json({ message: "Cancellation not allowed" });
  }

  order.status = "cancelled";
  const product = data.products.find(p => p.id === order.productId);
  product.stock += order.quantity;

  writeDB(data);
  res.status(200).json({ message: "Order cancelled" });
});

/* 4️⃣ Change Order Status */
router.patch("/change-status/:orderId", (req, res) => {
  const { status } = req.body;
  const data = readDB();

  const order = data.orders.find(o => o.id == req.params.orderId);
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.status === "cancelled" || order.status === "delivered") {
    return res.status(400).json({ message: "Status change not allowed" });
  }

  const flow = ["placed", "shipped", "delivered"];
  const currentIndex = flow.indexOf(order.status);

  if (flow[currentIndex + 1] !== status) {
    return res.status(400).json({ message: "Invalid status flow" });
  }

  order.status = status;
  writeDB(data);
  res.status(200).json(order);
});

export default router;

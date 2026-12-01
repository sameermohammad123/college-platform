import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import ChatConversation from "../models/ChatConversation.js";
import publicRoutes from "../routes/public.js";
import adminRoutes from "../routes/admin.js";

test("visitor message reaches admissions staff and staff reply returns to visitor", {
  skip: !process.env.MONGODB_URI && "MONGODB_URI is not configured; MongoDB integration test is run in CI"
}, async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "jits-integration-test-secret-at-least-32-chars";
  await mongoose.connect(process.env.MONGODB_URI);
  const app = express();
  app.use(express.json());
  app.use("/api/public", publicRoutes);
  app.use("/api/admin", adminRoutes);
  const server = await new Promise(resolve => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const sessionId = `jits_test_${Date.now()}_abcdef123456`;
  let admin;

  try {
    await ChatConversation.deleteMany({ sessionId });
    admin = await Admin.create({
      name: "JITS Test Admissions",
      email: `jits-chat-test-${Date.now()}@example.test`,
      passwordHash: await bcrypt.hash("test-password-123", 4),
      role: "admissions_staff",
      active: true
    });
    const token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, process.env.JWT_SECRET, { expiresIn: "5m" });
    const visitor = { name: "Test Visitor", email: "visitor@example.com", phone: "+91 98765 43210" };

    const sent = await fetch(`${base}/public/assistant-conversations/${sessionId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "I need admission information.", visitor })
    });
    assert.equal(sent.status, 201);
    const saved = await ChatConversation.findOne({ sessionId }).lean();
    assert.equal(saved.visitor.email, visitor.email);
    assert.equal(saved.messages.length, 1);
    assert.equal(saved.messages[0].role, "user");

    const inbox = await fetch(`${base}/admin/assistant-conversations?channel=admissions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(inbox.status, 200);
    const inboxData = await inbox.json();
    const conversation = inboxData.items.find(item => item.sessionId === sessionId);
    assert.ok(conversation, "visitor conversation should appear in admissions staff inbox");

    const reply = await fetch(`${base}/admin/assistant-conversations/${conversation._id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ message: "Hello, our admissions team can help you." })
    });
    assert.equal(reply.status, 201);

    const visitorView = await fetch(`${base}/public/assistant-conversations/${sessionId}`);
    assert.equal(visitorView.status, 200);
    assert.equal(visitorView.headers.get("cache-control"), "no-store");
    const visitorData = await visitorView.json();
    assert.equal(visitorData.messages.length, 2);
    assert.equal(visitorData.messages[1].role, "staff");
    assert.equal(visitorData.messages[1].content, "Hello, our admissions team can help you.");
  } finally {
    await ChatConversation.deleteMany({ sessionId });
    if (admin) await Admin.deleteOne({ _id: admin._id });
    await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
  }
});

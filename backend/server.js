import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import bcrypt from "bcrypt";
import multer from "multer";
import { fileURLToPath } from "url";
import { dirname } from "path";

// Import routes and handlers
import authRoutes from "./routes/authRoutes.js";
import adminManagementRoutes from "./routes/adminRoutes.js";
import { handleSignupRequest } from "./signupHandler.js";
//import { Admin } from "./models/Admin.js";

import {
  Admin,
  listPendingRequests,
  listActiveAdmins,
  listRejectedRequests,
  approveRequest,
  rejectRequest,
  revokeAccess,
  reinstateRequest,
} from "./adminHandler.js";
import { collectLocalData } from "./dataHandler.js";

dotenv.config();

// Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Express setup
const app = express();
const PORT = process.env.PORT || 5002;

// ========================
// MIDDLEWARE
// ========================
app.use(express.json());
app.use(cors({ 
  origin: "http://localhost:3000", 
  credentials: true 
}));

// ========================
// MONGODB CONNECTION (Main DB)
// ========================
mongoose
  .connect("mongodb://localhost:27017/appleverse", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("✅ Connected to MongoDB (appleverse)");
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1); // Exit if database connection fails
  });

// ========================
// MULTER SETUP (Image uploads)
// ========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "images")),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    cb(null, `${base}-${Date.now()}${ext}`);
  },
});
const upload = multer({ storage });

// ========================
// ROUTES
// ========================

// Root
app.get("/", (req, res) => {
  res.json({ 
    message: "🍎 Appleverse API is running!",
    endpoints: {
      user_auth: "/api/auth/*",
      admin_auth: "/api/admin/*"
    }
  });
});

// ========================
// USER AUTHENTICATION ROUTES (Regular Users)
// ========================
app.use("/api/auth", authRoutes);

// ========================
// ADMIN ROUTES (Admin System)
// ========================

// Admin signup request (separate from user signup)
app.post("/api/admin/signup-request", handleSignupRequest);

// Admin login
app.post("/api/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('🔐 Admin login attempt:', email);
    
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      console.log('❌ Admin not found:', email);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (!admin.isActive) {
      console.log('❌ Admin account is inactive:', email);
      return res.status(401).json({ error: "Admin account is inactive" });
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      console.log('❌ Password mismatch');
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    // Generate a proper token
    const token = `admin-${admin._id}-${Date.now()}`;
    
    console.log('✅ Admin login successful, token generated:', token);

    res.json({ 
      token: token, 
      message: "Admin login successful",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role || 'Admin'
      }
    });
  } catch (err) {
    console.error("❌ Admin login error:", err);
    res.status(500).json({ error: "Server Error", details: err.message });
  }
});


// Admin actions (example routes)
app.get("/admins/pending", listPendingRequests);
app.get("/admins/active", listActiveAdmins);
app.get("/admins/rejected", listRejectedRequests);

app.post("/admins/approve", approveRequest);
app.post("/admins/reject", rejectRequest);
app.post("/admins/revoke", revokeAccess);
app.post("/admins/reinstate", reinstateRequest);

// ========================
// ADMIN MANAGEMENT ROUTES (Dashboard API)
// ========================
app.use("/api/admin", adminManagementRoutes);

// ========================
// STATIC FILES
// ========================
app.use("/images", express.static(path.join(__dirname, "images")));
//app.use("/data/Blog_images", express.static(path.join(__dirname, "data", "Blog_images")));


// Varieties endpoint - fetches from local data files
app.get("/api/varieties", async (req, res) => {
  try {
    console.log("📥 /api/varieties requested");
    const searchTerm = (req.query.search || "").trim();
    let data = collectLocalData();
    
    // Filter by search term if provided
    if (searchTerm) {
      const rx = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      data = data.filter(row => 
        (row.ACNO && rx.test(row.ACNO)) ||
        (row.ACCESSION && rx.test(row.ACCESSION)) ||
        (row.CULTIVAR_NAME && rx.test(row.CULTIVAR_NAME)) ||
        (row.E_ORIGIN_CITY && rx.test(row.E_ORIGIN_CITY)) ||
        (row.E_PEDIGREE && rx.test(row.E_PEDIGREE))
      );
      console.log(`🔍 Filtered to ${data.length} records by search: "${searchTerm}"`);
    }
    
    console.log(`✅ Returning ${data.length} records`);
    res.json(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error("❌ Error fetching varieties:", error.message);
    res.json([]);
  }
});

// Suggestions endpoint for autocomplete
app.get("/api/suggest", async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json([]);

    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const allData = collectLocalData();
    
    const seen = new Set();
    const suggestions = [];

    // Helper to add unique suggestions
    const pick = (label, value, kind) => {
      if (!value) return;
      const key = `${kind}:${value}`.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      suggestions.push({ label, value, kind });
    };

    // Filter and collect suggestions
    for (const row of allData) {
      const matches = (row.ACNO && rx.test(row.ACNO)) ||
                     (row.ACCESSION && rx.test(row.ACCESSION)) ||
                     (row.CULTIVAR_NAME && rx.test(row.CULTIVAR_NAME)) ||
                     (row.E_ORIGIN_CITY && rx.test(row.E_ORIGIN_CITY)) ||
                     (row.E_PEDIGREE && rx.test(row.E_PEDIGREE));
      
      if (matches) {
        pick(row.CULTIVAR_NAME, row.CULTIVAR_NAME, "cultivar");
        pick(row.ACCESSION, row.ACCESSION, "accession");
        pick(String(row.ACNO), String(row.ACNO), "acno");
        pick(row.E_ORIGIN_CITY, row.E_ORIGIN_CITY, "city");
        pick(row.E_PEDIGREE, row.E_PEDIGREE, "pedigree");
        if (suggestions.length >= 24) break;
      }
    }

    res.json(suggestions.slice(0, 8));
  } catch (err) {
    console.error("suggest error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Serve images from both possible locations
const imgDir1 = path.join(__dirname, 'data', 'images'); // backend/data/images
const imgDir2 = path.join(__dirname, 'images');         // backend/images

app.use('/images', (req, res, next) => {
  express.static(imgDir1, { fallthrough: true })(req, res, (err) => {
    if (err) return next(err);
    express.static(imgDir2, { fallthrough: true })(req, res, next);
  });
});

// Also serve data folder for any files there
app.use("/data", express.static(path.join(__dirname, "data")));

// Start server - Use 5001 to avoid macOS AirTunes on 5000
/*const PORT = Number(process.env.PORT) || 5001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});*/


// ========================
// 404 HANDLER
// ========================
app.use((req, res) => {
  console.log('❌ 404 - Route not found:', req.method, req.url);
  res.status(404).json({ 
    success: false,
    error: "Route not found",
    path: req.url
  });
});

// ========================
// ERROR HANDLING
// ========================
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err);
  res.status(500).json({ 
    success: false,
    error: "Internal server error",
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ========================
// START SERVER
// ========================
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📱 User Auth API: http://localhost:${PORT}/api/auth`);
  console.log(`👨‍💼 Admin Login: http://localhost:${PORT}/api/admin/login`);
  console.log(`📊 Admin Dashboard API: http://localhost:${PORT}/api/admin/pending-requests`);
  console.log(`📊 Admin Dashboard API: http://localhost:${PORT}/api/admin/admins\n`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  // Close server & exit process
  process.exit(1);
});


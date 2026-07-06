// server.js
// ============================================================================
// Lead Finder Agent Server
// ============================================================================
//
// Production Ready Express Server
//
// Features
// --------
// ✔ REST API
// ✔ Static Frontend
// ✔ Request Logging
// ✔ JSON Validation
// ✔ Central Error Handling
// ✔ Health Check
// ✔ Graceful Shutdown
// ✔ CORS Support
// ✔ Security Headers
// ✔ API Versioning Ready
// ============================================================================

require("dotenv").config();

const express = require("express");
const path = require("path");

const { runAgent } = require("./agent/pipeline");

const {
  saveLeads,
  getAllLeads,
  getSummary,
  clearAllLeads,
} = require("./db");

const app = express();

const PORT = process.env.PORT || 3000;

/**
 * ============================================================================
 * Middleware
 * ============================================================================
 */

// Parse JSON
app.use(express.json({ limit: "5mb" }));

// Parse URL Encoded
app.use(express.urlencoded({ extended: true }));

// Simple CORS
app.use((req, res, next) => {

  res.setHeader("Access-Control-Allow-Origin", "*");

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET,POST,PUT,DELETE,OPTIONS"
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }

  next();

});

// Basic Security Headers
app.use((req, res, next) => {

  res.setHeader("X-Content-Type-Options", "nosniff");

  res.setHeader("X-Frame-Options", "DENY");

  res.setHeader(
    "Referrer-Policy",
    "no-referrer"
  );

  next();

});

// Request Logger
app.use((req, res, next) => {

  console.log(
    `[${new Date().toISOString()}] ${req.method} ${req.url}`
  );

  next();

});

// Static Frontend
app.use(
  express.static(
    path.join(__dirname, "public")
  )
);
/**
 * ============================================================================
 * Routes
 * ============================================================================
 */

// Home
app.get("/", (req, res) => {

  res.sendFile(
    path.join(__dirname, "public", "index.html")
  );

});

/**
 * Run Lead Agent
 */

app.post("/api/run", async (req, res, next) => {

  try {

    const { query, maxResults } = req.body || {};

    if (
      !query ||
      typeof query !== "string" ||
      !query.trim()
    ) {
      return res.status(400).json({
        ok: false,
        error: "Search query is required."
      });
    }

    const leads = await runAgent(
      query.trim(),
      Number(maxResults) || 15
    );

    saveLeads(leads);

    return res.json({
      ok: true,
      count: leads.length,
      leads
    });

  }

  catch (error) {

    next(error);

  }

});

/**
 * Get Leads
 */

app.get("/api/leads", (req, res) => {

  const leads = getAllLeads({

    status: req.query.status

  });

  res.json({

    ok: true,

    count: leads.length,

    leads

  });

});

/**
 * Summary
 */

app.get("/api/summary", (req, res) => {

  res.json({

    ok: true,

    summary: getSummary()

  });

});

/**
 * Delete Leads
 */

app.delete("/api/leads", (req, res) => {

  clearAllLeads();

  res.json({

    ok: true,

    message: "All leads deleted."

  });

});

/**
 * Health
 */

app.get("/api/health", (req, res) => {

  res.json({

    ok: true,

    uptime: process.uptime(),

    node: process.version,

    environment: process.env.NODE_ENV || "development",

    hasApiKey: Boolean(

      process.env.GOOGLE_PLACES_API_KEY &&

      process.env.GOOGLE_PLACES_API_KEY !== "your_api_key_here"

    )

  });

});

/**
 * ============================================================================
 * 404 Handler
 * ============================================================================
 */

app.use((req, res) => {

  res.status(404).json({

    ok: false,

    error: "Route Not Found"

  });

});

/**
 * ============================================================================
 * Global Error Handler
 * ============================================================================
 */

app.use((err, req, res, next) => {

  console.error(err);

  const status = err.status || 500;

  res.status(status).json({

    ok: false,

    error: err.message || "Internal Server Error",

    code: err.code || null

  });

});

/**
 * ============================================================================
 * Server
 * ============================================================================
 */

const server = app.listen(PORT, () => {

  console.log("");

  console.log("===================================");

  console.log(" Lead Finder Agent Started");

  console.log(` http://localhost:${PORT}`);

  console.log("===================================");

  console.log("");

});

/**
 * Graceful Shutdown
 */

process.on("SIGINT", () => {

  console.log("\nStopping server...");

  server.close(() => {

    console.log("Server stopped.");

    process.exit(0);

  });

});
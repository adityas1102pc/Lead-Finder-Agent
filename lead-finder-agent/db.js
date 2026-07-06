// db.js

/**
 * ============================================================================
 * SQLite Database
 * ============================================================================
 *
 * AI Lead Finder Database
 *
 * Features
 * --------
 * ✔ SQLite Persistence
 * ✔ Auto Table Creation
 * ✔ Upsert Support
 * ✔ JSON Fields
 * ✔ Lead History
 * ✔ Analytics
 * ✔ Dashboard Summary
 * ✔ Transactions
 * ✔ Search
 * ✔ Filters
 * ============================================================================
 */

const path = require("path");
const fs = require("fs");
const { DatabaseSync } = require("node:sqlite");

/**
 * ============================================================================
 * Database Folder
 * ============================================================================
 */

const DATA_DIR = path.join(
  __dirname,
  "data"
);

if (!fs.existsSync(DATA_DIR)) {

  fs.mkdirSync(DATA_DIR, {
    recursive: true
  });

}

const DB_PATH = path.join(
  DATA_DIR,
  "leads.db"
);

const db = new DatabaseSync(
  DB_PATH
);

/**
 * ============================================================================
 * Create Tables
 * ============================================================================
 */

db.exec(`

CREATE TABLE IF NOT EXISTS leads (

id INTEGER PRIMARY KEY AUTOINCREMENT,

place_id TEXT UNIQUE,

name TEXT NOT NULL,

category TEXT,

address TEXT,

latitude REAL,

longitude REAL,

phone TEXT,

website TEXT,

google_maps TEXT,

rating REAL,

review_count INTEGER,

price_level TEXT,

business_status TEXT,

opening_hours TEXT,

types TEXT,

status TEXT,

score REAL,

opportunity_score INTEGER,

priority TEXT,

confidence INTEGER,

revenue TEXT,

problems TEXT,

reasons TEXT,

offer TEXT,

signals TEXT,

summary TEXT,

email_draft TEXT,

whatsapp_draft TEXT,

search_query TEXT,

scanned_at TEXT,

created_at TEXT DEFAULT CURRENT_TIMESTAMP

);

`);

/**
 * ============================================================================
 * Indexes
 * ============================================================================
 */

db.exec(`

CREATE INDEX IF NOT EXISTS idx_place
ON leads(place_id);

CREATE INDEX IF NOT EXISTS idx_score
ON leads(score DESC);

CREATE INDEX IF NOT EXISTS idx_priority
ON leads(priority);

CREATE INDEX IF NOT EXISTS idx_status
ON leads(status);

CREATE INDEX IF NOT EXISTS idx_rating
ON leads(rating DESC);

`);
/**
 * ============================================================================
 * UPSERT Statement
 * ============================================================================
 */

const upsertStmt = db.prepare(`

INSERT INTO leads (

place_id,
name,
category,
address,
latitude,
longitude,
phone,
website,
google_maps,
rating,
review_count,
price_level,
business_status,
opening_hours,
types,

status,
score,
opportunity_score,
priority,
confidence,
revenue,

problems,
reasons,
offer,

signals,
summary,

email_draft,
whatsapp_draft,

search_query,
scanned_at

)

VALUES (

?,?,?,?,?,
?,?,?,?,?,
?,?,?,?,?,
?,?,?,?,?,
?,?,?,?,?,
?,?,?,?,?

)

ON CONFLICT(place_id)

DO UPDATE SET

name=excluded.name,

category=excluded.category,

address=excluded.address,

latitude=excluded.latitude,

longitude=excluded.longitude,

phone=excluded.phone,

website=excluded.website,

google_maps=excluded.google_maps,

rating=excluded.rating,

review_count=excluded.review_count,

price_level=excluded.price_level,

business_status=excluded.business_status,

opening_hours=excluded.opening_hours,

types=excluded.types,

status=excluded.status,

score=excluded.score,

opportunity_score=excluded.opportunity_score,

priority=excluded.priority,

confidence=excluded.confidence,

revenue=excluded.revenue,

problems=excluded.problems,

reasons=excluded.reasons,

offer=excluded.offer,

signals=excluded.signals,

summary=excluded.summary,

email_draft=excluded.email_draft,

whatsapp_draft=excluded.whatsapp_draft,

search_query=excluded.search_query,

scanned_at=excluded.scanned_at

`);

/**
 * ============================================================================
 * Save Single Lead
 * ============================================================================
 */

function saveLead(lead) {

  upsertStmt.run(

    lead.place_id ?? null,

    lead.name,

    lead.category ?? null,

    lead.address ?? null,

    lead.latitude ?? null,

    lead.longitude ?? null,

    lead.phone ?? null,

    lead.website ?? null,

    lead.google_maps ?? null,

    lead.rating ?? null,

    lead.review_count ?? 0,

    lead.price_level ?? null,

    lead.business_status ?? null,

    JSON.stringify(
      lead.opening_hours ?? null
    ),

    JSON.stringify(
      lead.types ?? []
    ),

    lead.status ?? null,

    lead.score ?? null,

    lead.opportunity_score ?? null,

    lead.priority ?? null,

    lead.confidence ?? null,

    JSON.stringify(
      lead.revenue ?? {}
    ),

    JSON.stringify(
      lead.problems ?? []
    ),

    JSON.stringify(
      lead.reasons ?? []
    ),

    JSON.stringify(
      lead.offer ?? []
    ),

    JSON.stringify(
      lead.signals ?? {}
    ),

    JSON.stringify(
      lead.summary ?? {}
    ),

    lead.email_draft ?? null,

    lead.whatsapp_draft ?? null,

    lead.search_query ?? null,

    lead.scanned_at ?? null

  );

}
/**
 * ============================================================================
 * Save Multiple Leads
 * ============================================================================
 */

function saveLeads(leads = []) {

  db.exec("BEGIN");

  try {

    for (const lead of leads) {

      saveLead(lead);

    }

    db.exec("COMMIT");

  } catch (error) {

    db.exec("ROLLBACK");

    throw error;

  }

}

/**
 * ============================================================================
 * Get All Leads
 * ============================================================================
 */

function getAllLeads({

  status,

  priority,

  search,

  limit,

  offset

} = {}) {

  let sql = `
    SELECT *
    FROM leads
    WHERE 1=1
  `;

  const params = [];

  if (status && status !== "all") {

    sql += " AND status=?";

    params.push(status);

  }

  if (priority) {

    sql += " AND priority=?";

    params.push(priority);

  }

  if (search) {

    sql += `
      AND (
        name LIKE ?
        OR category LIKE ?
        OR address LIKE ?
      )
    `;

    const value = `%${search}%`;

    params.push(value);

    params.push(value);

    params.push(value);

  }

  sql += `
    ORDER BY
      opportunity_score DESC,
      score DESC,
      rating DESC
  `;

  if (limit) {

    sql += " LIMIT ?";

    params.push(limit);

  } else if (offset) {

    // SQLite requires a LIMIT before OFFSET; -1 means "no limit"
    sql += " LIMIT -1";

  }

  if (offset) {

    sql += " OFFSET ?";

    params.push(offset);

  }

  const rows = db
    .prepare(sql)
    .all(...params);

  return rows.map((row) => ({

    ...row,

    revenue: JSON.parse(
      row.revenue || "{}"
    ),

    problems: JSON.parse(
      row.problems || "[]"
    ),

    reasons: JSON.parse(
      row.reasons || "[]"
    ),

    offer: JSON.parse(
      row.offer || "[]"
    ),

    signals: JSON.parse(
      row.signals || "{}"
    ),

    summary: JSON.parse(
      row.summary || "{}"
    ),

    opening_hours: JSON.parse(
      row.opening_hours || "null"
    ),

    types: JSON.parse(
      row.types || "[]"
    )

  }));

}
/**
 * ============================================================================
 * Get Lead By Place ID
 * ============================================================================
 */

function getLeadById(placeId) {

  const row = db.prepare(`
    SELECT *
    FROM leads
    WHERE place_id = ?
  `).get(placeId);

  if (!row) return null;

  return {

    ...row,

    revenue: JSON.parse(row.revenue || "{}"),

    problems: JSON.parse(row.problems || "[]"),

    reasons: JSON.parse(row.reasons || "[]"),

    offer: JSON.parse(row.offer || "[]"),

    signals: JSON.parse(row.signals || "{}"),

    summary: JSON.parse(row.summary || "{}"),

    opening_hours: JSON.parse(row.opening_hours || "null"),

    types: JSON.parse(row.types || "[]")

  };

}

/**
 * ============================================================================
 * Delete Lead
 * ============================================================================
 */

function deleteLead(placeId) {

  return db.prepare(`
    DELETE FROM leads
    WHERE place_id = ?
  `).run(placeId);

}

/**
 * ============================================================================
 * Clear Database
 * ============================================================================
 */

function clearAllLeads() {

  db.exec(`DELETE FROM leads`);

}

/**
 * ============================================================================
 * Database Summary
 * ============================================================================
 */

function getSummary() {

  const total =
    db.prepare(
      `SELECT COUNT(*) AS count FROM leads`
    ).get().count;

  const noWebsite =
    db.prepare(
      `SELECT COUNT(*) AS count FROM leads WHERE status='no'`
    ).get().count;

  const badWebsite =
    db.prepare(
      `SELECT COUNT(*) AS count FROM leads WHERE status='bad'`
    ).get().count;

  const goodWebsite =
    db.prepare(
      `SELECT COUNT(*) AS count FROM leads WHERE status='ok'`
    ).get().count;

  const highPriority =
    db.prepare(
      `SELECT COUNT(*) AS count FROM leads WHERE priority='High'`
    ).get().count;

  const mediumPriority =
    db.prepare(
      `SELECT COUNT(*) AS count FROM leads WHERE priority='Medium'`
    ).get().count;

  const lowPriority =
    db.prepare(
      `SELECT COUNT(*) AS count FROM leads WHERE priority='Low'`
    ).get().count;

  const avgScore =
    db.prepare(
      `SELECT AVG(score) AS avg FROM leads`
    ).get().avg || 0;

  const avgOpportunity =
    db.prepare(
      `SELECT AVG(opportunity_score) AS avg FROM leads`
    ).get().avg || 0;

  return {

    total,

    noWebsite,

    badWebsite,

    goodWebsite,

    highPriority,

    mediumPriority,

    lowPriority,

    averageScore: Number(avgScore.toFixed(2)),

    averageOpportunityScore: Number(
      avgOpportunity.toFixed(2)
    )

  };

}

/**
 * ============================================================================
 * Exports
 * ============================================================================
 */

module.exports = {

  db,

  saveLead,

  saveLeads,

  getLeadById,

  getAllLeads,

  deleteLead,

  clearAllLeads,

  getSummary

};
// agent/pipeline.js

/**
 * ============================================================================
 * AI Lead Finder Pipeline
 * ============================================================================
 *
 * Production Ready Orchestrator
 *
 * Flow
 * ----
 * 1. Search Businesses
 * 2. Normalize Places
 * 3. Audit Website
 * 4. Score Lead
 * 5. Generate Messages
 * 6. Return Lead
 * ============================================================================
 */

const {
  searchPlaces,
  normalizePlaces,
} = require("./placesClient");

const {
  auditWebsite,
} = require("./websiteAnalyzer");

const {
  scoreLead,
} = require("./scoringEngine");

const {
  generateEmail,
  generateWhatsapp,
} = require("./messageGenerator");

/**
 * ============================================================================
 * Helper
 * ============================================================================
 */

function createProgress(stage, message, extra = {}) {
  return {
    stage,
    message,
    timestamp: new Date().toISOString(),
    ...extra,
  };
}

/**
 * ============================================================================
 * Run Agent
 * ============================================================================
 */

async function runAgent(
  query,
  maxResults = 15,
  onProgress = () => {}
) {

  if (!query || !query.trim()) {
    throw new Error("Search query is required.");
  }

  onProgress(
    createProgress(
      "search",
      `Searching Google Places for "${query}"...`
    )
  );

  const rawPlaces = await searchPlaces(
    query,
    maxResults
  );

  const places = normalizePlaces(
    rawPlaces
  );

  onProgress(
    createProgress(
      "found",
      `${places.length} businesses found.`,
      {
        total: places.length,
      }
    )
  );

  const leads = [];
    /**
   * ============================================================================
   * Process Businesses
   * ============================================================================
   */

  for (let index = 0; index < places.length; index++) {

    const place = places[index];

    onProgress(
      createProgress(
        "auditing",
        `Checking ${place.name} (${index + 1}/${places.length})`,
        {
          index: index + 1,
          total: places.length,
          business: place.name,
        }
      )
    );

    // -------------------------
    // Website Audit
    // -------------------------

    const {
      status,
      problems,
      signals,
    } = await auditWebsite(
      place.website
    );

    // -------------------------
    // AI Lead Score
    // -------------------------

    const scoring = scoreLead({

      status,

      problems,

      signals,

      rating: place.rating,

      reviewCount: place.reviewCount

    });

    // -------------------------
    // Message Draft Object
    // -------------------------

    const leadDraft = {

      name: place.name,

      status,

      rating: place.rating,

      reviewCount: place.reviewCount,

      problems,

      offer: scoring.offer

    };

    // -------------------------
    // Generate Outreach
    // -------------------------

    const email_draft =
      generateEmail(leadDraft);

    const whatsapp_draft =
      generateWhatsapp(leadDraft);
          // -------------------------
    // Build Final Lead Object
    // -------------------------

    const lead = {

      // Google Places Information
      place_id: place.placeId,

      name: place.name,

      category: place.category,

      address: place.address,

      latitude: place.latitude,

      longitude: place.longitude,

      phone: place.phone,

      website: place.website,

      google_maps: place.googleMaps,

      rating: place.rating,

      review_count: place.reviewCount,

      price_level: place.priceLevel,

      business_status: place.businessStatus,

      opening_hours: place.openingHours,

      types: place.types,

      // Website Audit
      status,

      problems,

      signals,

      // AI Lead Score
      score: scoring.score,

      opportunity_score:
        scoring.opportunityScore,

      priority:
        scoring.priority,

      confidence:
        scoring.confidence,

      revenue:
        scoring.revenue,

      reasons:
        scoring.reasons,

      offer:
        scoring.offer,

      summary:
        scoring.summary,

      // Outreach
      email_draft,

      whatsapp_draft,

      // Search Metadata
      search_query: query,

      scanned_at:
        new Date().toISOString()

    };

    leads.push(lead);

    onProgress(

      createProgress(

        "processed",

        `${place.name} processed successfully.`,

        {

          current: index + 1,

          total: places.length,

          score: scoring.score,

          priority: scoring.priority

        }

      )

    );

  }
    /**
   * ============================================================================
   * Pipeline Summary
   * ============================================================================
   */

  onProgress(

    createProgress(

      "completed",

      "Lead generation completed successfully.",

      {

        total: leads.length,

        successful: leads.filter(
          l => l.status !== "error"
        ).length,

        noWebsite: leads.filter(
          l => l.status === "no"
        ).length,

        badWebsite: leads.filter(
          l => l.status === "bad"
        ).length,

        healthyWebsite: leads.filter(
          l => l.status === "ok"
        ).length

      }

    )

  );

  return leads;

}

/**
 * ============================================================================
 * Exports
 * ============================================================================
 */

module.exports = {

  runAgent

};
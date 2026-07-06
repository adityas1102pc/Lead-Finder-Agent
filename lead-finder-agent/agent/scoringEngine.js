// agent/scoringEngine.js

/**
 * ============================================================================
 * AI Lead Scoring Engine
 * ============================================================================
 *
 * Production Ready Opportunity Scoring
 *
 * Features
 * --------
 * ✔ Smart Lead Score
 * ✔ Lead Priority
 * ✔ Revenue Estimation
 * ✔ Confidence Score
 * ✔ Opportunity Reasons
 * ✔ Service Recommendations
 * ✔ SEO Analysis Weight
 * ✔ Performance Weight
 * ✔ Review Weight
 * ✔ Rating Weight
 * ✔ Business Status Weight
 * ✔ Final AI Score
 * ============================================================================
 */

/**
 * ============================================================================
 * Offer Catalog
 * ============================================================================
 */

const OFFER_CATALOG = {

  noWebsite: [
    "Business Website",
    "Landing Page",
    "Google Maps Integration",
    "WhatsApp Integration",
    "Contact Form"
  ],

  mobile: [
    "Responsive Website Redesign"
  ],

  https: [
    "SSL Certificate Setup"
  ],

  seo: [
    "Complete SEO Optimization"
  ],

  speed: [
    "Website Speed Optimization"
  ],

  analytics: [
    "Google Analytics Setup"
  ],

  social: [
    "Social Media Integration"
  ],

  contact: [
    "Professional Contact Page"
  ],

  whatsapp: [
    "WhatsApp Chat Button"
  ],

  security: [
    "Security Hardening"
  ],

  maintenance: [
    "Monthly Website Maintenance"
  ],

  emergency: [
    "Website Recovery",
    "Website Rebuild"
  ]

};

/**
 * ============================================================================
 * Revenue Packages
 * ============================================================================
 */

const REVENUE_PACKAGES = {

  starter: {
    min: 5000,
    max: 12000
  },

  growth: {
    min: 12000,
    max: 25000
  },

  business: {
    min: 25000,
    max: 50000
  },

  premium: {
    min: 50000,
    max: 100000
  }

};

/**
 * ============================================================================
 * Lead Priority
 * ============================================================================
 */

const PRIORITY = {

  CRITICAL: "Critical",

  HIGH: "High",

  MEDIUM: "Medium",

  LOW: "Low"

};

/**
 * ============================================================================
 * Helper Functions
 * ============================================================================
 */

function clamp(value, min, max) {

  return Math.max(
    min,
    Math.min(max, value)
  );

}

function unique(array) {

  return [...new Set(array)];

}

function round(value) {

  return Math.round(value);

}

function percentage(value, max) {

  return round((value / max) * 100);

}
/**
 * ============================================================================
 * Opportunity Score Calculation
 * ============================================================================
 */

function calculateWebsiteScore(status, signals) {

  let score = 0;

  if (status === "no") {
    return 0;
  }

  score += 20;

  if (signals.https) score += 5;

  if (signals.mobileFriendly) score += 8;

  if (signals.hasMetaDescription) score += 5;

  if (signals.hasCanonical) score += 3;

  if (signals.hasH1) score += 3;

  if (signals.hasFavicon) score += 2;

  if (signals.hasOpenGraph) score += 2;

  if (signals.hasTwitterCard) score += 2;

  if (signals.hasSchemaMarkup) score += 4;

  if (signals.hasWhatsapp) score += 3;

  if (signals.hasContactPage) score += 3;

  if (signals.hasAnalytics) score += 2;

  if (signals.hasGoogleMaps) score += 2;

  if (signals.compression) score += 2;

  if (signals.cacheEnabled) score += 2;

  return clamp(score, 0, 60);

}

/**
 * ============================================================================
 * Reputation Score
 * ============================================================================
 */

function calculateReputationScore(
  rating,
  reviewCount
) {

  let score = 0;

  if (typeof rating === "number") {

    if (rating >= 4.8)
      score += 20;

    else if (rating >= 4.5)
      score += 18;

    else if (rating >= 4.2)
      score += 15;

    else if (rating >= 4.0)
      score += 12;

    else if (rating >= 3.5)
      score += 8;

    else
      score += 5;

  }

  if (reviewCount >= 1000)
    score += 20;

  else if (reviewCount >= 500)
    score += 16;

  else if (reviewCount >= 250)
    score += 12;

  else if (reviewCount >= 100)
    score += 8;

  else if (reviewCount >= 50)
    score += 5;

  else if (reviewCount >= 10)
    score += 3;

  return clamp(score, 0, 40);

}

/**
 * ============================================================================
 * SEO Score Bonus
 * ============================================================================
 */

function calculateSeoBonus(signals) {

  let bonus = 0;

  if (signals.seoScore >= 90)
    bonus += 5;

  else if (signals.seoScore >= 75)
    bonus += 3;

  else if (signals.seoScore >= 60)
    bonus += 1;

  return bonus;

}

/**
 * ============================================================================
 * Performance Bonus
 * ============================================================================
 */

function calculatePerformanceBonus(signals) {

  let bonus = 0;

  if (signals.performanceScore >= 90)
    bonus += 5;

  else if (signals.performanceScore >= 75)
    bonus += 3;

  else if (signals.performanceScore >= 60)
    bonus += 1;

  return bonus;

}

/**
 * ============================================================================
 * Confidence Score
 * ============================================================================
 */

function calculateConfidence(signals) {

  let confidence = 60;

  if (signals.hasWebsite)
    confidence += 10;

  if (signals.httpStatus === 200)
    confidence += 10;

  if (!signals.unreachable)
    confidence += 10;

  if (signals.seoScore)
    confidence += 5;

  if (signals.performanceScore)
    confidence += 5;

  return clamp(confidence, 0, 100);

}
/**
 * ============================================================================
 * Opportunity Reasons
 * ============================================================================
 */

function generateReasons(status, signals, rating, reviewCount) {

  const reasons = [];

  if (status === "no") {
    reasons.push("Business has no website");
  }

  if (signals.unreachable) {
    reasons.push("Website is unreachable");
  }

  if (!signals.https) {
    reasons.push("HTTPS is not enabled");
  }

  if (!signals.mobileFriendly) {
    reasons.push("Website is not mobile friendly");
  }

  if (!signals.hasMetaDescription) {
    reasons.push("Meta description is missing");
  }

  if (!signals.hasCanonical) {
    reasons.push("Canonical tag missing");
  }

  if (!signals.hasH1) {
    reasons.push("H1 heading missing");
  }

  if (!signals.hasWhatsapp) {
    reasons.push("WhatsApp integration missing");
  }

  if (!signals.hasContactPage) {
    reasons.push("Contact page missing");
  }

  if (!signals.hasAnalytics) {
    reasons.push("Google Analytics not detected");
  }

  if (signals.performanceScore < 60) {
    reasons.push("Website performance is poor");
  }

  if (signals.seoScore < 60) {
    reasons.push("SEO score is low");
  }

  if (typeof rating === "number" && rating >= 4.5) {
    reasons.push("Excellent Google rating");
  }

  if (reviewCount >= 100) {
    reasons.push("Strong customer reputation");
  }

  return unique(reasons);

}

/**
 * ============================================================================
 * Service Recommendation Engine
 * ============================================================================
 */

function generateRecommendations(status, signals) {

  const services = [];

  if (status === "no") {

    services.push(...OFFER_CATALOG.noWebsite);

  }

  if (!signals.mobileFriendly) {

    services.push(...OFFER_CATALOG.mobile);

  }

  if (!signals.https) {

    services.push(...OFFER_CATALOG.https);

  }

  if (!signals.hasMetaDescription) {

    services.push(...OFFER_CATALOG.seo);

  }

  if (signals.performanceScore < 70) {

    services.push(...OFFER_CATALOG.speed);

  }

  if (!signals.hasAnalytics) {

    services.push(...OFFER_CATALOG.analytics);

  }

  if (
    !signals.hasFacebook ||
    !signals.hasInstagram ||
    !signals.hasLinkedIn
  ) {

    services.push(...OFFER_CATALOG.social);

  }

  if (!signals.hasContactPage) {

    services.push(...OFFER_CATALOG.contact);

  }

  if (!signals.hasWhatsapp) {

    services.push(...OFFER_CATALOG.whatsapp);

  }

  if (!signals.https) {

    services.push(...OFFER_CATALOG.security);

  }

  if (signals.unreachable) {

    services.push(...OFFER_CATALOG.emergency);

  }

  services.push(...OFFER_CATALOG.maintenance);

  return unique(services);

}

/**
 * ============================================================================
 * Revenue Estimation
 * ============================================================================
 */

function estimateRevenue(priority) {

  switch (priority) {

    case PRIORITY.CRITICAL:
      return REVENUE_PACKAGES.premium;

    case PRIORITY.HIGH:
      return REVENUE_PACKAGES.business;

    case PRIORITY.MEDIUM:
      return REVENUE_PACKAGES.growth;

    default:
      return REVENUE_PACKAGES.starter;

  }

}

/**
 * ============================================================================
 * Lead Priority
 * ============================================================================
 */

function calculatePriority(score) {

  if (score >= 85) {
    return PRIORITY.CRITICAL;
  }

  if (score >= 70) {
    return PRIORITY.HIGH;
  }

  if (score >= 50) {
    return PRIORITY.MEDIUM;
  }

  return PRIORITY.LOW;

}

/**
 * ============================================================================
 * Final Opportunity Score
 * ============================================================================
 */

function calculateOpportunity(
  status,
  signals,
  rating,
  reviewCount
) {

  let score = 0;

  score += calculateWebsiteScore(
    status,
    signals
  );

  score += calculateReputationScore(
    rating,
    reviewCount
  );

  score += calculateSeoBonus(
    signals
  );

  score += calculatePerformanceBonus(
    signals
  );

  return clamp(score, 0, 100);

}
/**
 * ============================================================================
 * Main Lead Scoring Function
 * ============================================================================
 */

function scoreLead({
  status,
  problems = [],
  signals = {},
  rating = null,
  reviewCount = 0
}) {

  // Final Opportunity Score (0-100)
  const opportunityScore = calculateOpportunity(
    status,
    signals,
    rating,
    reviewCount
  );

  // Lead Priority
  const priority = calculatePriority(
    opportunityScore
  );

  // Revenue Estimate
  const revenue = estimateRevenue(
    priority
  );

  // Confidence
  const confidence = calculateConfidence(
    signals
  );

  // AI Reasons
  const reasons = generateReasons(
    status,
    signals,
    rating,
    reviewCount
  );

  // Recommended Services
  const offer = generateRecommendations(
    status,
    signals
  );

  // Legacy Score (0.5 - 5.0)
  const score = Math.max(
    0.5,
    Math.min(
      5,
      Math.round((opportunityScore / 20) * 2) / 2
    )
  );

  return {

    // Existing pipeline compatibility
    score,
    offer,

    // Advanced information
    opportunityScore,

    priority,

    confidence,

    revenue,

    reasons,

    rating,

    reviewCount,

    problemCount: problems.length,

    status,

    summary: {
      website: signals.hasWebsite,
      mobile: signals.mobileFriendly,
      https: signals.https,
      seoScore: signals.seoScore,
      performanceScore: signals.performanceScore,
      analytics: signals.hasAnalytics,
      whatsapp: signals.hasWhatsapp,
      contactPage: signals.hasContactPage
    }

  };

}

/**
 * ============================================================================
 * Exports
 * ============================================================================
 */

module.exports = {

  scoreLead,

  calculateOpportunity,

  calculatePriority,

  calculateConfidence,

  estimateRevenue,

  generateReasons,

  generateRecommendations

};
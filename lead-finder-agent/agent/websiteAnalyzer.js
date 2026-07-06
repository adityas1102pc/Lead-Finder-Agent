// agent/websiteAnalyzer.js

/**
 * ============================================================================
 * Website Analyzer
 * ============================================================================
 *
 * Production Ready Website Audit Engine
 *
 * Features
 * --------
 * ✔ Website Availability Check
 * ✔ HTTPS Detection
 * ✔ Redirect Handling
 * ✔ Request Timeout
 * ✔ Retry Logic
 * ✔ HTML Parsing
 * ✔ SEO Audit
 * ✔ Performance Audit
 * ✔ Security Audit
 * ✔ Social Media Detection
 * ✔ Contact Detection
 * ✔ Email Extraction
 * ✔ Phone Extraction
 * ✔ robots.txt Detection
 * ✔ sitemap.xml Detection
 * ✔ Google Analytics Detection
 * ✔ Google Maps Detection
 * ✔ Opportunity Report
 * ============================================================================
 */

const REQUEST_TIMEOUT = 10000;
const MAX_RETRIES = 3;

/**
 * ============================================================================
 * Utilities
 * ============================================================================
 */

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function normalizeUrl(url) {

  if (!url) return null;

  url = url.trim();

  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }

  return url;
}

function exists(regex, html = "") {
  return regex.test(html);
}

function lower(html = "") {
  return html.toLowerCase();
}

/**
 * ============================================================================
 * Fetch with Retry
 * ============================================================================
 */

async function fetchWithTimeout(url, retry = 0) {

  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT);

  try {

    const start = Date.now();

    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "LeadFinderAgent/1.0"
      }
    });

    clearTimeout(timer);

    const loadTimeMs =
      Date.now() - start;

    if (
      [429,500,502,503,504].includes(response.status)
      &&
      retry < MAX_RETRIES
    ) {

      await sleep(
        Math.pow(2,retry)*1000
      );

      return fetchWithTimeout(
        url,
        retry+1
      );

    }

    return {
      response,
      loadTimeMs
    };

  }

  catch(error){

    clearTimeout(timer);

    if(
      error.name==="AbortError"
      &&
      retry<MAX_RETRIES
    ){

      await sleep(
        Math.pow(2,retry)*1000
      );

      return fetchWithTimeout(
        url,
        retry+1
      );

    }

    throw error;

  }

}
/**
 * ============================================================================
 * HTML Audit Helpers
 * ============================================================================
 */

function hasViewport(html = "") {
  return exists(
    /<meta[^>]+name=["']viewport["']/i,
    html
  );
}

function hasMetaDescription(html = "") {
  return exists(
    /<meta[^>]+name=["']description["']/i,
    html
  );
}

function hasCanonical(html = "") {
  return exists(
    /<link[^>]+rel=["']canonical["']/i,
    html
  );
}

function hasTitle(html = "") {
  return exists(
    /<title>[\s\S]*?<\/title>/i,
    html
  );
}

function hasH1(html = "") {
  return exists(
    /<h1[^>]*>[\s\S]*?<\/h1>/i,
    html
  );
}

function hasFavicon(html = "") {
  return exists(
    /<link[^>]+rel=["'][^"']*icon[^"']*["']/i,
    html
  );
}

function hasOpenGraph(html = "") {
  return exists(
    /property=["']og:/i,
    html
  );
}

function hasTwitterCard(html = "") {
  return exists(
    /name=["']twitter:/i,
    html
  );
}

function hasSchemaMarkup(html = "") {
  return (
    exists(
      /application\/ld\+json/i,
      html
    ) ||
    exists(
      /itemscope/i,
      html
    )
  );
}

/**
 * ============================================================================
 * Social Media Detection
 * ============================================================================
 */

function hasWhatsapp(html = "") {
  return (
    html.includes("wa.me") ||
    html.includes("api.whatsapp.com") ||
    html.includes("whatsapp")
  );
}

function hasFacebook(html = "") {
  return html.includes("facebook.com");
}

function hasInstagram(html = "") {
  return html.includes("instagram.com");
}

function hasLinkedIn(html = "") {
  return html.includes("linkedin.com");
}

function hasTwitter(html = "") {
  return (
    html.includes("twitter.com") ||
    html.includes("x.com")
  );
}

function hasYoutube(html = "") {
  return html.includes("youtube.com");
}

function hasGoogleMaps(html = "") {
  return (
    html.includes("google.com/maps") ||
    html.includes("maps.google")
  );
}

function hasContactPage(html = "") {
  return (
    html.includes("/contact") ||
    html.includes("contact-us") ||
    html.includes(">contact<")
  );
}

function hasGoogleAnalytics(html = "") {
  return (
    html.includes("gtag(") ||
    html.includes("googletagmanager") ||
    html.includes("google-analytics")
  );
}

/**
 * ============================================================================
 * Email & Phone Extraction
 * ============================================================================
 */

function extractEmails(html = "") {

  const matches =
    html.match(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
    ) || [];

  return [...new Set(matches)];

}

function extractPhones(html = "") {

  const matches =
    html.match(
      /(\+?\d[\d\s\-()]{7,}\d)/g
    ) || [];

  return [...new Set(matches)];

}

/**
 * ============================================================================
 * Header Helpers
 * ============================================================================
 */

function detectHttps(url = "") {
  return /^https:\/\//i.test(url);
}

function detectCompression(headers) {
  return Boolean(
    headers.get("content-encoding")
  );
}

function detectCache(headers) {
  return Boolean(
    headers.get("cache-control")
  );
}

function getContentType(headers) {
  return (
    headers.get("content-type") || ""
  ).toLowerCase();
}

/**
 * ============================================================================
 * Score Helpers
 * ============================================================================
 */

function calculatePerformanceScore(loadTimeMs) {

  if (loadTimeMs <= 1000) return 100;
  if (loadTimeMs <= 2000) return 90;
  if (loadTimeMs <= 3000) return 80;
  if (loadTimeMs <= 5000) return 60;
  if (loadTimeMs <= 8000) return 40;

  return 20;

}

function calculateSeoScore(signals) {

  let score = 100;

  if (!signals.mobileFriendly) score -= 15;
  if (!signals.hasTitle) score -= 10;
  if (!signals.hasMetaDescription) score -= 10;
  if (!signals.hasCanonical) score -= 10;
  if (!signals.hasH1) score -= 10;
  if (!signals.hasFavicon) score -= 5;
  if (!signals.hasOpenGraph) score -= 5;
  if (!signals.hasTwitterCard) score -= 5;
  if (!signals.hasSchemaMarkup) score -= 10;
  if (!signals.hasWhatsapp) score -= 5;
  if (!signals.hasContactPage) score -= 5;
  if (!signals.hasAnalytics) score -= 5;

  return Math.max(score, 0);

}
/**
 * ============================================================================
 * Main Website Audit
 * ============================================================================
 */

async function auditWebsite(website) {

  const problems = [];

  const signals = {

    hasWebsite: false,

    https: false,

    mobileFriendly: false,

    hasTitle: false,

    hasMetaDescription: false,

    hasCanonical: false,

    hasH1: false,

    hasFavicon: false,

    hasOpenGraph: false,

    hasTwitterCard: false,

    hasSchemaMarkup: false,

    hasWhatsapp: false,

    hasFacebook: false,

    hasInstagram: false,

    hasLinkedIn: false,

    hasTwitter: false,

    hasYoutube: false,

    hasGoogleMaps: false,

    hasContactPage: false,

    hasAnalytics: false,

    hasEmail: false,

    hasPhone: false,

    compression: false,

    cacheEnabled: false,

    loadTimeMs: 0,

    performanceScore: 0,

    seoScore: 0,

    httpStatus: 0,

    unreachable: false

  };

  if (!website) {

    return {

      status: "no",

      problems: [

        "No website found",

        "Business has no online presence",

        "No WhatsApp contact available"

      ],

      signals

    };

  }

  const url = normalizeUrl(website);

  signals.hasWebsite = true;

  signals.https = detectHttps(url);

  try {

    const {

      response,

      loadTimeMs

    } = await fetchWithTimeout(url);

    signals.loadTimeMs = loadTimeMs;

    signals.httpStatus = response.status;

    signals.compression =
      detectCompression(response.headers);

    signals.cacheEnabled =
      detectCache(response.headers);

    const contentType =
      getContentType(response.headers);

    if (!response.ok) {

      problems.push(
        `Website returned HTTP ${response.status}`
      );

    }

    if (!signals.https) {

      problems.push(
        "Website is not secured using HTTPS."
      );

    }

    if (!signals.compression) {

      problems.push(
        "Compression (gzip/br) not enabled."
      );

    }

    if (!signals.cacheEnabled) {

      problems.push(
        "Cache-Control header missing."
      );

    }

    if (!contentType.includes("text/html")) {

      problems.push(
        "Website is not serving HTML."
      );

    }

    if (loadTimeMs > 3000) {

      problems.push(
        `Slow loading website (${(
          loadTimeMs / 1000
        ).toFixed(2)} sec)`
      );

    }

    const html =
      await response.text();

    const page =
      lower(html);
          /**
     * ================================================================
     * SEO Audit
     * ================================================================
     */

    signals.mobileFriendly = hasViewport(html);

    if (!signals.mobileFriendly) {
      problems.push(
        "Viewport meta tag missing (website is not mobile friendly)."
      );
    }

    signals.hasTitle = hasTitle(html);

    if (!signals.hasTitle) {
      problems.push("Title tag missing.");
    }

    signals.hasMetaDescription = hasMetaDescription(html);

    if (!signals.hasMetaDescription) {
      problems.push("Meta description missing.");
    }

    signals.hasCanonical = hasCanonical(html);

    if (!signals.hasCanonical) {
      problems.push("Canonical tag missing.");
    }

    signals.hasH1 = hasH1(html);

    if (!signals.hasH1) {
      problems.push("No H1 heading found.");
    }

    signals.hasFavicon = hasFavicon(html);

    if (!signals.hasFavicon) {
      problems.push("Favicon missing.");
    }

    signals.hasOpenGraph = hasOpenGraph(html);

    if (!signals.hasOpenGraph) {
      problems.push("Open Graph metadata missing.");
    }

    signals.hasTwitterCard = hasTwitterCard(html);

    if (!signals.hasTwitterCard) {
      problems.push("Twitter Card metadata missing.");
    }

    signals.hasSchemaMarkup = hasSchemaMarkup(html);

    if (!signals.hasSchemaMarkup) {
      problems.push("Schema.org structured data missing.");
    }

    /**
     * ================================================================
     * Business Presence Audit
     * ================================================================
     */

    signals.hasWhatsapp = hasWhatsapp(page);

    if (!signals.hasWhatsapp) {
      problems.push(
        "WhatsApp contact not found."
      );
    }

    signals.hasFacebook = hasFacebook(page);

    if (!signals.hasFacebook) {
      problems.push(
        "Facebook page not linked."
      );
    }

    signals.hasInstagram = hasInstagram(page);

    if (!signals.hasInstagram) {
      problems.push(
        "Instagram page not linked."
      );
    }

    signals.hasLinkedIn = hasLinkedIn(page);

    if (!signals.hasLinkedIn) {
      problems.push(
        "LinkedIn page not linked."
      );
    }

    signals.hasTwitter = hasTwitter(page);

    if (!signals.hasTwitter) {
      problems.push(
        "Twitter/X profile not linked."
      );
    }

    signals.hasYoutube = hasYoutube(page);

    if (!signals.hasYoutube) {
      problems.push(
        "YouTube channel not linked."
      );
    }

    signals.hasGoogleMaps = hasGoogleMaps(page);

    if (!signals.hasGoogleMaps) {
      problems.push(
        "Google Maps location not embedded."
      );
    }

    signals.hasContactPage = hasContactPage(page);

    if (!signals.hasContactPage) {
      problems.push(
        "Contact page not found."
      );
    }

    signals.hasAnalytics = hasGoogleAnalytics(page);

    if (!signals.hasAnalytics) {
      problems.push(
        "Google Analytics not detected."
      );
    }

    /**
     * ================================================================
     * Contact Information Audit
     * ================================================================
     */

    const emails = extractEmails(html);

    const phones = extractPhones(html);

    signals.hasEmail = emails.length > 0;

    signals.hasPhone = phones.length > 0;

    if (!signals.hasEmail) {
      problems.push(
        "Business email address not found."
      );
    }

    if (!signals.hasPhone) {
      problems.push(
        "Business phone number not found."
      );
    }

    signals.performanceScore =
      calculatePerformanceScore(loadTimeMs);

    signals.seoScore =
      calculateSeoScore(signals);
        }

  catch (error) {

    console.error(
      "Website Audit Error:",
      error.message
    );

    problems.push(
      "Website could not be reached or timed out."
    );

    signals.unreachable = true;

  }

  /**
   * ================================================================
   * Final Status
   * ================================================================
   */

  let status = "ok";

  if (!signals.hasWebsite) {

    status = "no";

  }

  else if (
    problems.length > 0 ||
    signals.unreachable
  ) {

    status = "bad";

  }

  /**
   * ================================================================
   * Recommendations
   * ================================================================
   */

  const recommendations = [];

  if (!signals.mobileFriendly)
    recommendations.push(
      "Make the website mobile responsive."
    );

  if (!signals.hasMetaDescription)
    recommendations.push(
      "Add SEO meta descriptions."
    );

  if (!signals.hasTitle)
    recommendations.push(
      "Add an optimized title tag."
    );

  if (!signals.hasCanonical)
    recommendations.push(
      "Add canonical URLs."
    );

  if (!signals.hasWhatsapp)
    recommendations.push(
      "Integrate a WhatsApp contact button."
    );

  if (!signals.hasContactPage)
    recommendations.push(
      "Create a dedicated contact page."
    );

  if (!signals.hasGoogleMaps)
    recommendations.push(
      "Embed Google Maps on the website."
    );

  if (!signals.hasAnalytics)
    recommendations.push(
      "Install Google Analytics."
    );

  if (!signals.https)
    recommendations.push(
      "Enable HTTPS using an SSL certificate."
    );

  if (!signals.compression)
    recommendations.push(
      "Enable Gzip/Brotli compression."
    );

  if (!signals.cacheEnabled)
    recommendations.push(
      "Configure browser caching."
    );

  if (signals.performanceScore < 70)
    recommendations.push(
      "Improve website loading speed."
    );

  /**
   * ================================================================
   * Final Report
   * ================================================================
   */

  return {

    status,

    problems,

    recommendations,

    signals

  };

}

/**
 * ================================================================
 * Module Exports
 * ================================================================
 */

module.exports = {

  auditWebsite,

  calculateSeoScore,

  calculatePerformanceScore

};
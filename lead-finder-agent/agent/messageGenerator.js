// agent/messageGenerator.js
// ============================================================================
// ACTION LAYER
// ----------------------------------------------------------------------------
// Production Ready Outreach Generator
//
// Features
// --------
// ✔ Email Subject Generator
// ✔ Personalized Cold Email
// ✔ Personalized WhatsApp Message
// ✔ Follow-up Email
// ✔ Follow-up WhatsApp
// ✔ Call Script
// ✔ Proposal Summary
// ✔ Website Audit Summary
// ✔ AI Ready Templates
// ============================================================================

const COMPANY_NAME = "Your Company";

const YOUR_NAME = "Your Name";

const WEBSITE = "https://yourwebsite.com";

const EMAIL = "hello@yourcompany.com";

const PHONE = "+91XXXXXXXXXX";

/**
 * ============================================================================
 * Helper Functions
 * ============================================================================
 */

function capitalize(text = "") {

  return text
    .split(" ")
    .map(word =>
      word.charAt(0).toUpperCase() +
      word.slice(1)
    )
    .join(" ");

}

function reputationLine(rating, reviewCount) {

  if (
    rating &&
    reviewCount
  ) {

    return `${rating}★ with ${reviewCount} Google Reviews`;

  }

  if (rating) {

    return `${rating}★ Google Rating`;

  }

  return "a strong local reputation";

}

function problemSummary(problems = []) {

  if (!problems.length)
    return "a few improvement opportunities";

  return problems
    .slice(0, 3)
    .join(", ");

}

function offerSummary(offer = []) {

  if (!offer.length)
    return "Website Improvement";

  return offer.join(", ");

}

/**
 * ============================================================================
 * Email Subject
 * ============================================================================
 */

function generateSubject(lead) {

  if (lead.status === "no") {

    return `${lead.name} can get more customers online`;

  }

  if (lead.status === "bad") {

    return `Website improvements for ${lead.name}`;

  }

  return `Ideas to improve ${lead.name}'s online presence`;

}

/**
 * ============================================================================
 * Greeting
 * ============================================================================
 */

function greeting(name) {

  return `Hi ${capitalize(name)} Team,`;

}

/**
 * ============================================================================
 * Signature
 * ============================================================================
 */

function signature() {

  return `

Best Regards,

${YOUR_NAME}

${COMPANY_NAME}

${EMAIL}

${PHONE}

${WEBSITE}`;

}
/**
 * ============================================================================
 * Generate Email
 * ============================================================================
 */

function generateEmail(lead) {

  const {

    name,

    status,

    rating,

    reviewCount,

    problems = [],

    offer = []

  } = lead;

  const reputation =
    reputationLine(
      rating,
      reviewCount
    );

  const issueSummary =
    problemSummary(
      problems
    );

  const offerText =
    offerSummary(
      offer
    );

  let opening = "";

  if (status === "no") {

    opening =
`I recently found ${name} on Google Maps.

I noticed that your business currently doesn't have a dedicated website.

Since you already have ${reputation}, many potential customers are probably searching for you online but aren't finding enough information about your business.`;

  }

  else if (status === "bad") {

    opening =
`I recently visited ${name}'s website after seeing your Google listing.

You already have ${reputation}, but I found a few improvements that could help increase customer trust and online conversions.

Some of them include:

• ${issueSummary}`;

  }

  else {

    opening =
`I recently came across ${name} while researching local businesses.

You already have ${reputation}, which is excellent.

While reviewing your online presence, I noticed a few opportunities that could make your website perform even better.

• ${issueSummary}`;

  }

  return `${greeting(name)}

${opening}

I help local businesses improve their digital presence through services like:

${offerText}

I'd be happy to prepare a FREE website audit and mockup for your business so you can see exactly what improvements are possible before spending anything.

Would you be interested?

${signature()}`;

}
/**
 * ============================================================================
 * Generate WhatsApp Message
 * ============================================================================
 */

function generateWhatsapp(lead) {

  const {

    name,

    status,

    rating,

    reviewCount,

    problems = [],

    offer = []

  } = lead;

  const reputation =
    reputationLine(
      rating,
      reviewCount
    );

  const issueSummary =
    problemSummary(
      problems
    );

  const offerText =
    offerSummary(
      offer
    );

  let message = "";

  if (status === "no") {

    message =
`Hi 👋

I found *${name}* on Google Maps.

You already have ${reputation}, but I noticed there isn't a business website yet.

A professional website can help customers find your services 24×7 and increase enquiries.

I can build one for you including:

${offerText}

Would you like a FREE demo?`;

  }

  else if (status === "bad") {

    message =
`Hi 👋

I recently reviewed *${name}*'s website.

You already have ${reputation}, but I found a few improvements that could help increase customer enquiries.

Main issues:

• ${issueSummary}

I can fix these and also improve your website performance.

Would you like a FREE audit report?`;

  }

  else {

    message =
`Hi 👋

I recently came across *${name}*.

Your business already has ${reputation}.

I noticed a few improvements that can make your website even better.

• ${issueSummary}

I'd love to share a FREE website audit if you're interested.`;

  }

  return message;

}

/**
 * ============================================================================
 * Follow-up Email
 * ============================================================================
 */

function generateFollowupEmail(lead) {

  return `Subject: Just following up

${greeting(lead.name)}

Just checking whether you had a chance to read my previous email.

I'd still be happy to prepare a FREE website audit and show you how your business can attract more customers online.

No obligation at all.

Looking forward to hearing from you.

${signature()}`;

}
/**
 * ============================================================================
 * Follow-up WhatsApp
 * ============================================================================
 */

function generateFollowupWhatsapp(lead) {

  return `Hi 👋

Just following up regarding my previous message about improving *${lead.name}*'s online presence.

I'd still be happy to prepare a FREE website audit and demo for your business.

No obligation.

Let me know if you're interested. 🙂`;

}

/**
 * ============================================================================
 * Call Script
 * ============================================================================
 */

function generateCallScript(lead) {

  return `Hello,

Am I speaking with the owner of ${lead.name}?

My name is ${YOUR_NAME} from ${COMPANY_NAME}.

I recently reviewed your business online and noticed a few opportunities that could help you attract more customers.

I'd love to offer you a FREE website audit and show you exactly what improvements can be made.

Would it be okay if I shared a short report with you?`;

}

/**
 * ============================================================================
 * Proposal Summary
 * ============================================================================
 */

function generateProposalSummary(lead) {

  return {

    business: lead.name,

    rating: lead.rating,

    reviewCount: lead.reviewCount,

    status: lead.status,

    problems: lead.problems || [],

    offer: lead.offer || [],

    generatedAt: new Date().toISOString()

  };

}

/**
 * ============================================================================
 * Exports
 * ============================================================================
 */

module.exports = {

  generateSubject,

  generateEmail,

  generateWhatsapp,

  generateFollowupEmail,

  generateFollowupWhatsapp,

  generateCallScript,

  generateProposalSummary

};
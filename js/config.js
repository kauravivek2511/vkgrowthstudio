/* =========================================================
   VK GROWTH STUDIO — SITE CONFIG
   Change contact details here ONCE — main.js reads these values
   and updates every WhatsApp link, mailto link, LinkedIn link,
   and the "areas served" line across the whole page.

   NOTE: The <title>, meta description, Open Graph tags and the
   JSON-LD schema blocks in <head> are intentionally left static
   (not driven by this file). Search engines and social-media
   crawlers read those before JavaScript runs, so they must stay
   as plain HTML. If you rename the business or change its
   description, update those blocks in index.html by hand too.
   ========================================================= */
var SITE_CONFIG = {
  // Digits only, country code first, no + or spaces (wa.me format)
  whatsappNumber: "918860670204",

  // Used to rebuild every mailto: link on the page
  email: "hello@vkgrowthstudio.com",

  // Shown in the footer "Contact" column
  areasServedText: "Remote-first, serving clients across the UAE, UK, US, Europe & Australia",

  // Founder's LinkedIn — used in the Founder section
  linkedinUrl: "https://www.linkedin.com/in/vivek-kaura",

  // Optional: point this at a real endpoint (Formspree, a serverless
  // function, etc.) to also save leads server-side. Leave blank to
  // skip — WhatsApp remains the primary, always-working path either way.
  leadApiEndpoint: ""
};

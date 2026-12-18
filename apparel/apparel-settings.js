/* ============================================================
   BACK LOT PRINTING: APPAREL PRICES & SETTINGS
   Easiest way to change this file: open /apparel/admin.html,
   make your changes, press "Download settings file", then
   upload the downloaded apparel-settings.js into the apparel
   folder on GitHub.
   Prices here are what CUSTOMERS pay. Never put wholesale
   costs in this file: everything here is public.
   ============================================================ */
window.BL_APPAREL_SETTINGS = {
  "updated": "2026-12-17",
  "currency": "CAD",
  "includedPrints": 1,
  "printCharges": { "front": 10, "back": 10, "lsleeve": 8, "rsleeve": 8, "leg": 10 },
  "sizeSurcharge": { "2XL": 3, "3XL": 3, "4XL": 3, "5XL": 3 },
  "turnaround": "Most orders are ready 1 to 5 business days after you approve your proof.",
  "products": {
    "gildan-5000": { "tiers": [[1, 25], [12, 20], [24, 17], [50, 15], [100, 13]], "featured": true },
    "gildan-18500": { "tiers": [[1, 45], [12, 38]], "featured": true },
    "m-o-3320": { "tiers": [[1, 50], [12, 43]], "featured": true, "badge": "Premium" },
    "independent-trading-co-ss4500": { "tiers": [[1, 55]] },
    "bella-3001": { "featured": true },
    "gildan-18000": { "featured": true },
    "richardson-112": { "featured": true },
    "adidas-a230": { "featured": true },
    "core365-88184": { "featured": true }
  }
};

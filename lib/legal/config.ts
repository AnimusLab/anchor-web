/**
 * Single source of truth for the business details shown on the legal pages.
 * Fill every value that starts with "[YOUR" before deploying, then run:
 *   node scripts/check-legal-placeholders.mjs
 */
export const LEGAL = {
  brand: "AnimusLab",
  // Update this if you incorporate (e.g. "AnimusLab Technologies Pvt. Ltd.").
  operator: "Tanishq Dasari, trading as AnimusLab",
  email: "tan@animuslab.dev",
  phone: "[YOUR PHONE NUMBER, with country code]",
  address: "[YOUR POSTAL ADDRESS, city, state, PIN code, India]",
  jurisdictionCity: "[YOUR CITY], India",
  grievanceOfficer: "Tanishq Dasari",
  hostingProvider: "[YOUR HOSTING PROVIDER, e.g. Vercel]",
  paymentProvider: "[YOUR PAYMENT PROVIDER, e.g. Payoneer, Skydo or Xflow]",
  updated: "25 November 2026",
  refundWindowDays: 7,
  refundProcessingDays: 7,
} as const;

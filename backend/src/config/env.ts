import "dotenv/config";

export const env = {
  port: Number(process.env.PORT || 4000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  authSecret: process.env.AUTH_SECRET || "dev-tripjodo-secret-change-in-production",
  staffEmail: process.env.AGENCY_STAFF_EMAIL || "staff@tripjodo.com",
  staffPassword: process.env.AGENCY_STAFF_PASSWORD || "tripjodo-staff-2026",
  whatsappNumber: (process.env.AGENCY_WHATSAPP_NUMBER || "447700900123").replace(/\D/g, ""),
  isProd: process.env.NODE_ENV === "production",
};

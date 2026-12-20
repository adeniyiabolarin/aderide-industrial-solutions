export const SITE = {
  name: "Aderide Industrial Solutions",
  tagline: "Industrial Supplies & B2B Procurement Across Nigeria",
  description:
    "Aderide Industrial Solutions supplies PPE, power tools, bearings, fasteners, and lubricants, supporting B2B procurement across Lagos and Nigeria.",
  company: "Aderide Industrial Solutions",
  email: "sales.aderidesupplies@gmail.com",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://aderidesupplies.com").replace(/\/$/, ""),
  whatsappSupportNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2347060592703",
  copyright: `© ${new Date().getFullYear()} Aderide Industrial Solutions. All rights reserved.`,

  theme: {
    primary: "#2563eb",
    accent: "#0f172a",
  },
};
export const SITE = {
  name: "SofyCart",
  tagline: "Your World of Smart Shopping",
  description:
    "SofyCart is a modern eCommerce platform for premium electronics, delivering a secure, reliable, and seamless shopping experience.",
  company: "SofyCart",
  email: "support@SofyCart.com",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sofycart.vercel.app").replace(/\/$/, ""),
  whatsappSupportNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  copyright: `© ${new Date().getFullYear()} SofyCart. All rights reserved.`,

  theme: {
    primary: "#2563eb",
    accent: "#0f172a",
  },
};
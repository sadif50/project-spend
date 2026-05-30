import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "https://projectspend.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/features", "/pricing"],
        disallow: [
          "/dashboard",
          "/expenses",
          "/budgets",
          "/categories",
          "/projects",
          "/recurring",
          "/reports",
          "/analytics",
          "/settings",
          "/onboarding",
          "/sign-in",
          "/sign-up",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

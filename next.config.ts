import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { locales, localePath } from "./lib/i18n";

/** Retired paths, written once for the default locale; each is applied under
 *  every locale's prefix. */
const retired: { source: string; destination: string }[] = [
  { source: "/tenets", destination: "/about" },
  // Recountly became Raconte (native rebuild, 2026-10). The old slug was live
  // and linked, so keep it reachable in every language.
  { source: "/projects/recountly", destination: "/projects/raconte" },
  // Songscribe was dropped from the site (2026-11, home redesign).
  { source: "/projects/songscribe", destination: "/music" },
];

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  redirects: async () =>
    retired.flatMap(({ source, destination }) =>
      locales.map((locale) => ({
        source: localePath(locale, source),
        destination: localePath(locale, destination),
        permanent: true,
      })),
    ),
  // Partial Prerendering: every page route ships a static shell, with the
  // session chip (and anything else request-scoped) streamed into a Suspense
  // hole. Replaces the old experimental.ppr flag. See #19.
  cacheComponents: true,
  experimental: {
    // One root layout per language (app/(en), app/(fr)) leaves no single layout for unmatched
    // URLs to render inside; app/global-not-found.tsx supplies the site chrome.
    globalNotFound: true,
    // Cookie-dynamic pages (nav reads getSessionUser()) default to 0s client
    // router cache, so every nav click refetches the full RSC payload. Cheap
    // interim win for #19; structural PPR/static-shell fix is separate.
    // Tradeoff: session UI (nav chip, sign-in link) can lag up to 30s after
    // sign-in/out.
    staleTimes: {
      dynamic: 30,
    },
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);

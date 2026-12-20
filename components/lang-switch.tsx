"use client";

import { Fragment, Suspense } from "react";
import { usePathname } from "next/navigation";
import { strings } from "@/content/strings";
import { alternatePaths, locales, localePath, type Locale } from "@/lib/i18n";

type Target = { locale: Locale; path: string };

/**
 * One link per other language ("FR" on English pages, "EN" on French ones),
 * each pointing at the same page in that language. Plain <a>, not <Link>: the
 * languages are separate root layouts, so crossing between them is a full page
 * load either way.
 *
 * With three or more languages the codes sit inline on one row, a middle dot
 * between them ("FR · ES"); no menu (#34). The dot is decoration, hidden from
 * assistive tech, which reads each link by its aria-label.
 */
export function LangSwitch({ locale, className }: { locale: Locale; className?: string }) {
  // Before the pathname is known, fall back to each other language's home page.
  const homes = locales
    .filter((l) => l !== locale)
    .map((l) => ({ locale: l, path: localePath(l, "/") }));
  return (
    <Suspense fallback={<SwitchLinks targets={homes} className={className} />}>
      <Inner className={className} />
    </Suspense>
  );
}

function Inner({ className }: { className?: string }) {
  const pathname = usePathname();
  return <SwitchLinks targets={alternatePaths(pathname)} className={className} />;
}

function SwitchLinks({ targets, className }: { targets: Target[]; className?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {targets.map(({ locale, path }, i) => {
        // Each link is labelled in the language it leads to.
        const { label, aria } = strings[locale].site.langLink;
        return (
          <Fragment key={locale}>
            {i > 0 && (
              <span aria-hidden className="select-none text-neutral-400">
                ·
              </span>
            )}
            <a
              href={path}
              hrefLang={locale}
              lang={locale}
              aria-label={aria}
              title={aria}
              className={className ?? "font-mono text-[11px] tracking-[0.1em] hover:text-neutral-900"}
            >
              {label}
            </a>
          </Fragment>
        );
      })}
    </span>
  );
}

import Link from "next/link";
import { CardMedia } from "@/components/card-media";
import { FactsRow, StatusText } from "@/components/project-facts";
import type { HomeEntry } from "@/lib/feed";
import { strings } from "@/content/strings";
import { localePath, type Locale } from "@/lib/i18n";

export function ProjectCard({ entry, locale }: { entry: HomeEntry; locale: Locale }) {
  // With no picture the tile already shows the tagline, so it is not repeated.
  const hasMedia = Boolean(entry.image || entry.cardVideo);
  return (
    <Link
      href={localePath(locale, `/projects/${entry.project}`)}
      className="group flex min-w-0 flex-col overflow-hidden rounded-[2px] border border-neutral-200 transition-colors hover:border-neutral-300"
    >
      <CardMedia
        project={entry}
        image={entry.image}
        flush
        className="min-[400px]:text-[28px] motion-safe:[&>*]:transition-transform motion-safe:[&>*]:duration-500 motion-safe:[&>*]:ease-out motion-safe:group-hover:[&>*]:scale-[1.02]"
      />
      <div className="flex flex-col gap-2.5 px-4 pt-4 pb-4 min-[400px]:px-5">
        <div className="flex items-baseline gap-3">
          <span data-name className="font-serif text-[28px] leading-[1.15] font-medium group-hover:underline group-hover:underline-offset-4">
            {entry.projectName}
          </span>
          <span className="ml-auto">
            <StatusText status={entry.status} label={strings[locale].status[entry.status]} />
          </span>
        </div>
        {hasMedia && <p className="m-0 text-[17px] leading-normal">{entry.tagline}</p>}
        {entry.hard && <p className="m-0 text-[15px] leading-normal text-neutral-600">{entry.hard}</p>}
        <FactsRow facts={entry.facts} />
      </div>
    </Link>
  );
}

import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { profile } from "@/content/site";

type Props = {
  className?: string;
  priority?: boolean;
  sizes?: string;
  /** "card" = rounded rectangle (Hero), "arch" = tall arch (About). */
  shape?: "card" | "arch";
};

/**
 * Shows Zain's real portrait from public/images/profile.png.
 * If that file doesn't exist yet, shows a clean "ZA" placeholder instead
 * (never a generated or stock face).
 */
export function ProfileImage({
  className = "",
  priority,
  sizes = "(max-width: 768px) 70vw, 420px",
  shape = "card",
}: Props) {
  const radius = shape === "arch" ? "rounded-t-[999px] rounded-b-[2rem]" : "rounded-[2rem]";
  const file = path.join(process.cwd(), "public", profile.portrait);
  const hasPhoto = fs.existsSync(file);

  return (
    <div
      className={`relative aspect-[4/5] overflow-hidden ${radius} border border-white/10 bg-deep/60 ${className}`}
    >
      {hasPhoto ? (
        <Image
          src={profile.portrait}
          alt={profile.portraitAlt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_35%,rgba(62,224,255,0.18),transparent_60%)] text-center">
          <span className="font-display text-6xl font-bold tracking-tight text-silver/80">
            {profile.monogram}
          </span>
          <span className="eyebrow !text-mist !tracking-[0.18em]">
            Portrait coming soon
          </span>
        </div>
      )}
      <div className={`pointer-events-none absolute inset-0 ${radius} ring-1 ring-inset ring-cyan/20`} />
    </div>
  );
}

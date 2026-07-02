"use client";

import Image from "next/image";
import { useState } from "react";

const LOGO_SRC =
  "https://raw.githubusercontent.com/cglakshminarayanan/worktrack/fcbf448226e4120c5381d03cedc897130bf3e34f/Worktrack%20logo.png";

export function Logo({ size = 32, withWordmark = true }: { size?: number; withWordmark?: boolean }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex items-center gap-2.5">
      {!failed ? (
        <Image
          src={LOGO_SRC}
          alt="WorkTrack"
          width={size}
          height={size}
          className="rounded-lg object-contain"
          onError={() => setFailed(true)}
          priority
        />
      ) : (
        <div
          className="flex items-center justify-center rounded-lg bg-stamp-500 font-display font-bold text-ink-950"
          style={{ width: size, height: size, fontSize: size * 0.5 }}
        >
          W
        </div>
      )}
      {withWordmark && (
        <span className="font-display text-lg font-bold tracking-tight">
          Work<span className="text-stamp-500">Track</span>
        </span>
      )}
    </div>
  );
}

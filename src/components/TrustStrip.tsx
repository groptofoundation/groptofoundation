"use client";

import { ContentText, useWebsiteField } from "./WebsiteContent";

interface TrustStripProps {
  showComplianceBadges?: boolean;
}

export default function TrustStrip({ showComplianceBadges = false }: TrustStripProps) {
  const announcement = useWebsiteField("announcement", "");
  const runnerItems = [
    "Irrevocable Public Charitable Trust",
    "Registered Office: Agra, Uttar Pradesh",
    "Non-Communal & Secular Organisation",
    "Annual Chartered Accountant Audit (1 Apr – 31 Mar)",
    "Healthcare, Education, Welfare & Animal Care",
    "Radical Fund Transparency",
    "Verified Field Execution",
  ];

  return (
    <div className="top-runner h-7 sm:h-8 bg-gradient-to-r from-[#c94312] via-[#EB5425] to-[#f27c22] text-white overflow-hidden select-none">
      <div className="runner-track">
        {[0, 1, 2].flatMap((copy) => [
          ...(announcement ? [<span key={`announcement-${copy}`}>{announcement}</span>] : []),
          ...runnerItems.map((text, idx) => (
            <span key={`${copy}-${idx}`}>
              <ContentText field={`trust-strip.item-${idx + 1}`} fallback={text} />
            </span>
          )),
        ])}
      </div>
    </div>
  );
}

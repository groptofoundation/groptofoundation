"use client";

import Link from "next/link";
import { Heart, Landmark, ShieldCheck, ExternalLink } from "lucide-react";
import type { DonationInfoConfig } from "@/lib/site-config";

interface DonationInfoCardProps {
  info: DonationInfoConfig;
}

export default function DonationInfoCard({ info }: DonationInfoCardProps) {
  if (!info) return null;

  const hasBankDetails =
    Boolean(info.bankName) ||
    Boolean(info.accountNumber) ||
    Boolean(info.ifscCode);

  const isExternalLink = info.paymentLinkUrl?.startsWith("http");

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-5">
      <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <span className="text-[11px] uppercase font-extrabold tracking-wider text-[#EB5425]">
            Official Donation Information
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 mt-1">
            {info.headline || "Direct Contribution & Payment Details"}
          </h3>
        </div>
        <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#EB5425] flex items-center justify-center shrink-0">
          <Heart className="w-5 h-5" />
        </div>
      </div>

      {info.instructions && (
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
          {info.instructions}
        </p>
      )}

      {hasBankDetails && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 rounded-2xl p-4 border border-gray-200/80 text-xs">
          {(info.bankName || info.accountNumber || info.ifscCode) && (
            <div className="flex items-start gap-2.5">
              <Landmark className="w-4 h-4 text-[#EB5425] mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <div className="font-bold text-gray-900">Bank Transfer Details</div>
                {info.accountName && (
                  <div className="text-gray-700">Account Name: {info.accountName}</div>
                )}
                {info.bankName && <div className="text-gray-700">Bank: {info.bankName}</div>}
                {info.accountNumber && (
                  <div className="font-mono text-gray-800 select-all">
                    A/C: {info.accountNumber}
                  </div>
                )}
                {info.ifscCode && (
                  <div className="font-mono text-gray-800 select-all">IFSC: {info.ifscCode}</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {info.taxNote && (
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{info.taxNote}</span>
          </div>
        )}

        {info.paymentLinkUrl && info.paymentLinkLabel && (
          isExternalLink ? (
            <a
              href={info.paymentLinkUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-4 py-2.5 rounded-full shadow-sm transition-all shrink-0"
            >
              <span>{info.paymentLinkLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              href={info.paymentLinkUrl}
              className="inline-flex items-center justify-center gap-1.5 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-4 py-2.5 rounded-full shadow-sm transition-all shrink-0"
            >
              <Heart className="w-3.5 h-3.5 fill-white" />
              <span>{info.paymentLinkLabel}</span>
            </Link>
          )
        )}
      </div>
    </div>
  );
}

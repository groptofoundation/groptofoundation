"use client";

import { ContentText } from "@/components/WebsiteContent";
import { useState } from "react";
import PublicLayout from "@/components/PublicLayout";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Search,
  XCircle,
  Award,
  ArrowRight,
} from "lucide-react";

export default function VerifyPage() {
  const [tokenInput, setTokenInput] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState("");

  const handleVerify = async () => {
    const queryToken = tokenInput.trim().toUpperCase();
    if (!queryToken) {
      setErrorMsg("Please enter a valid certificate token.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(queryToken)}`);
      const data = await res.json();

      if (!res.ok || !data.found) {
        setErrorMsg(data.error || "No certificate found for this token.");
      } else {
        const result = "/verify/" + encodeURIComponent(data.certificate.token);
        router.push(data.certificate.status === "ISSUED" ? result + "/print" : result);
      }
    } catch {
      setErrorMsg("Error verifying certificate. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100 text-brand-700 text-xs font-bold tracking-wide mb-3">
              <Award className="w-4 h-4 text-brand-500" />
              <span><ContentText field="verify.public-credential-verification-portal" fallback={"Public Credential Verification Portal"} /></span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              <ContentText field="verify.verify-volunteer-certificate" fallback={"Verify Volunteer Certificate"} />
            </h1>
            <p className="mt-2 text-sm text-gray-600 max-w-xl mx-auto">
              <ContentText field="verify.every-gropto-foundation-certificate-is-generated" fallback={"Every Gropto Foundation certificate is generated with a non-guessable cryptographic token. Enter the certificate token below to verify authenticity and active status."} />
            </p>
          </div>

          {/* Search Box */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xl shadow-brand-500/5 mb-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerify();
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  aria-label="Certificate number"
                  autoCapitalize="characters"
                  spellCheck={false}
                  required
                  placeholder="e.g. GRP-CRT-XXXX-XXXX"
                  className="w-full rounded-2xl border-gray-300 pl-11 pr-4 py-3.5 text-sm font-mono text-gray-900 focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50 uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm px-8 py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                {loading ? "Verifying..." : "Verify"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="bg-red-50 rounded-2xl p-6 border border-red-200 text-red-700 flex items-start gap-3 animate-in fade-in">
              <XCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm"><ContentText field="verify.certificate-verification-failed" fallback={"Certificate Verification Failed"} /></h3>
                <p className="text-xs text-red-600 mt-1">{errorMsg}</p>
                <p className="text-xs text-gray-500 mt-2">
                  <ContentText field="verify.please-check-the-spelling-of-your" fallback={"Please check the spelling of your token. Tokens follow the format"} />{" "}
                  <code className="font-mono font-semibold"><ContentText field="verify.grp-crt-xxxx-xxxx" fallback={"GRP-CRT-XXXX-XXXX"} /></code>.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </PublicLayout>
  );
}


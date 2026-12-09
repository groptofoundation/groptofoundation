"use client";

import { ContentText, useWebsiteContent } from "@/components/WebsiteContent";
import { useState } from "react";
import PublicLayout from "@/components/PublicLayout";
import { formatCurrency } from "@/lib/utils";
import {
  CalendarHeart,
  Cake,
  Heart,
  Utensils,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

export default function CelebratePage() {
  const content = useWebsiteContent();
  const packages = [
    {
      id: "pkg-1",
      title: "Sponsor 100 Hot Meals",
      price: 3500,
      icon: Utensils,
      color: "from-amber-500 to-orange-500",
      description: "Provide 100 freshly prepared, nutritious meals with seasonal fruit for slum children on your special day.",
    },
    {
      id: "pkg-2",
      title: "Sponsor 250 Festive Feasts",
      price: 8500,
      icon: Cake,
      color: "from-brand-500 to-brand-700",
      description: "Full celebratory lunch drive for 250 children and destitute elderlies, with personalized distribution banner.",
    },
    {
      id: "pkg-3",
      title: "Education Kits for 50 Students",
      price: 12500,
      icon: GraduationCap,
      color: "from-emerald-600 to-teal-700",
      description: "Distribute 50 school bags containing notebooks, geometry sets, storybooks, and water bottles in your name.",
    },
  ].map((pkg) => ({
    ...pkg,
    title: content[`celebrate.${pkg.id}.title`] ?? pkg.title,
    price: Number(content[`celebrate.${pkg.id}.price`] ?? pkg.price),
    description: content[`celebrate.${pkg.id}.description`] ?? pkg.description,
  }));

  const [selectedPackageId, setSelectedPackageId] = useState(packages[1].id);
  const selectedPackage = packages.find(({ id }) => id === selectedPackageId) ?? packages[1];
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    occasion: "Birthday",
    preferredDate: "",
    customMessage: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/forms/celebrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          packageChosen: selectedPackage.title,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit request");

      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="celebrate.meaningful-milestones" fallback={"Meaningful Milestones"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="celebrate.celebrate-with-us" fallback={"Celebrate With Us"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="celebrate.turn-your-birthdays-wedding-anniversaries-or" fallback={"Turn your birthdays, wedding anniversaries, or remembrance days into an occasion of joy for hundreds of underprivileged children. You receive photos and video updates from the drive!"} />
            </p>
          </div>

          {/* Package Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {packages.map((pkg) => {
              const IconComp = pkg.icon;
              const isSelected = selectedPackageId === pkg.id;
              return (
                <div
                  key={pkg.id}
                  onClick={() => setSelectedPackageId(pkg.id)}
                  className={`cursor-pointer rounded-3xl p-6 sm:p-8 border-2 transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? "border-brand-500 bg-white shadow-xl shadow-brand-500/10 scale-102"
                      : "border-gray-200 bg-white hover:border-gray-300 shadow-sm"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-4 right-4 bg-brand-500 text-white rounded-full p-1">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}

                  <div>
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${pkg.color} text-white flex items-center justify-center mb-5 shadow-md`}
                    >
                      <IconComp className="w-6 h-6" />
                    </div>
                    <h3 className="font-extrabold text-xl text-gray-900">{pkg.title}</h3>
                    <div className="mt-2 text-2xl font-black text-brand-500">
                      {formatCurrency(pkg.price)}
                    </div>
                    <p className="mt-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {pkg.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-500">
                    <span><ContentText field="celebrate.includes-photo-report" fallback={"Includes Photo Report"} /></span>
                    <span className={isSelected ? "text-brand-600 font-extrabold" : ""}>
                      {isSelected ? "Selected ✓" : "Click to select"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Booking Form */}
          <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-gray-200 shadow-xl shadow-brand-500/5">
            {submitted ? (
              <div className="text-center py-10 space-y-4 animate-in zoom-in-95">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-extrabold text-gray-900">
                  <ContentText field="celebrate.celebration-drive-booked" fallback={"Celebration Drive Booked!"} />
                </h2>
                <p className="text-sm text-gray-600 max-w-sm mx-auto">
                  <ContentText field="celebrate.thank-you-for-sharing-your-special" fallback={"Thank you for sharing your special milestone with Gropto Foundation. Our team will call you to coordinate the distribution slot, banners, and location logistics."} />
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-xs font-bold text-brand-600 hover:underline"
                >
                  <ContentText field="celebrate.book-another-occasion" fallback={"Book another occasion →"} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <CalendarHeart className="w-5 h-5 text-brand-500" />
                  <h3 className="text-xl font-extrabold text-gray-900">
                    <ContentText field="celebrate.reserve-your-celebration-date" fallback={"Reserve Your Celebration Date"} />
                  </h3>
                </div>

                <div className="text-xs text-brand-700 bg-brand-50 p-3 rounded-xl border border-brand-200 font-semibold">
                  <ContentText field="celebrate.selected-package" fallback={"Selected Package: "} />{selectedPackage.title}
                </div>

                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    <ContentText field="celebrate.your-full-name" fallback={"Your Full Name *"} />
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Shalini Mehra"
                    className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      <ContentText field="celebrate.email-address" fallback={"Email Address *"} />
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      <ContentText field="celebrate.phone-number" fallback={"Phone Number *"} />
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      <ContentText field="celebrate.occasion" fallback={"Occasion"} />
                    </label>
                    <select
                      value={formData.occasion}
                      onChange={(e) =>
                        setFormData({ ...formData, occasion: e.target.value })
                      }
                      className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                    >
                      <option value="Birthday"><ContentText field="celebrate.birthday" fallback={"Birthday"} /></option>
                      <option value="Wedding Anniversary"><ContentText field="celebrate.wedding-anniversary" fallback={"Wedding Anniversary"} /></option>
                      <option value="In Memory of a Loved One"><ContentText field="celebrate.remembrance-memorial" fallback={"Remembrance / Memorial"} /></option>
                      <option value="Job / Career Milestone"><ContentText field="celebrate.job-career-milestone" fallback={"Job / Career Milestone"} /></option>
                      <option value="Festive / Other"><ContentText field="celebrate.festive-other-occasion" fallback={"Festive / Other Occasion"} /></option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      <ContentText field="celebrate.preferred-date" fallback={"Preferred Date *"} />
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.preferredDate}
                      onChange={(e) =>
                        setFormData({ ...formData, preferredDate: e.target.value })
                      }
                      className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    <ContentText field="celebrate.special-message-distribution-city-preference" fallback={"Special Message / Distribution City Preference"} />
                  </label>
                  <textarea
                    rows={3}
                    value={formData.customMessage}
                    onChange={(e) =>
                      setFormData({ ...formData, customMessage: e.target.value })
                    }
                    placeholder="e.g. Please organize this in Delhi NCR for my daughter Rhea's 5th birthday..."
                    className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                  ></textarea>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? "Submitting..." : "Confirm Celebration Request"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}


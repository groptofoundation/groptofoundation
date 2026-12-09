"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  FolderKanban,
  MapPin,
  Star,
  Megaphone,
  Plus,
  ExternalLink,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  Search,
  Sparkles,
  Save,
  Share2,
  Image as ImageIcon,
  Video,
  HeartHandshake,
  Upload,
  Globe,
} from "lucide-react";
import type {
  SocialLinkItem,
  SocialPlatform,
  WorkMediaItem,
  MediaPlacement,
  DonationInfoConfig,
  ContactInfoConfig,
} from "@/lib/site-config";
import {
  DEFAULT_DONATION_INFO,
  DEFAULT_CONTACT_INFO,
} from "@/lib/site-config";

export default function AdminCmsPage() {
  const [activeTab, setActiveTab] = useState<
    | "programmes"
    | "locations"
    | "testimonials"
    | "announcement"
    | "social"
    | "media"
    | "donation"
  >("programmes");
  const [loading, setLoading] = useState(true);
  const [programmes, setProgrammes] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [announcementText, setAnnouncementText] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Social Links & Contact State
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfoConfig>(DEFAULT_CONTACT_INFO);
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [editingSocial, setEditingSocial] = useState<SocialLinkItem | null>(null);
  const [socialForm, setSocialForm] = useState<{
    platform: SocialPlatform;
    label: string;
    url: string;
    showInFooter: boolean;
    showInSocialRail: boolean;
    showInContact: boolean;
    isActive: boolean;
  }>({
    platform: "instagram",
    label: "",
    url: "",
    showInFooter: true,
    showInSocialRail: true,
    showInContact: true,
    isActive: true,
  });

  // Social Work Media (Photos & Videos) State
  const [workMedia, setWorkMedia] = useState<WorkMediaItem[]>([]);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [editingMedia, setEditingMedia] = useState<WorkMediaItem | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaForm, setMediaForm] = useState<{
    type: "image" | "video";
    url: string;
    title: string;
    caption: string;
    placements: MediaPlacement[];
    isActive: boolean;
  }>({
    type: "image",
    url: "",
    title: "",
    caption: "",
    placements: ["homepage"],
    isActive: true,
  });

  // Donation Info State
  const [donationInfo, setDonationInfo] = useState<DonationInfoConfig>(DEFAULT_DONATION_INFO);

  // Modals
  const [showProgModal, setShowProgModal] = useState(false);
  const [editingProg, setEditingProg] = useState<any>(null);
  const [progForm, setProgForm] = useState({
    title: "",
    category: "Education",
    tagline: "",
    description: "",
    image: "",
    status: "PUBLISHED",
  });

  const [showLocModal, setShowLocModal] = useState(false);
  const [editingLoc, setEditingLoc] = useState<any>(null);
  const [locForm, setLocForm] = useState({
    name: "",
    state: "",
    address: "",
    leadPerson: "",
    phone: "+91 98765 43210",
    email: "info@groptofoundation.org",
  });

  const [showTestimonialModal, setShowTestimonialModal] = useState(false);
  const [testimonialForm, setTestimonialForm] = useState({
    reviewerName: "",
    roleOrTitle: "Monthly Recurring Donor",
    reviewText: "",
    rating: 5,
    source: "Direct",
  });

  const loadCmsData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (data.programmes) setProgrammes(data.programmes);
      if (data.locations) setLocations(data.locations);
      if (data.testimonials) setTestimonials(data.testimonials);
      if (data.announcement) setAnnouncementText(data.announcement);
      if (Array.isArray(data.socialLinks)) setSocialLinks(data.socialLinks);
      if (Array.isArray(data.workMedia)) setWorkMedia(data.workMedia);
      if (data.donationInfo) setDonationInfo(data.donationInfo);
      if (data.contactInfo) setContactInfo(data.contactInfo);
    } catch (err) {
      console.error("Error loading CMS data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "programmes" || tab === "locations" || tab === "testimonials" ||
        tab === "announcement" || tab === "social" || tab === "media" || tab === "donation") {
      setActiveTab(tab);
    }
    loadCmsData();
  }, []);

  const showToast = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Social Links Handlers
  const persistSocialLinks = async (nextLinks: SocialLinkItem[]) => {
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "SOCIAL_LINKS", data: nextLinks }),
    });
    if (!res.ok) throw new Error("Failed to save social links");
    setSocialLinks(nextLinks);
    showToast();
  };

  const handleSaveSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const nextLinks = editingSocial
        ? socialLinks.map((item) =>
            item.id === editingSocial.id ? { ...socialForm, id: editingSocial.id } : item
          )
        : [...socialLinks, { ...socialForm, id: `soc-${Date.now()}` }];
      await persistSocialLinks(nextLinks);
      setShowSocialModal(false);
      setEditingSocial(null);
    } catch {
      alert("Error saving social link");
    }
  };

  const handleDeleteSocial = async (id: string) => {
    if (!confirm("Remove this social media link?")) return;
    try {
      await persistSocialLinks(socialLinks.filter((s) => s.id !== id));
    } catch {
      alert("Error removing social link");
    }
  };

  const handleToggleSocialActive = async (item: SocialLinkItem) => {
    try {
      await persistSocialLinks(
        socialLinks.map((s) => (s.id === item.id ? { ...s, isActive: !s.isActive } : s))
      );
    } catch {
      alert("Failed to update status");
    }
  };

  const handleSaveContactInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "CONTACT_INFO", data: contactInfo }),
      });
      if (res.ok) showToast();
    } catch {
      alert("Failed to save contact info");
    }
  };

  // Media Upload & CRUD Handlers
  const persistWorkMedia = async (nextMedia: WorkMediaItem[]) => {
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "WORK_MEDIA", data: nextMedia }),
    });
    if (!res.ok) throw new Error("Failed to save media");
    setWorkMedia(nextMedia);
    showToast();
  };

  const handleMediaFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Upload failed");
        return;
      }
      setMediaForm((prev) => ({
        ...prev,
        url: data.url,
        type: data.type === "video" ? "video" : "image",
      }));
    } catch {
      alert("Error uploading file");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaForm.url) {
      alert("Please upload a photo/video or enter a valid media URL.");
      return;
    }
    try {
      const nextMedia = editingMedia
        ? workMedia.map((m) =>
            m.id === editingMedia.id ? { ...mediaForm, id: editingMedia.id } : m
          )
        : [{ ...mediaForm, id: `media-${Date.now()}` }, ...workMedia];
      await persistWorkMedia(nextMedia);
      setShowMediaModal(false);
      setEditingMedia(null);
    } catch {
      alert("Error saving media item");
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!confirm("Remove this photo/video from the website?")) return;
    try {
      await persistWorkMedia(workMedia.filter((m) => m.id !== id));
    } catch {
      alert("Error deleting media");
    }
  };

  const handleToggleMediaActive = async (item: WorkMediaItem) => {
    try {
      await persistWorkMedia(
        workMedia.map((m) => (m.id === item.id ? { ...m, isActive: !m.isActive } : m))
      );
    } catch {
      alert("Failed to update media status");
    }
  };

  const toggleMediaPlacement = (placement: MediaPlacement) => {
    setMediaForm((prev) => {
      const exists = prev.placements.includes(placement);
      return {
        ...prev,
        placements: exists
          ? prev.placements.filter((p) => p !== placement)
          : [...prev.placements, placement],
      };
    });
  };

  // Donation Info Handler
  const handleSaveDonationInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "DONATION_INFO", data: donationInfo }),
      });
      if (res.ok) showToast();
    } catch {
      alert("Failed to save donation info");
    }
  };

  // Save Announcement
  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ANNOUNCEMENT",
          data: { text: announcementText },
        }),
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch {
      alert("Failed to save announcement");
    }
  };

  // Programme Actions
  const handleSaveProgramme = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProg) {
        await fetch("/api/admin/cms", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "PROGRAMME",
            id: editingProg.id,
            data: progForm,
          }),
        });
      } else {
        await fetch("/api/admin/cms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "PROGRAMME",
            data: progForm,
          }),
        });
      }
      setShowProgModal(false);
      setEditingProg(null);
      setProgForm({
        title: "",
        category: "Education",
        tagline: "",
        description: "",
        image: "",
        status: "PUBLISHED",
      });
      loadCmsData();
    } catch {
      alert("Error saving programme");
    }
  };

  const handleDeleteProgramme = async (id: string) => {
    if (!confirm("Are you sure you want to delete this programme?")) return;
    try {
      await fetch(`/api/admin/cms?type=PROGRAMME&id=${id}`, { method: "DELETE" });
      loadCmsData();
    } catch {
      alert("Error deleting programme");
    }
  };

  const handleToggleProgrammeStatus = async (prog: any) => {
    const newStatus = prog.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "PROGRAMME",
          id: prog.id,
          data: { ...prog, status: newStatus },
        }),
      });
      loadCmsData();
    } catch {
      alert("Failed to toggle status");
    }
  };

  // Location Actions
  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLoc) {
        await fetch("/api/admin/cms", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "LOCATION",
            id: editingLoc.id,
            data: locForm,
          }),
        });
      } else {
        await fetch("/api/admin/cms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "LOCATION",
            data: locForm,
          }),
        });
      }
      setShowLocModal(false);
      setEditingLoc(null);
      setLocForm({
        name: "",
        state: "",
        address: "",
        leadPerson: "",
        phone: "+91 98765 43210",
        email: "info@groptofoundation.org",
      });
      loadCmsData();
    } catch {
      alert("Error saving location");
    }
  };

  const handleDeleteLocation = async (id: string) => {
    if (!confirm("Are you sure you want to delete this city chapter?")) return;
    try {
      await fetch(`/api/admin/cms?type=LOCATION&id=${id}`, { method: "DELETE" });
      loadCmsData();
    } catch {
      alert("Error deleting city chapter");
    }
  };

  // Testimonial Actions
  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "TESTIMONIAL",
          data: testimonialForm,
        }),
      });
      setShowTestimonialModal(false);
      setTestimonialForm({
        reviewerName: "",
        roleOrTitle: "Monthly Recurring Donor",
        reviewText: "",
        rating: 5,
        source: "Direct",
      });
      loadCmsData();
    } catch {
      alert("Error adding testimonial");
    }
  };

  const handleToggleTestimonial = async (t: any) => {
    try {
      await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "TESTIMONIAL",
          id: t.id,
          data: { ...t, isApproved: !t.isApproved },
        }),
      });
      loadCmsData();
    } catch {
      alert("Error updating testimonial");
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm("Are you sure you want to delete this testimonial?")) return;
    try {
      await fetch(`/api/admin/cms?type=TESTIMONIAL&id=${id}`, { method: "DELETE" });
      loadCmsData();
    } catch {
      alert("Error deleting testimonial");
    }
  };

  return (
    <div className="min-h-full flex flex-col bg-white text-gray-900">
      {/* Sticky Top Header with Title, Actions & Constant Tab Buttons */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 sm:px-10 pt-6 pb-3 space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase font-extrabold tracking-wider text-[#EB5425]">
              Website Content Management System (PRD Section 8)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-0.5">
              CMS & Public Pages
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Manage live focus programmes, city chapters, verified testimonials, and top announcements
            </p>
          </div>

          {/* Action Button depending on tab */}
          <div className="flex items-center gap-3">
            {activeTab === "programmes" && (
              <button
                onClick={() => {
                  setEditingProg(null);
                  setProgForm({
                    title: "",
                    category: "Education",
                    tagline: "",
                    description: "",
                    image: "",
                    status: "PUBLISHED",
                  });
                  setShowProgModal(true);
                }}
                className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Programme</span>
              </button>
            )}

            {activeTab === "locations" && (
              <button
                onClick={() => {
                  setEditingLoc(null);
                  setLocForm({
                    name: "",
                    state: "",
                    address: "",
                    leadPerson: "",
                    phone: "+91 98765 43210",
                    email: "info@groptofoundation.org",
                  });
                  setShowLocModal(true);
                }}
                className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add City Chapter</span>
              </button>
            )}

            {activeTab === "testimonials" && (
              <button
                onClick={() => setShowTestimonialModal(true)}
                className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Testimonial</span>
              </button>
            )}

            {activeTab === "social" && (
              <button
                onClick={() => {
                  setEditingSocial(null);
                  setSocialForm({
                    platform: "instagram",
                    label: "",
                    url: "",
                    showInFooter: true,
                    showInSocialRail: true,
                    showInContact: true,
                    isActive: true,
                  });
                  setShowSocialModal(true);
                }}
                className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Social Link</span>
              </button>
            )}

            {activeTab === "media" && (
              <button
                onClick={() => {
                  setEditingMedia(null);
                  setMediaForm({
                    type: "image",
                    url: "",
                    title: "",
                    caption: "",
                    placements: ["homepage"],
                    isActive: true,
                  });
                  setShowMediaModal(true);
                }}
                className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo / Video</span>
              </button>
            )}

            {saveSuccess && (
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Saved live!</span>
              </span>
            )}
          </div>
        </div>

        {/* Constant / Sticky Tab Navigation Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab("programmes")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "programmes"
                ? "bg-[#EB5425] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Focus Programmes ({programmes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("locations")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "locations"
                ? "bg-[#EB5425] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>City Chapters ({locations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("testimonials")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "testimonials"
                ? "bg-[#EB5425] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Testimonials ({testimonials.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("social")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "social"
                ? "bg-[#EB5425] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Social Links &amp; Contact ({socialLinks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("media")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "media"
                ? "bg-[#EB5425] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Photos &amp; Videos ({workMedia.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("donation")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "donation"
                ? "bg-[#EB5425] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Donation Info &amp; Links</span>
          </button>

          <button
            onClick={() => setActiveTab("announcement")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "announcement"
                ? "bg-[#EB5425] text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Live Runner Marquee</span>
          </button>
        </div>
      </header>

      {/* Scrollable Page Content Section */}
      <div className="flex-1 px-6 sm:px-10 py-6 max-w-7xl w-full mx-auto space-y-6">

      {/* TAB CONTENT 1: Focus Programmes */}
      {activeTab === "programmes" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-800">
              Active Focus Programmes & Strategic Pillars
            </h2>
            <span className="text-xs text-gray-500">
              Total {programmes.length} published programs live on public website
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {programmes.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-orange-200 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-50 text-[#EB5425] border border-orange-200">
                      {p.category}
                    </span>
                    <button
                      onClick={() => handleToggleProgrammeStatus(p)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.status === "PUBLISHED"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-gray-100 text-gray-600 border border-gray-200"
                      }`}
                    >
                      {p.status}
                    </button>
                  </div>

                  <h3 className="font-extrabold text-sm text-gray-900 mt-3 line-clamp-1">
                    {p.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                    {p.description || "Holistic grassroots intervention designed to create sustainable societal impact."}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <Link
                    href={`/programmes/${p.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-600 hover:text-[#EB5425]"
                  >
                    <span>Public View</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditingProg(p);
                        setProgForm({
                          title: p.title,
                          category: p.category,
                          tagline: p.tagline || "",
                          description: p.description || "",
                          image: p.image || "",
                          status: p.status,
                        });
                        setShowProgModal(true);
                      }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-[#EB5425] hover:bg-orange-50 transition-colors"
                      title="Edit Programme"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteProgramme(p.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete Programme"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: City Chapters */}
      {activeTab === "locations" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-800">
              Regional City Chapters & Hubs
            </h2>
            <span className="text-xs text-gray-500">
              Direct field hubs across Delhi NCR, Mumbai, Bengaluru, Lucknow & Jaipur
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-700">
                <thead className="text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-5">Chapter Name</th>
                    <th className="py-3 px-5">State</th>
                    <th className="py-3 px-5">Coordinator / Lead</th>
                    <th className="py-3 px-5">Address</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {locations.map((loc) => (
                    <tr key={loc.id} className="hover:bg-orange-50/30 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-gray-900 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#EB5425]" />
                        <span>{loc.name}</span>
                      </td>
                      <td className="py-3.5 px-5 text-gray-600">{loc.state}</td>
                      <td className="py-3.5 px-5 font-semibold text-gray-800">
                        {loc.leadPerson || "Assigned Coordinator"}
                      </td>
                      <td className="py-3.5 px-5 text-gray-500 text-[11px] max-w-xs truncate">
                        {loc.address}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {loc.isActive ? "ACTIVE HUB" : "INACTIVE"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/locations/${loc.slug}`}
                            target="_blank"
                            className="p-1 text-gray-400 hover:text-[#EB5425]"
                            title="View Public City Page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => {
                              setEditingLoc(loc);
                              setLocForm({
                                name: loc.name,
                                state: loc.state,
                                address: loc.address,
                                leadPerson: loc.leadPerson || "",
                                phone: loc.phone || "",
                                email: loc.email || "",
                              });
                              setShowLocModal(true);
                            }}
                            className="p-1 text-gray-400 hover:text-gray-700"
                            title="Edit Chapter"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteLocation(loc.id)}
                            className="p-1 text-gray-400 hover:text-red-600"
                            title="Delete Chapter"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: Testimonials */}
      {activeTab === "testimonials" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-800">
              Verified Donor & Partner Testimonials
            </h2>
            <span className="text-xs text-gray-500">
              Showcased on Homepage and Public Trust Strip
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:border-orange-200 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-400">
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <button
                      onClick={() => handleToggleTestimonial(t)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        t.isApproved
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-gray-100 text-gray-600 border border-gray-200"
                      }`}
                    >
                      {t.isApproved ? "APPROVED" : "PENDING"}
                    </button>
                  </div>
                  <p className="text-xs text-gray-600 italic mt-3 line-clamp-3">
                    "{t.reviewText}"
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-gray-900">{t.reviewerName}</div>
                    <div className="text-[10px] text-[#EB5425] font-semibold">{t.roleOrTitle}</div>
                  </div>
                  <button
                    onClick={() => handleDeleteTestimonial(t.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: Top Runner Marquee */}
      {activeTab === "announcement" && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-bold text-gray-800">
                Top Runner Marquee Ticker
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                This message scrolls continuously at the top of every public page, announcing immediate campaigns, tax benefits, and disaster appeals.
              </p>
            </div>

            <form onSubmit={handleSaveAnnouncement} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Live Marquee Content Text *
                </label>
                <textarea
                  rows={3}
                  required
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 p-3 text-xs text-gray-900 focus:border-[#EB5425] focus:ring-[#EB5425]"
                  placeholder="e.g. 100% Tax Exemption under Section 80G • Real-Time Field Audit Verified • Over 25,000+ Lives Impacted"
                />
              </div>

              {/* Live Preview Box */}
              <div className="p-3 bg-orange-50/70 border border-orange-200/80 rounded-xl space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#EB5425]">
                  Public Top-Bar Preview
                </div>
                <div className="text-xs font-semibold text-gray-800 truncate">
                  ⚡ {announcementText || "No active announcement ticker"}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Live Marquee</span>
                </button>

                {saveSuccess && (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Saved & published live!</span>
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: Social Links & Contact */}
      {activeTab === "social" && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-800">
                  Managed Social Media Links
                </h2>
                <p className="text-xs text-gray-500">
                  Add, edit, remove, and choose where each social link appears across the website.
                </p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-700">
                  <thead className="text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-5">Platform &amp; Label</th>
                      <th className="py-3 px-5">URL</th>
                      <th className="py-3 px-5">Where It Appears</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {socialLinks.map((item) => (
                      <tr key={item.id} className="hover:bg-orange-50/20">
                        <td className="py-3.5 px-5">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-orange-50 text-[#EB5425] border border-orange-200 mr-2">
                            {item.platform}
                          </span>
                          <span className="font-bold text-gray-900">{item.label}</span>
                        </td>
                        <td className="py-3.5 px-5 max-w-xs truncate">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline font-mono text-[11px]"
                          >
                            {item.url}
                          </a>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex flex-wrap gap-1">
                            {item.showInFooter && (
                              <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-bold">
                                Footer
                              </span>
                            )}
                            {item.showInSocialRail && (
                              <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-bold">
                                Social Rail
                              </span>
                            )}
                            {item.showInContact && (
                              <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-bold">
                                Contact Page
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <button
                            onClick={() => handleToggleSocialActive(item)}
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              item.isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-gray-100 text-gray-600 border border-gray-200"
                            }`}
                          >
                            {item.isActive ? "ACTIVE" : "HIDDEN"}
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingSocial(item);
                                setSocialForm({
                                  platform: item.platform,
                                  label: item.label,
                                  url: item.url,
                                  showInFooter: item.showInFooter,
                                  showInSocialRail: item.showInSocialRail,
                                  showInContact: item.showInContact,
                                  isActive: item.isActive,
                                });
                                setShowSocialModal(true);
                              }}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-[#EB5425] hover:bg-orange-50"
                              title="Edit Link"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteSocial(item.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                              title="Remove Link"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Official Contact Details Card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-bold text-gray-800">
                Official Contact Details (Footer &amp; Contact Page)
              </h2>
              <p className="text-xs text-gray-500">
                Registered office address, helpline/WhatsApp number, and contact email displayed across the site.
              </p>
            </div>

            <form onSubmit={handleSaveContactInfo} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">Phone / WhatsApp Number *</label>
                <input
                  type="text"
                  required
                  value={contactInfo.phone}
                  onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Official Email *</label>
                <input
                  type="email"
                  required
                  value={contactInfo.email}
                  onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-gray-700 font-bold mb-1">Registered Office Address *</label>
                <input
                  type="text"
                  required
                  value={contactInfo.officeAddress}
                  onChange={(e) =>
                    setContactInfo({ ...contactInfo, officeAddress: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Contact Details</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB CONTENT 6: Social Work Photos & Videos */}
      {activeTab === "media" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-800">
                Social Work Photos &amp; Videos
              </h2>
              <p className="text-xs text-gray-500">
                Upload, replace, edit captions, remove media, and choose which pages display them.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {workMedia.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 bg-gray-100">
                    {item.type === "video" ? (
                      <video
                        src={item.url}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={item.title || "Social work"}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/95 text-[10px] font-bold uppercase text-gray-800 border border-gray-200 flex items-center gap-1">
                      {item.type === "video" ? (
                        <Video className="w-3 h-3 text-[#EB5425]" />
                      ) : (
                        <ImageIcon className="w-3 h-3 text-[#EB5425]" />
                      )}
                      <span>{item.type}</span>
                    </span>
                    <button
                      onClick={() => handleToggleMediaActive(item)}
                      className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-gray-100 text-gray-600 border border-gray-200"
                      }`}
                    >
                      {item.isActive ? "ACTIVE" : "HIDDEN"}
                    </button>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="font-extrabold text-sm text-gray-900">
                      {item.title || "Untitled Media"}
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-3">{item.caption}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {(item.placements || []).map((pl) => (
                        <span
                          key={pl}
                          className="px-2 py-0.5 rounded bg-orange-50 text-[#EB5425] border border-orange-200 text-[10px] font-bold uppercase"
                        >
                          {pl}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setEditingMedia(item);
                      setMediaForm({
                        type: item.type,
                        url: item.url,
                        title: item.title,
                        caption: item.caption,
                        placements: item.placements || ["homepage"],
                        isActive: item.isActive,
                      });
                      setShowMediaModal(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#EB5425] hover:underline"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Replace / Edit</span>
                  </button>

                  <button
                    onClick={() => handleDeleteMedia(item.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                    title="Remove Media"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 7: Donation Info & Links */}
      {activeTab === "donation" && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-bold text-gray-800">
              Donation Instructions, Payment Details &amp; Placement
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Update bank/UPI details, contribution instructions, and choose which pages display this card.
            </p>
          </div>

          <form onSubmit={handleSaveDonationInfo} className="space-y-5 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-gray-700 font-bold mb-1">Section Headline *</label>
                <input
                  type="text"
                  required
                  value={donationInfo.headline}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, headline: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-gray-700 font-bold mb-1">
                  Donation Instructions &amp; Guidance *
                </label>
                <textarea
                  rows={3}
                  required
                  value={donationInfo.instructions}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, instructions: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Account Holder Name</label>
                <input
                  type="text"
                  value={donationInfo.accountName}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, accountName: e.target.value })
                  }
                  placeholder="Gropto Foundation"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Bank Name</label>
                <input
                  type="text"
                  value={donationInfo.bankName}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, bankName: e.target.value })
                  }
                  placeholder="e.g. State Bank of India"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Account Number</label>
                <input
                  type="text"
                  value={donationInfo.accountNumber}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, accountNumber: e.target.value })
                  }
                  placeholder="Account number"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900 font-mono"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">IFSC Code</label>
                <input
                  type="text"
                  value={donationInfo.ifscCode}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, ifscCode: e.target.value })
                  }
                  placeholder="e.g. SBIN0001234"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900 font-mono"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Tax / Compliance Note</label>
                <input
                  type="text"
                  value={donationInfo.taxNote}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, taxNote: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Payment Button Label</label>
                <input
                  type="text"
                  value={donationInfo.paymentLinkLabel}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, paymentLinkLabel: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div>
                <label htmlFor="donation-payment-link" className="block text-gray-700 font-bold mb-1">Hosted Payment Link</label>
                <input
                  id="donation-payment-link"
                  type="text"
                  value={donationInfo.paymentLinkUrl}
                  onChange={(e) =>
                    setDonationInfo({ ...donationInfo, paymentLinkUrl: e.target.value })
                  }
                  placeholder="Paste your Razorpay payment link"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900 font-mono"
                />
                <p className="mt-1.5 text-xs text-gray-500">An HTTPS link enables the payment button on the Donate page.</p>
              </div>
            </div>

            {/* Placement Checkboxes */}
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2.5">
              <div className="font-bold text-gray-900">
                Choose Where Donation Details Appear
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { key: "showOnDonatePage", label: "Donate Page (/donate)" },
                  { key: "showOnHomepage", label: "Homepage (/)" },
                  { key: "showInFooter", label: "Website Footer" },
                  { key: "showOnContactPage", label: "Contact Page (/contact)" },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center gap-2 bg-white p-3 rounded-xl border border-gray-200 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(
                        donationInfo.placements[
                          opt.key as keyof typeof donationInfo.placements
                        ]
                      )}
                      onChange={(e) =>
                        setDonationInfo({
                          ...donationInfo,
                          placements: {
                            ...donationInfo.placements,
                            [opt.key]: e.target.checked,
                          },
                        })
                      }
                      className="rounded text-[#EB5425] focus:ring-[#EB5425]"
                    />
                    <span className="font-semibold text-gray-800">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Donation Information</span>
            </button>
          </form>
        </div>
      )}

      {/* Programme Modal */}
      {showProgModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-200 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {editingProg ? "Edit Programme Details" : "Create New Focus Programme"}
              </h3>
              <button
                onClick={() => setShowProgModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProgramme} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">Programme Title *</label>
                <input
                  type="text"
                  required
                  value={progForm.title}
                  onChange={(e) => setProgForm({ ...progForm, title: e.target.value })}
                  placeholder="e.g. Mission Poshan: Zero Hunger"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Category *</label>
                  <select
                    value={progForm.category}
                    onChange={(e) => setProgForm({ ...progForm, category: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                  >
                    <option value="Education">Education</option>
                    <option value="Nutrition">Nutrition</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Livelihood">Livelihood</option>
                    <option value="Disaster Relief">Disaster Relief</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Status</label>
                  <select
                    value={progForm.status}
                    onChange={(e) => setProgForm({ ...progForm, status: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                  >
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Tagline</label>
                <input
                  type="text"
                  value={progForm.tagline}
                  onChange={(e) => setProgForm({ ...progForm, tagline: e.target.value })}
                  placeholder="e.g. Nourishing communities with daily wholesome meals"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={progForm.description}
                  onChange={(e) => setProgForm({ ...progForm, description: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                  placeholder="Overview of this intervention and beneficiaries targeted..."
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProgModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#EB5425] hover:bg-[#d44317] text-white font-bold px-5 py-2 rounded-xl shadow-sm"
                >
                  Save Programme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* City Chapter Modal */}
      {showLocModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-200 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {editingLoc ? "Edit City Chapter" : "Add New City Chapter"}
              </h3>
              <button
                onClick={() => setShowLocModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLocation} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">City Hub Name *</label>
                  <input
                    type="text"
                    required
                    value={locForm.name}
                    onChange={(e) => setLocForm({ ...locForm, name: e.target.value })}
                    placeholder="e.g. Pune Hub"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={locForm.state}
                    onChange={(e) => setLocForm({ ...locForm, state: e.target.value })}
                    placeholder="e.g. Maharashtra"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Lead Coordinator</label>
                <input
                  type="text"
                  value={locForm.leadPerson}
                  onChange={(e) => setLocForm({ ...locForm, leadPerson: e.target.value })}
                  placeholder="e.g. Dr. Ramesh Sharma"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Office Address *</label>
                <textarea
                  rows={2}
                  required
                  value={locForm.address}
                  onChange={(e) => setLocForm({ ...locForm, address: e.target.value })}
                  placeholder="Field office street address..."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowLocModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#EB5425] hover:bg-[#d44317] text-white font-bold px-5 py-2 rounded-xl shadow-sm"
                >
                  Save City Hub
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Testimonial Modal */}
      {showTestimonialModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-200 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                Add Verified Testimonial
              </h3>
              <button
                onClick={() => setShowTestimonialModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTestimonial} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">Reviewer Name *</label>
                <input
                  type="text"
                  required
                  value={testimonialForm.reviewerName}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, reviewerName: e.target.value })
                  }
                  placeholder="e.g. Ananya Sen"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Role / Designation *</label>
                <input
                  type="text"
                  required
                  value={testimonialForm.roleOrTitle}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, roleOrTitle: e.target.value })
                  }
                  placeholder="e.g. Monthly Donor / Volunteer / CSR Partner"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Review Text *</label>
                <textarea
                  rows={3}
                  required
                  value={testimonialForm.reviewText}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, reviewText: e.target.value })
                  }
                  placeholder="Words from the reviewer..."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowTestimonialModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#EB5425] hover:bg-[#d44317] text-white font-bold px-5 py-2 rounded-xl shadow-sm"
                >
                  Add Testimonial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Social Link Modal */}
      {showSocialModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-200 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {editingSocial ? "Edit Social Media Link" : "Add Social Media Link"}
              </h3>
              <button
                onClick={() => setShowSocialModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSocial} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Platform *</label>
                  <select
                    value={socialForm.platform}
                    onChange={(e) =>
                      setSocialForm({ ...socialForm, platform: e.target.value as SocialPlatform })
                    }
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="youtube">YouTube</option>
                    <option value="x">X (Twitter)</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">Display Label *</label>
                  <input
                    type="text"
                    required
                    value={socialForm.label}
                    onChange={(e) => setSocialForm({ ...socialForm, label: e.target.value })}
                    placeholder="e.g. Instagram (@gropto.officials)"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">URL *</label>
                <input
                  type="url"
                  required
                  value={socialForm.url}
                  onChange={(e) => setSocialForm({ ...socialForm, url: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900 font-mono"
                />
              </div>

              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <div className="font-bold text-gray-800">Where should this link appear?</div>
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={socialForm.showInFooter}
                      onChange={(e) =>
                        setSocialForm({ ...socialForm, showInFooter: e.target.checked })
                      }
                      className="rounded text-[#EB5425]"
                    />
                    <span>Footer</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={socialForm.showInSocialRail}
                      onChange={(e) =>
                        setSocialForm({ ...socialForm, showInSocialRail: e.target.checked })
                      }
                      className="rounded text-[#EB5425]"
                    />
                    <span>Floating Social Rail</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={socialForm.showInContact}
                      onChange={(e) =>
                        setSocialForm({ ...socialForm, showInContact: e.target.checked })
                      }
                      className="rounded text-[#EB5425]"
                    />
                    <span>Contact Page</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSocialModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#EB5425] hover:bg-[#d44317] text-white font-bold px-5 py-2 rounded-xl shadow-sm"
                >
                  Save Social Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload / Edit Photo or Video Modal */}
      {showMediaModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-gray-200 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {editingMedia ? "Replace / Edit Social Work Media" : "Upload Photo or Video"}
              </h3>
              <button
                onClick={() => setShowMediaModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMedia} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  {editingMedia ? "Replace File (Photo or Video)" : "Upload Photo or Video File"}
                </label>
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm,video/quicktime"
                  onChange={handleMediaFileUpload}
                  className="w-full rounded-xl border border-gray-200 p-2 text-xs text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-orange-50 file:text-[#EB5425] file:font-bold"
                />
                {uploadingMedia && (
                  <div className="text-[11px] text-[#EB5425] font-semibold mt-1">
                    Uploading media file...
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Media Type</label>
                  <select
                    value={mediaForm.type}
                    onChange={(e) =>
                      setMediaForm({ ...mediaForm, type: e.target.value as "image" | "video" })
                    }
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  >
                    <option value="image">Photo</option>
                    <option value="video">Video</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-gray-700 font-bold mb-1">Media URL *</label>
                  <input
                    type="text"
                    required
                    value={mediaForm.url}
                    onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })}
                    placeholder="Auto-filled after upload or paste URL"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={mediaForm.title}
                  onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
                  placeholder="e.g. Winter Relief Drive"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Caption *</label>
                <textarea
                  rows={2}
                  required
                  value={mediaForm.caption}
                  onChange={(e) => setMediaForm({ ...mediaForm, caption: e.target.value })}
                  placeholder="Describe the social work shown in this photo or video..."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                />
              </div>

              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <div className="font-bold text-gray-800">
                  Choose Where This Media Appears
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: "homepage", label: "Homepage (/)" },
                      { key: "about", label: "About Page (/about)" },
                      { key: "programmes", label: "Programmes (/programmes)" },
                      { key: "donate", label: "Donate Page (/donate)" },
                    ] as const
                  ).map((pl) => (
                    <label key={pl.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mediaForm.placements.includes(pl.key)}
                        onChange={() => toggleMediaPlacement(pl.key)}
                        className="rounded text-[#EB5425]"
                      />
                      <span>{pl.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowMediaModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingMedia}
                  className="bg-[#EB5425] hover:bg-[#d44317] disabled:opacity-60 text-white font-bold px-5 py-2 rounded-xl shadow-sm"
                >
                  {editingMedia ? "Save Changes" : "Add Media"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

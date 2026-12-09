"use client";

import { useState, useEffect } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import LeadDetails, { type Lead } from "./LeadDetails";
import {
  Users2,
  Kanban,
  ListFilter,
  Plus,
  ArrowRight,
  Phone,
  Mail,
  Calendar,
  Clock,
  Sparkles,
  Building2,
  CheckCircle2,
} from "lucide-react";

export default function AdminCrmPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"KANBAN" | "CONTACTS">("KANBAN");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const selectedLead = leads.find(({ id }) => id === selectedLeadId);

  const stages = [
    "NEW",
    "ASSIGNED",
    "CONTACTED",
    "QUALIFIED",
    "PROPOSAL",
    "CONVERTED",
    "CLOSED_LOST",
  ];

  const loadData = () => {
    setLoading(true);
    fetch("/api/admin/crm")
      .then((res) => res.json())
      .then((data) => {
        if (data.leads) setLeads(data.leads);
        if (data.contacts) setContacts(data.contacts);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMoveStage = async (leadId: string, newStage: string) => {
    try {
      const res = await fetch("/api/admin/crm", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, stage: newStage }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, stage: newStage } : l))
        );
      }
    } catch {
      alert("Failed to update stage");
    }
  };

  return (
    <div className="min-h-full flex flex-col bg-white text-gray-900">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 sm:px-10 pt-6 pb-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-7xl mx-auto w-full">
          <div>
            <div className="text-xs uppercase font-extrabold tracking-wider text-[#EB5425]">
              Donor, Volunteer & CSR Relations
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-0.5">
              CRM & Lead Pipeline
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Unified Contact 360° • Multi-stage Kanban • Automated activity timeline
            </p>
          </div>

          {/* View Switcher - Constant at top */}
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode("KANBAN")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                viewMode === "KANBAN"
                  ? "bg-[#EB5425] text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban Pipeline</span>
            </button>
            <button
              onClick={() => setViewMode("CONTACTS")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                viewMode === "CONTACTS"
                  ? "bg-[#EB5425] text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Users2 className="w-3.5 h-3.5" />
              <span>Contacts 360° ({contacts.length})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Page Content */}
      <div className="flex-1 px-6 sm:px-10 py-6 max-w-7xl w-full mx-auto space-y-6">

      {/* KANBAN VIEW */}
      {viewMode === "KANBAN" && (
        <div className="grid grid-cols-1 gap-4 pb-6 md:grid-cols-2 lg:grid-flow-col lg:grid-cols-none lg:auto-cols-[240px] lg:overflow-x-auto">
          {stages.map((stage) => {
            const stageLeads = leads.filter((l) => l.stage === stage);
            return (
              <div
                key={stage}
                className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex flex-col justify-between min-w-[220px]"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-3">
                    <span className="text-[11px] font-extrabold text-gray-700 uppercase tracking-wider">
                      {stage}
                    </span>
                    <span className="text-xs font-bold bg-white text-[#EB5425] border border-orange-200 px-2 py-0.5 rounded-full shadow-2xs">
                      {stageLeads.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="bg-white border border-gray-200 hover:border-orange-200 rounded-xl p-3.5 space-y-2 shadow-sm transition-all"
                      >
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          onClick={() => setSelectedLeadId(lead.id)}
                          className="block w-full rounded-md text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
                        >
                          <span className="flex items-start justify-between gap-2 text-xs font-bold leading-snug text-gray-900">
                            <span className="min-w-0 break-words">{lead.title}</span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                          </span>
                          <span className="mt-2 block text-[11px] text-gray-500">
                            {lead.contact?.name} · {lead.contact?.organization || lead.source}
                          </span>
                          {lead.estimatedValue !== null && (
                            <span className="mt-2 block text-xs font-extrabold text-emerald-600">
                              {formatCurrency(lead.estimatedValue)}
                            </span>
                          )}
                        </button>

                        {/* Quick Move Select */}
                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                          <span className="text-[10px] text-gray-400">Stage:</span>
                          <select
                            value={lead.stage}
                            onChange={(e) => handleMoveStage(lead.id, e.target.value)}
                            className="bg-gray-50 border border-gray-200 text-[10px] font-bold text-gray-700 rounded px-1.5 py-0.5"
                          >
                            {stages.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CONTACTS 360° VIEW */}
      {viewMode === "CONTACTS" && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-700">
              <thead className="text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="py-3 px-5">Contact Name</th>
                  <th className="py-3 px-5">Email & Phone</th>
                  <th className="py-3 px-5">Organization</th>
                  <th className="py-3 px-5">Type</th>
                  <th className="py-3 px-5">Donations Total</th>
                  <th className="py-3 px-5">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {contacts.map((c) => {
                  const totalGifts = c.donations?.reduce(
                    (acc: number, d: any) => acc + (d.status === "SUCCESSFUL" ? d.amount : 0),
                    0
                  );
                  return (
                    <tr key={c.id} className="hover:bg-orange-50/20">
                      <td className="py-3.5 px-5 font-bold text-gray-900">{c.name}</td>
                      <td className="py-3.5 px-5 text-gray-500">
                        <div>{c.email}</div>
                        <div className="text-[10px] text-gray-400">{c.phone || "—"}</div>
                      </td>
                      <td className="py-3.5 px-5 text-gray-700">
                        {c.organization || "Individual"}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="px-2 py-0.5 rounded-md bg-orange-50 text-[#EB5425] border border-orange-200 text-[10px] font-bold">
                          {c.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-bold text-emerald-600">
                        {formatCurrency(totalGifts || 0)}
                      </td>
                      <td className="py-3.5 px-5 text-gray-400 text-[11px]">
                        {formatDate(c.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </div>
      {selectedLead && <LeadDetails lead={selectedLead} onClose={() => setSelectedLeadId(null)} />}
    </div>
  );
}

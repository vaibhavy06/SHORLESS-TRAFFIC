"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Phone,
  ShieldCheck,
  Clock,
  FileText,
  Navigation,
  Info,
} from "lucide-react";
import { TrafficPoliceIllustration } from "@/components/illustrations/TrafficPoliceIllustration";
import { TrafficStopIllustration } from "@/components/illustrations/TrafficStopIllustration";
import { TrafficPoliceImage } from "@/components/ImageSwitcher";

const KANPUR_CONTACTS = [
  {
    name: "Kanpur Traffic Police",
    phone: "1073",
    description: "Traffic complaints, congestion, violations",
    urgent: false,
  },
  {
    name: "Kanpur Police Helpline",
    phone: "112",
    description: "General police assistance, emergencies",
    urgent: true,
  },
  {
    name: "Kanpur Municipal Corporation",
    phone: "0512-2561234",
    description: "Civic services, roads, infrastructure",
    urgent: false,
  },
  {
    name: "Women Helpline",
    phone: "1090",
    description: "Women safety and assistance",
    urgent: false,
  },
];

const REPORT_CATEGORIES = [
  {
    icon: AlertTriangle,
    title: "Urgent Danger",
    description: "Life-threatening situations, accidents, immediate threats",
    color: "text-rose-400",
    bgColor: "bg-rose-400/10",
    borderColor: "border-rose-400/30",
    action: "Call 112 directly",
    urgent: true,
  },
  {
    icon: Navigation,
    title: "Traffic Congestion",
    description: "Blocked roads, illegal parking, traffic signal issues",
    color: "text-amber-400",
    bgColor: "bg-amber-400/10",
    borderColor: "border-amber-400/30",
    action: "Report to Traffic Police",
    urgent: false,
  },
  {
    icon: FileText,
    title: "Vehicle Noise Violation",
    description: "Modified exhausts, loud horns, repeated disturbances",
    color: "text-lime-electric",
    bgColor: "bg-lime-electric/10",
    borderColor: "border-lime-electric/30",
    action: "Document in SHORLESS + Report to Police",
    urgent: false,
  },
  {
    icon: ShieldCheck,
    title: "Unsafe Driving",
    description: "Rash driving, speeding, dangerous maneuvers",
    color: "text-cyan-soft",
    bgColor: "bg-cyan-soft/10",
    borderColor: "border-cyan-soft/30",
    action: "Report with details to Traffic Police",
    urgent: false,
  },
];

const OFFICIAL_RESOURCES = [
  {
    name: "Uttar Pradesh Traffic Police",
    url: "https://uptrafficpolice.gov.in",
    description: "Official traffic regulations and online services",
    lastChecked: "Dec 2024",
  },
  {
    name: "Kanpur Nagar Nigam",
    url: "https://kanpurnagar.nic.in",
    description: "Municipal corporation services and complaints",
    lastChecked: "Dec 2024",
  },
  {
    name: "National Crime Records Bureau",
    url: "https://ncrb.gov.in",
    description: "Crime statistics and reporting guidelines",
    lastChecked: "Dec 2024",
  },
];

export default function KanpurHelpPage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="border-b border-white/[0.06] bg-navy-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="badge border-cyan-soft/30 bg-cyan-soft/10 text-cyan-soft">
              Kanpur Civic Resources
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Traffic & Civic Help
            </h1>
            <p className="mt-4 max-w-2xl text-ink-muted leading-relaxed">
              Verified official channels for Kanpur residents. Use these resources for direct
              communication with authorities while maintaining your SHORLESS evidence for community
              accountability.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Emergency Warning */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="rounded-2xl border border-rose-400/30 bg-rose-400/5 p-6"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-400/20">
                <AlertTriangle className="h-6 w-6 text-rose-400" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">For Emergencies, Call Directly</h2>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  SHORLESS is not an emergency response service. For immediate danger, accidents, or
                  life-threatening situations, call <strong className="text-rose-300">112</strong> (All India
                  Emergency Number) or <strong className="text-rose-300">1073</strong> (Kanpur Traffic
                  Police) directly. Do not rely on this app for urgent situations.
                </p>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="glass-panel rounded-2xl p-4"
          >
            <TrafficPoliceImage type="directing" />
            <p className="mt-3 text-center text-xs text-ink-dim">
              Traffic police help manage road safety and respond to vehicle-related concerns
            </p>
          </motion.div>
        </div>
      </section>

      {/* Report Categories */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-ink">Choose Your Issue Type</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Select the category that best matches your situation to see the appropriate action.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {REPORT_CATEGORIES.map((category, index) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * index }}
              className={`glass-panel rounded-2xl border p-6 transition hover:border-white/20 ${category.borderColor}`}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${category.bgColor}`}>
                <category.icon className={`h-5 w-5 ${category.color}`} />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">{category.title}</h3>
              <p className="mt-2 text-sm text-ink-muted">{category.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className={`text-xs font-medium ${category.color}`}>{category.action}</span>
                {category.urgent && (
                  <span className="badge border-rose-400/30 bg-rose-400/10 text-rose-400">
                    <AlertTriangle className="h-3 w-3" /> Urgent
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Traffic Enforcement Illustration */}
        <div className="mt-8 glass-panel rounded-2xl p-4">
          <TrafficPoliceImage type="stop" />
          <p className="mt-3 text-center text-xs text-ink-dim">
            Traffic police enforce vehicle safety and noise regulations through regular checks
          </p>
        </div>
      </section>

      {/* Official Contacts */}
      <section className="border-y border-white/[0.06] bg-navy-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-ink">Official Contact Numbers</h2>
          <p className="mt-2 text-sm text-ink-muted">
            Direct helplines for Kanpur. Verified as of December 2024.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KANPUR_CONTACTS.map((contact, index) => (
              <motion.div
                key={contact.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
                className={`glass-panel rounded-2xl border p-5 transition hover:border-white/20 ${
                  contact.urgent ? "border-rose-400/30" : "border-white/10"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-electric/10">
                    <Phone className="h-4 w-4 text-lime-electric" />
                  </div>
                  {contact.urgent && (
                    <span className="badge border-rose-400/30 bg-rose-400/10 text-rose-400 text-[10px]">
                      Emergency
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-semibold text-ink text-sm">{contact.name}</h3>
                <p className="mt-1 font-mono text-lg font-bold text-cyan-soft">{contact.phone}</p>
                <p className="mt-2 text-xs text-ink-dim">{contact.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Official Resources */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-ink">Official Online Resources</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Government websites and portals for formal complaints and information.
        </p>

        <div className="mt-6 space-y-3">
          {OFFICIAL_RESOURCES.map((resource, index) => (
            <motion.a
              key={resource.name}
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * index }}
              className="group flex items-center justify-between rounded-xl border border-white/10 bg-navy/60 p-4 transition hover:border-cyan-soft/40 hover:bg-navy-surface/80"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-soft/10">
                  <ExternalLink className="h-5 w-5 text-cyan-soft" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink">{resource.name}</h3>
                  <p className="text-xs text-ink-dim">{resource.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-ink-dim">
                  <Clock className="mr-1 inline h-3 w-3" />
                  Verified {resource.lastChecked}
                </span>
                <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-cyan-soft transition" />
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      {/* Integration Note */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="glass-panel rounded-3xl p-8 border border-lime-electric/20"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lime-electric/10">
              <Info className="h-6 w-6 text-lime-electric" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                How SHORLESS Works with Official Channels
              </h2>
              <p className="mt-3 text-sm text-ink-muted leading-relaxed">
                SHORLESS helps you document noise incidents with structured evidence, timestamps, and
                approximate location data. This documentation can strengthen formal complaints to
                authorities. However, SHORLESS does not automatically send reports to police or government
                agencies. For official action, you must manually submit your complaint through the
                channels listed above, using your SHORLESS reference ID as supporting evidence.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/app/report" className="btn-primary">
                  Document Incident in SHORLESS
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/app/complaints" className="btn-secondary">
                  View Your Reports
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

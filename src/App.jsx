import { useState, useEffect, useCallback, useRef } from "react";

// ─── DEMO DATA ────────────────────────────────────────────────────────────────
const DEMO_USERS = [
  { id: 1, name: "Alice Martin", role: "admin", service: "Direction", avatar: "AM" },
  { id: 2, name: "Bruno Lefevre", role: "manager", service: "Production", avatar: "BL" },
  { id: 3, name: "Clara Dupont", role: "manager", service: "Qualité", avatar: "CD" },
  { id: 4, name: "David Renard", role: "user", service: "Maintenance", avatar: "DR" },
  { id: 5, name: "Emma Blanc", role: "user", service: "Logistique", avatar: "EB" },
  { id: 6, name: "Fabrice Moreau", role: "user", service: "RH", avatar: "FM" },
];

const SERVICES = ["Direction", "Production", "Qualité", "Maintenance", "Logistique", "RH", "Finance", "IT"];
const PRIORITIES = ["Faible", "Moyenne", "Haute", "Critique"];
const PROJECT_STATUTS = ["À lancer", "En cours", "En attente", "Terminé", "Annulé"];
const ACTION_STATUTS = ["Ouvert", "En cours", "En attente", "Terminé", "Annulé"];

const DEMO_PROJECTS = [
  {
    id: 1, name: "Déploiement ERP SAP S/4HANA", description: "Migration complète du système ERP vers SAP S/4HANA incluant formation des équipes et reprise des données historiques.",
    responsible: "Bruno Lefevre", startDate: "2024-01-15", endDate: "2024-12-31", priority: "Critique", status: "En cours", progress: 62, archived: false,
  },
  {
    id: 2, name: "Certification ISO 9001:2015", description: "Renouvellement de la certification qualité ISO 9001 avec audit interne et externe prévu au T4.",
    responsible: "Clara Dupont", startDate: "2024-03-01", endDate: "2024-10-30", priority: "Haute", status: "En cours", progress: 78, archived: false,
  },
  {
    id: 3, name: "Modernisation ligne de production", description: "Remplacement des équipements vétustes de la ligne B par des automates nouvelle génération.",
    responsible: "Bruno Lefevre", startDate: "2024-06-01", endDate: "2025-03-31", priority: "Haute", status: "À lancer", progress: 10, archived: false,
  },
  {
    id: 4, name: "Plan de formation 2024", description: "Déploiement du plan de développement des compétences annuel pour l'ensemble du personnel.",
    responsible: "Fabrice Moreau", startDate: "2024-01-02", endDate: "2024-11-30", priority: "Moyenne", status: "En cours", progress: 55, archived: false,
  },
  {
    id: 5, name: "Refonte site intranet", description: "Mise à jour de l'intranet d'entreprise avec nouveau design et nouvelles fonctionnalités collaboratives.",
    responsible: "Alice Martin", startDate: "2024-02-01", endDate: "2024-07-31", priority: "Faible", status: "Terminé", progress: 100, archived: false,
  },
];

let actionIdSeq = 20;
const DEMO_ACTIONS = [
  { id: 1, projectId: 1, num: "ACT-001", description: "Analyse des processus métier existants", responsible: "Bruno Lefevre", service: "Production", openDate: "2024-01-20", dueDate: "2024-03-31", priority: "Critique", status: "Terminé", progress: 100, comments: "Rapport d'analyse livré.", attachments: [], history: [{ date: "2024-03-28", user: "Bruno Lefevre", action: "Statut → Terminé" }] },
  { id: 2, projectId: 1, num: "ACT-002", description: "Paramétrage module Finance SAP", responsible: "Alice Martin", service: "Finance", openDate: "2024-02-01", dueDate: "2024-06-30", priority: "Haute", status: "Terminé", progress: 100, comments: "", attachments: [], history: [] },
  { id: 3, projectId: 1, num: "ACT-003", description: "Formation équipe technique SAP Basis", responsible: "David Renard", service: "IT", openDate: "2024-03-01", dueDate: "2024-08-31", priority: "Haute", status: "En cours", progress: 70, comments: "Formation en cours, 3 modules restants.", attachments: [], history: [{ date: "2024-06-15", user: "David Renard", action: "Avancement 50%→70%" }] },
  { id: 4, projectId: 1, num: "ACT-004", description: "Reprise des données historiques (migration)", responsible: "Alice Martin", service: "IT", openDate: "2024-04-01", dueDate: "2024-09-30", priority: "Critique", status: "En cours", progress: 45, comments: "Phase de nettoyage des données en cours.", attachments: [], history: [] },
  { id: 5, projectId: 1, num: "ACT-005", description: "Tests de recette utilisateurs", responsible: "Clara Dupont", service: "Qualité", openDate: "2024-07-01", dueDate: "2024-11-30", priority: "Haute", status: "Ouvert", progress: 0, comments: "", attachments: [], history: [] },
  { id: 6, projectId: 2, num: "ACT-006", description: "Audit interne processus qualité", responsible: "Clara Dupont", service: "Qualité", openDate: "2024-03-05", dueDate: "2024-06-30", priority: "Haute", status: "Terminé", progress: 100, comments: "Rapport d'audit validé.", attachments: [], history: [] },
  { id: 7, projectId: 2, num: "ACT-007", description: "Traitement des non-conformités détectées", responsible: "Bruno Lefevre", service: "Production", openDate: "2024-05-01", dueDate: "2024-08-31", priority: "Haute", status: "En cours", progress: 85, comments: "12 NC sur 14 clôturées.", attachments: [], history: [] },
  { id: 8, projectId: 2, num: "ACT-008", description: "Préparation audit de certification externe", responsible: "Clara Dupont", service: "Qualité", openDate: "2024-07-01", dueDate: "2024-10-15", priority: "Critique", status: "En cours", progress: 40, comments: "", attachments: [], history: [] },
  { id: 9, projectId: 3, num: "ACT-009", description: "Cahier des charges équipements", responsible: "David Renard", service: "Maintenance", openDate: "2024-06-05", dueDate: "2024-07-31", priority: "Haute", status: "En cours", progress: 80, comments: "", attachments: [], history: [] },
  { id: 10, projectId: 3, num: "ACT-010", description: "Appel d'offres fournisseurs", responsible: "Emma Blanc", service: "Logistique", openDate: "2024-07-01", dueDate: "2024-09-30", priority: "Haute", status: "Ouvert", progress: 0, comments: "", attachments: [], history: [] },
  { id: 11, projectId: 4, num: "ACT-011", description: "Recensement besoins en formation", responsible: "Fabrice Moreau", service: "RH", openDate: "2024-01-05", dueDate: "2024-02-28", priority: "Moyenne", status: "Terminé", progress: 100, comments: "", attachments: [], history: [] },
  { id: 12, projectId: 4, num: "ACT-012", description: "Organisation sessions de formation Sécurité", responsible: "Fabrice Moreau", service: "RH", openDate: "2024-02-01", dueDate: "2024-06-30", priority: "Haute", status: "Terminé", progress: 100, comments: "120 employés formés.", attachments: [], history: [] },
  { id: 13, projectId: 4, num: "ACT-013", description: "Formation management d'équipe - Managers", responsible: "Alice Martin", service: "Direction", openDate: "2024-04-01", dueDate: "2024-09-30", priority: "Moyenne", status: "En cours", progress: 60, comments: "", attachments: [], history: [] },
];

// ─── UTILITIES ────────────────────────────────────────────────────────────────
const today = () => new Date().toISOString().split("T")[0];
const fmtDate = (d) => { if (!d) return "—"; const dt = new Date(d); return dt.toLocaleDateString("fr-FR"); };
const isOverdue = (dueDate, status) => { if (!dueDate || status === "Terminé" || status === "Annulé") return false; return new Date(dueDate) < new Date(today()); };
const daysDiff = (dueDate) => { if (!dueDate) return null; const diff = new Date(dueDate) - new Date(today()); return Math.ceil(diff / 86400000); };
const genActionNum = (actions) => { const ids = actions.map(a => parseInt(a.num.replace("ACT-", "")) || 0); const max = ids.length ? Math.max(...ids) : 0; return `ACT-${String(max + 1).padStart(3, "0")}`; };

const PRIORITY_COLORS = { Faible: "text-emerald-400 bg-emerald-400/10", Moyenne: "text-amber-400 bg-amber-400/10", Haute: "text-orange-400 bg-orange-400/10", Critique: "text-red-400 bg-red-400/10" };
const STATUS_COLORS = {
  "À lancer": "text-slate-400 bg-slate-400/10", "En cours": "text-cyan-400 bg-cyan-400/10",
  "En attente": "text-amber-400 bg-amber-400/10", "Terminé": "text-emerald-400 bg-emerald-400/10",
  "Annulé": "text-slate-500 bg-slate-500/10", "Ouvert": "text-blue-400 bg-blue-400/10",
};

// ─── ICON COMPONENTS ──────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, className = "" }) => {
  const icons = {
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    folder: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
    list: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
    kanban: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="3" width="5" height="18"/><rect x="10" y="3" width="5" height="12"/><rect x="17" y="3" width="5" height="7"/></svg>,
    calendar: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    filter: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
    sun: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
    moon: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
    menu: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    chevronRight: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="9 18 15 12 9 6"/></svg>,
    chevronDown: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="6 9 12 15 18 9"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    alert: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    gantt: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/><rect x="5" y="4" width="8" height="4" rx="1"/><rect x="5" y="10" width="5" height="4" rx="1"/><rect x="5" y="16" width="11" height="4" rx="1"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="20 6 9 17 4 12"/></svg>,
    eye: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    archive: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>,
    chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    settings: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  };
  return icons[name] || null;
};

// ─── BADGE ────────────────────────────────────────────────────────────────────
const Badge = ({ label, colorClass }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colorClass}`}>{label}</span>
);

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
const ProgressBar = ({ value, size = "sm", showLabel = true }) => {
  const h = size === "sm" ? "h-1.5" : "h-2.5";
  const color = value >= 100 ? "bg-emerald-500" : value >= 70 ? "bg-cyan-500" : value >= 40 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-slate-700 rounded-full ${h} overflow-hidden`}>
        <div className={`${h} ${color} rounded-full transition-all duration-500`} style={{ width: `${value}%` }} />
      </div>
      {showLabel && <span className="text-xs text-slate-400 w-8 text-right">{value}%</span>}
    </div>
  );
};

// ─── AVATAR ───────────────────────────────────────────────────────────────────
const Avatar = ({ initials, size = "sm" }) => {
  const sz = size === "sm" ? "w-7 h-7 text-xs" : "w-9 h-9 text-sm";
  const colors = ["bg-violet-600", "bg-cyan-600", "bg-emerald-600", "bg-amber-600", "bg-pink-600", "bg-indigo-600"];
  const idx = (initials.charCodeAt(0) + (initials.charCodeAt(1) || 0)) % colors.length;
  return <div className={`${sz} ${colors[idx]} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0`}>{initials}</div>;
};

// ─── MODAL ────────────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children, wide = false }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
    <div className={`relative bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full ${wide ? "max-w-4xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto`}>
      <div className="flex items-center justify-between p-5 border-b border-slate-700">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><Icon name="x" size={18} /></button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);

// ─── FORM FIELD ───────────────────────────────────────────────────────────────
const Field = ({ label, children, required }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-slate-300">{label}{required && <span className="text-red-400 ml-1">*</span>}</label>
    {children}
  </div>
);

const Input = ({ ...props }) => (
  <input {...props} className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 placeholder-slate-500 transition-colors" />
);

const Select = ({ children, ...props }) => (
  <select {...props} className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-colors">
    {children}
  </select>
);

const Textarea = ({ ...props }) => (
  <textarea {...props} rows={3} className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 placeholder-slate-500 resize-none transition-colors" />
);

const Btn = ({ children, variant = "primary", size = "sm", className = "", ...props }) => {
  const base = "inline-flex items-center gap-1.5 font-medium rounded-lg transition-all duration-150 disabled:opacity-50";
  const sz = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2 text-sm";
  const variants = {
    primary: "bg-cyan-600 hover:bg-cyan-500 text-white",
    secondary: "bg-slate-700 hover:bg-slate-600 text-slate-200",
    danger: "bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-600/30",
    ghost: "hover:bg-slate-700 text-slate-400 hover:text-white",
  };
  return <button className={`${base} ${sz} ${variants[variant]} ${className}`} {...props}>{children}</button>;
};

// ─── STAT CARD ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon, color = "cyan", trend }) => {
  const colors = { cyan: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20", emerald: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", amber: "text-amber-400 bg-amber-400/10 border-amber-400/20", red: "text-red-400 bg-red-400/10 border-red-400/20", violet: "text-violet-400 bg-violet-400/10 border-violet-400/20" };
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-lg border ${colors[color]}`}><Icon name={icon} size={18} /></div>
        {trend && <span className={`text-xs px-2 py-0.5 rounded-full ${trend > 0 ? "text-emerald-400 bg-emerald-400/10" : "text-red-400 bg-red-400/10"}`}>{trend > 0 ? "+" : ""}{trend}%</span>}
      </div>
      <div className="text-2xl font-bold text-white mb-0.5">{value}</div>
      <div className="text-sm font-medium text-slate-300">{label}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
};

// ─── MINI BAR CHART ───────────────────────────────────────────────────────────
const MiniBarChart = ({ data, title }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <h4 className="text-sm font-medium text-slate-300 mb-4">{title}</h4>
      <div className="space-y-2.5">
        {data.map(d => (
          <div key={d.label} className="flex items-center gap-3">
            <div className="text-xs text-slate-400 w-28 truncate">{d.label}</div>
            <div className="flex-1 bg-slate-700 rounded-full h-2 overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full transition-all" style={{ width: `${(d.value / max) * 100}%` }} />
            </div>
            <div className="text-xs text-slate-300 w-5 text-right">{d.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── DONUT CHART ──────────────────────────────────────────────────────────────
const DonutChart = ({ data, title }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  let offset = 0;
  const slices = data.map(d => {
    const pct = total ? (d.value / total) * 100 : 0;
    const slice = { ...d, pct, offset };
    offset += pct;
    return slice;
  });
  const r = 36, cx = 50, cy = 50, circ = 2 * Math.PI * r;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <h4 className="text-sm font-medium text-slate-300 mb-4">{title}</h4>
      <div className="flex items-center gap-6">
        <svg viewBox="0 0 100 100" className="w-24 h-24 flex-shrink-0">
          <circle cx={cx} cy={cy} r={r} fill="transparent" stroke="#1e293b" strokeWidth="14" />
          {slices.filter(s => s.pct > 0).map((s, i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="transparent" stroke={s.color} strokeWidth="14"
              strokeDasharray={`${(s.pct / 100) * circ} ${circ}`}
              strokeDashoffset={-((s.offset / 100) * circ)}
              transform={`rotate(-90 ${cx} ${cy})`} />
          ))}
          <text x={cx} y={cy} textAnchor="middle" dy=".4em" className="fill-white font-bold" fontSize="14">{total}</text>
        </svg>
        <div className="space-y-1.5 flex-1">
          {data.map(d => (
            <div key={d.label} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: d.color }} />
              <span className="text-xs text-slate-400 flex-1">{d.label}</span>
              <span className="text-xs font-medium text-slate-300">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── GANTT CHART ──────────────────────────────────────────────────────────────
const GanttChart = ({ projects }) => {
  const allDates = projects.flatMap(p => [new Date(p.startDate), new Date(p.endDate)]).filter(d => !isNaN(d));
  if (!allDates.length) return <div className="text-slate-500 text-sm p-4">Aucune donnée de planification.</div>;
  const minDate = new Date(Math.min(...allDates));
  const maxDate = new Date(Math.max(...allDates));
  const totalDays = Math.max(1, (maxDate - minDate) / 86400000);
  const months = [];
  let d = new Date(minDate); d.setDate(1);
  while (d <= maxDate) {
    months.push(new Date(d));
    d.setMonth(d.getMonth() + 1);
  }
  const todayPct = Math.min(100, Math.max(0, ((new Date(today()) - minDate) / (maxDate - minDate)) * 100));
  const colors = { "À lancer": "#64748b", "En cours": "#06b6d4", "En attente": "#f59e0b", "Terminé": "#10b981", "Annulé": "#475569" };
  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth: 700 }}>
        <div className="flex border-b border-slate-700 pb-2 mb-2" style={{ marginLeft: 180 }}>
          {months.map((m, i) => {
            const pct = ((m - minDate) / (maxDate - minDate)) * 100;
            return <div key={i} className="text-xs text-slate-500 absolute" style={{ left: `calc(180px + ${pct}%)`, transform: "translateX(-50%)" }}>{m.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" })}</div>;
          })}
        </div>
        <div className="relative" style={{ paddingLeft: 180 }}>
          <div className="absolute top-0 bottom-0 w-px bg-cyan-500/60 z-10" style={{ left: `calc(180px + ${todayPct}%)` }}>
            <div className="absolute -top-1 -translate-x-1/2 text-[10px] text-cyan-400 bg-slate-900 px-1">Auj.</div>
          </div>
          {projects.filter(p => !p.archived && p.startDate && p.endDate).map(p => {
            const s = Math.max(0, ((new Date(p.startDate) - minDate) / (maxDate - minDate)) * 100);
            const e = Math.min(100, ((new Date(p.endDate) - minDate) / (maxDate - minDate)) * 100);
            return (
              <div key={p.id} className="flex items-center mb-2 h-8">
                <div className="absolute text-xs text-slate-300 truncate" style={{ width: 172, left: 0 }}>{p.name}</div>
                <div className="relative w-full h-6 bg-slate-700/50 rounded">
                  <div className="absolute h-full rounded flex items-center justify-center overflow-hidden"
                    style={{ left: `${s}%`, width: `${Math.max(1, e - s)}%`, background: colors[p.status] + "80", border: `1px solid ${colors[p.status]}` }}>
                    <div className="h-full rounded" style={{ width: `${p.progress}%`, background: colors[p.status] }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ─── PROJECT FORM ─────────────────────────────────────────────────────────────
const ProjectForm = ({ project, onSave, onClose }) => {
  const [form, setForm] = useState(project || { name: "", description: "", responsible: DEMO_USERS[0].name, startDate: today(), endDate: "", priority: "Moyenne", status: "À lancer" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2"><Field label="Nom du projet" required><Input value={form.name} onChange={e => set("name", e.target.value)} placeholder="Ex: Certification ISO 9001" /></Field></div>
        <div className="col-span-2"><Field label="Description"><Textarea value={form.description} onChange={e => set("description", e.target.value)} placeholder="Décrivez les objectifs..." /></Field></div>
        <Field label="Responsable" required>
          <Select value={form.responsible} onChange={e => set("responsible", e.target.value)}>
            {DEMO_USERS.map(u => <option key={u.id}>{u.name}</option>)}
          </Select>
        </Field>
        <Field label="Priorité">
          <Select value={form.priority} onChange={e => set("priority", e.target.value)}>
            {PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </Select>
        </Field>
        <Field label="Date de début"><Input type="date" value={form.startDate} onChange={e => set("startDate", e.target.value)} /></Field>
        <Field label="Date de fin"><Input type="date" value={form.endDate} onChange={e => set("endDate", e.target.value)} /></Field>
        <Field label="Statut">
          <Select value={form.status} onChange={e => set("status", e.target.value)}>
            {PROJECT_STATUTS.map(s => <option key={s}>{s}</option>)}
          </Select>
        </Field>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
        <Btn variant="secondary" onClick={onClose}>Annuler</Btn>
        <Btn onClick={() => { if (!form.name) return; onSave(form); onClose(); }}>Enregistrer</Btn>
      </div>
    </div>
  );
};

// ─── ACTION FORM ──────────────────────────────────────────────────────────────
const ActionForm = ({ action, projectId, actions, onSave, onClose }) => {
  const num = action ? action.num : genActionNum(actions);
  const [form, setForm] = useState(action || { num, projectId, description: "", responsible: DEMO_USERS[0].name, service: SERVICES[0], openDate: today(), dueDate: "", priority: "Moyenne", status: "Ouvert", progress: 0, comments: "", attachments: [], history: [] });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Numéro"><Input value={form.num} disabled className="opacity-60" /></Field>
        <Field label="Statut">
          <Select value={form.status} onChange={e => set("status", e.target.value)}>
            {ACTION_STATUTS.map(s => <option key={s}>{s}</option>)}
          </Select>
        </Field>
        <div className="col-span-2"><Field label="Description" required><Textarea value={form.description} onChange={e => set("description", e.target.value)} placeholder="Décrivez l'action à réaliser..." /></Field></div>
        <Field label="Responsable">
          <Select value={form.responsible} onChange={e => set("responsible", e.target.value)}>
            {DEMO_USERS.map(u => <option key={u.id}>{u.name}</option>)}
          </Select>
        </Field>
        <Field label="Service">
          <Select value={form.service} onChange={e => set("service", e.target.value)}>
            {SERVICES.map(s => <option key={s}>{s}</option>)}
          </Select>
        </Field>
        <Field label="Date d'ouverture"><Input type="date" value={form.openDate} onChange={e => set("openDate", e.target.value)} /></Field>
        <Field label="Date d'échéance"><Input type="date" value={form.dueDate} onChange={e => set("dueDate", e.target.value)} /></Field>
        <Field label="Priorité">
          <Select value={form.priority} onChange={e => set("priority", e.target.value)}>
            {PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </Select>
        </Field>
        <Field label={`Avancement : ${form.progress}%`}>
          <input type="range" min={0} max={100} value={form.progress} onChange={e => set("progress", +e.target.value)} className="w-full accent-cyan-500" />
        </Field>
        <div className="col-span-2"><Field label="Commentaires"><Textarea value={form.comments} onChange={e => set("comments", e.target.value)} placeholder="Notes, observations..." /></Field></div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
        <Btn variant="secondary" onClick={onClose}>Annuler</Btn>
        <Btn onClick={() => { if (!form.description) return; onSave(form); onClose(); }}>Enregistrer</Btn>
      </div>
    </div>
  );
};

// ─── ACTION DETAIL ────────────────────────────────────────────────────────────
const ActionDetail = ({ action, onClose, onEdit }) => {
  const overdue = isOverdue(action.dueDate, action.status);
  const days = daysDiff(action.dueDate);
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 flex-wrap">
        <Badge label={action.num} colorClass="text-slate-300 bg-slate-700" />
        <Badge label={action.priority} colorClass={PRIORITY_COLORS[action.priority]} />
        <Badge label={action.status} colorClass={STATUS_COLORS[action.status]} />
        {overdue && <Badge label="EN RETARD" colorClass="text-red-300 bg-red-500/20 border border-red-500/30" />}
      </div>
      <p className="text-slate-200">{action.description}</p>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><span className="text-slate-500">Responsable</span><div className="text-slate-200 mt-1 flex items-center gap-2"><Avatar initials={action.responsible.split(" ").map(n=>n[0]).join("")} />{action.responsible}</div></div>
        <div><span className="text-slate-500">Service</span><div className="text-slate-200 mt-1">{action.service}</div></div>
        <div><span className="text-slate-500">Date d'ouverture</span><div className="text-slate-200 mt-1">{fmtDate(action.openDate)}</div></div>
        <div><span className="text-slate-500">Date d'échéance</span>
          <div className={`mt-1 flex items-center gap-2 ${overdue ? "text-red-400" : days !== null && days <= 7 ? "text-amber-400" : "text-slate-200"}`}>
            {fmtDate(action.dueDate)}
            {days !== null && action.status !== "Terminé" && <span className="text-xs">({days < 0 ? `${-days}j de retard` : days === 0 ? "Aujourd'hui" : `J-${days}`})</span>}
          </div>
        </div>
      </div>
      <div>
        <div className="text-slate-500 text-sm mb-2">Avancement</div>
        <ProgressBar value={action.progress} size="md" />
      </div>
      {action.comments && <div><div className="text-slate-500 text-sm mb-1">Commentaires</div><p className="text-slate-300 text-sm bg-slate-700/50 rounded-lg p-3">{action.comments}</p></div>}
      {action.history && action.history.length > 0 && (
        <div>
          <div className="text-slate-500 text-sm mb-2">Historique</div>
          <div className="space-y-1.5">
            {action.history.map((h, i) => (
              <div key={i} className="flex gap-3 text-xs text-slate-400 bg-slate-700/30 rounded p-2">
                <span className="text-slate-500">{fmtDate(h.date)}</span>
                <span>{h.user}</span>
                <span className="text-slate-300">{h.action}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
        <Btn variant="secondary" onClick={onClose}>Fermer</Btn>
        <Btn onClick={onEdit}><Icon name="edit" size={14} />Modifier</Btn>
      </div>
    </div>
  );
};

// ─── KANBAN COLUMN ────────────────────────────────────────────────────────────
const KanbanCol = ({ title, actions, color, onDrop, onView }) => {
  const [over, setOver] = useState(false);
  return (
    <div className={`flex-1 min-w-56 rounded-xl border transition-colors ${over ? "border-cyan-500/50 bg-slate-700/50" : "border-slate-700 bg-slate-800/50"}`}
      onDragOver={e => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); const id = parseInt(e.dataTransfer.getData("actionId")); onDrop(id, title); }}>
      <div className="p-3 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
          <span className="text-sm font-medium text-slate-200">{title}</span>
        </div>
        <span className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">{actions.length}</span>
      </div>
      <div className="p-2 space-y-2 min-h-24">
        {actions.map(a => (
          <div key={a.id} draggable onDragStart={e => e.dataTransfer.setData("actionId", a.id)}
            onClick={() => onView(a)}
            className="bg-slate-800 border border-slate-700 rounded-lg p-3 cursor-pointer hover:border-slate-500 transition-all group">
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="text-xs text-slate-500">{a.num}</span>
              <Badge label={a.priority} colorClass={PRIORITY_COLORS[a.priority]} />
            </div>
            <p className="text-sm text-slate-200 line-clamp-2 mb-2">{a.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Avatar initials={a.responsible.split(" ").map(n=>n[0]).join("")} />
                <span className="text-xs text-slate-500">{a.responsible.split(" ")[0]}</span>
              </div>
              {a.dueDate && <span className={`text-xs ${isOverdue(a.dueDate, a.status) ? "text-red-400" : "text-slate-500"}`}>{fmtDate(a.dueDate)}</span>}
            </div>
            {a.progress > 0 && <div className="mt-2"><ProgressBar value={a.progress} showLabel={false} /></div>}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("alice.martin@entreprise.fr");
  const [pwd, setPwd] = useState("admin123");
  const [err, setErr] = useState("");
  const handle = () => {
    const user = DEMO_USERS.find(u => u.name.toLowerCase().replace(" ", ".") + "@entreprise.fr" === email.toLowerCase());
    if (user && pwd === "admin123") { onLogin(user); } else { setErr("Identifiants incorrects. Essayez alice.martin@entreprise.fr / admin123"); }
  };
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-cyan-600/20 border border-cyan-500/30 mb-4">
            <Icon name="gantt" size={24} className="text-cyan-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">PilotPro</h1>
          <p className="text-slate-400 text-sm mt-1">Gestion des projets & plans d'action</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
          <Field label="Email"><Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nom.prenom@entreprise.fr" /></Field>
          <Field label="Mot de passe"><Input type="password" value={pwd} onChange={e => setPwd(e.target.value)} onKeyDown={e => e.key === "Enter" && handle()} /></Field>
          {err && <div className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 rounded-lg p-2">{err}</div>}
          <Btn onClick={handle} size="md" className="w-full justify-center">Se connecter</Btn>
          <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-700">
            Comptes démo : alice.martin / bruno.lefevre / clara.dupont...<br />@entreprise.fr — mdp : admin123
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(true);
  const [sideOpen, setSideOpen] = useState(true);
  const [view, setView] = useState("dashboard");
  const [projects, setProjects] = useState(DEMO_PROJECTS);
  const [actions, setActions] = useState(DEMO_ACTIONS);
  const [selectedProject, setSelectedProject] = useState(null);
  const [modalType, setModalType] = useState(null); // project-new | project-edit | action-new | action-edit | action-view
  const [editTarget, setEditTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ status: "", priority: "", service: "", responsible: "", project: "" });
  const [viewMode, setViewMode] = useState("list"); // list | kanban | gantt | calendar
  const [notifications, setNotifications] = useState([]);

  // Compute alerts
  useEffect(() => {
    const alerts = [];
    actions.forEach(a => {
      if (isOverdue(a.dueDate, a.status)) alerts.push({ id: `od-${a.id}`, type: "danger", msg: `${a.num} — "${a.description.slice(0, 40)}..." est en retard.` });
      else { const d = daysDiff(a.dueDate); if (d !== null && d <= 5 && d >= 0 && a.status !== "Terminé") alerts.push({ id: `nt-${a.id}`, type: "warning", msg: `${a.num} — Échéance dans ${d} jour(s).` }); }
    });
    setNotifications(alerts.slice(0, 8));
  }, [actions]);

  if (!user) return <Login onLogin={setUser} />;

  // ── computed ──
  const activeProjects = projects.filter(p => !p.archived && p.status !== "Annulé" && p.status !== "Terminé");
  const overdueActions = actions.filter(a => isOverdue(a.dueDate, a.status));
  const openActions = actions.filter(a => a.status !== "Terminé" && a.status !== "Annulé");
  const globalProgress = actions.length ? Math.round(actions.reduce((s, a) => s + a.progress, 0) / actions.length) : 0;

  const filteredActions = actions.filter(a => {
    if (selectedProject && a.projectId !== selectedProject.id) return false;
    if (search && !a.description.toLowerCase().includes(search.toLowerCase()) && !a.num.toLowerCase().includes(search.toLowerCase()) && !a.responsible.toLowerCase().includes(search.toLowerCase())) return false;
    if (filters.status && a.status !== filters.status) return false;
    if (filters.priority && a.priority !== filters.priority) return false;
    if (filters.service && a.service !== filters.service) return false;
    if (filters.responsible && a.responsible !== filters.responsible) return false;
    if (filters.project) { const p = projects.find(p => p.id === a.projectId); if (!p || !p.name.toLowerCase().includes(filters.project.toLowerCase())) return false; }
    return true;
  });

  const filteredProjects = projects.filter(p => {
    if (p.archived) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filters.status && p.status !== filters.status) return false;
    if (filters.priority && p.priority !== filters.priority) return false;
    if (filters.responsible && p.responsible !== filters.responsible) return false;
    return true;
  });

  // ── handlers ──
  const saveProject = (form) => {
    if (editTarget) setProjects(ps => ps.map(p => p.id === editTarget.id ? { ...p, ...form } : p));
    else setProjects(ps => [...ps, { ...form, id: Date.now(), progress: 0, archived: false }]);
    setEditTarget(null);
  };
  const deleteProject = (id) => { if (confirm("Supprimer ce projet ?")) { setProjects(ps => ps.filter(p => p.id !== id)); if (selectedProject?.id === id) setSelectedProject(null); } };
  const archiveProject = (id) => setProjects(ps => ps.map(p => p.id === id ? { ...p, archived: true } : p));

  const saveAction = (form) => {
    if (editTarget) {
      const hist = [...(editTarget.history || []), { date: today(), user: user.name, action: "Modification" }];
      setActions(as => as.map(a => a.id === editTarget.id ? { ...a, ...form, history: hist } : a));
    } else {
      setActions(as => [...as, { ...form, id: Date.now() }]);
    }
    setEditTarget(null);
  };
  const deleteAction = (id) => { if (confirm("Supprimer cette action ?")) setActions(as => as.filter(a => a.id !== id)); };
  const moveAction = (id, status) => setActions(as => as.map(a => a.id === id ? { ...a, status } : a));

  const openModal = (type, target = null) => { setModalType(type); setEditTarget(target); };
  const closeModal = () => { setModalType(null); setEditTarget(null); };

  const resetFilters = () => { setFilters({ status: "", priority: "", service: "", responsible: "", project: "" }); setSearch(""); };

  // ── sidebar nav ──
  const navItems = [
    { id: "dashboard", label: "Tableau de bord", icon: "dashboard" },
    { id: "projects", label: "Projets", icon: "folder" },
    { id: "actions", label: "Plans d'action", icon: "list" },
    { id: "gantt", label: "Diagramme Gantt", icon: "gantt" },
    { id: "alerts", label: "Alertes", icon: "bell", badge: notifications.length },
    { id: "users", label: "Utilisateurs", icon: "users" },
    { id: "reporting", label: "Reporting", icon: "chart" },
  ];

  const bg = dark ? "bg-slate-900 text-white" : "bg-gray-50 text-slate-900";
  const sidebarBg = dark ? "bg-slate-800/80 border-slate-700" : "bg-white border-gray-200";
  const cardBg = dark ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200";

  return (
    <div className={`min-h-screen ${bg} flex`} style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* SIDEBAR */}
      <aside className={`${sidebarBg} border-r flex flex-col transition-all duration-300 ${sideOpen ? "w-60" : "w-16"} flex-shrink-0`}>
        <div className="h-16 flex items-center px-4 border-b border-slate-700 gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0">
            <Icon name="gantt" size={16} className="text-cyan-400" />
          </div>
          {sideOpen && <span className="font-bold text-white text-sm">PilotPro</span>}
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map(item => (
            <button key={item.id} onClick={() => { setView(item.id); if (item.id !== "actions") setSelectedProject(null); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${view === item.id ? "bg-cyan-600/20 text-cyan-400 border border-cyan-500/20" : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"}`}>
              <div className="relative flex-shrink-0">
                <Icon name={item.icon} size={18} />
                {item.badge > 0 && <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center">{item.badge}</span>}
              </div>
              {sideOpen && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-700">
          {sideOpen && (
            <div className="flex items-center gap-2 mb-3 px-1">
              <Avatar initials={user.avatar} />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-200 truncate">{user.name}</div>
                <div className="text-[10px] text-slate-500 truncate">{user.role === "admin" ? "Administrateur" : user.role === "manager" ? "Manager" : "Utilisateur"}</div>
              </div>
            </div>
          )}
          <button onClick={() => setUser(null)} className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-700 text-xs transition-colors">
            <Icon name="logout" size={14} />{sideOpen && "Déconnexion"}
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className={`h-16 ${sidebarBg} border-b flex items-center px-4 gap-3 flex-shrink-0`}>
          <button onClick={() => setSideOpen(o => !o)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
            <Icon name="menu" size={20} />
          </button>
          <div className="relative flex-1 max-w-xs">
            <Icon name="search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..."
              className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500" />
          </div>
          <div className="flex-1" />
          <button onClick={() => setDark(d => !d)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
            <Icon name={dark ? "sun" : "moon"} size={18} />
          </button>
          <div className="relative">
            <button onClick={() => setView("alerts")} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
              <Icon name="bell" size={18} />
            </button>
            {notifications.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
          </div>
          {selectedProject && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-500">Projet :</span>
              <Badge label={selectedProject.name} colorClass="text-cyan-400 bg-cyan-400/10" />
              <button onClick={() => setSelectedProject(null)} className="text-slate-500 hover:text-slate-200"><Icon name="x" size={14} /></button>
            </div>
          )}
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-6">

          {/* ─ DASHBOARD ─ */}
          {view === "dashboard" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Tableau de bord</h2>
                  <p className="text-slate-400 text-sm mt-0.5">Vue d'ensemble — {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Projets actifs" value={activeProjects.length} sub={`${projects.filter(p=>p.status==="Terminé").length} terminé(s)`} icon="folder" color="cyan" />
                <StatCard label="Actions ouvertes" value={openActions.length} sub={`${actions.length} au total`} icon="list" color="violet" />
                <StatCard label="Actions en retard" value={overdueActions.length} sub="Intervention requise" icon="alert" color="red" />
                <StatCard label="Avancement global" value={`${globalProgress}%`} sub="Toutes actions" icon="chart" color="emerald" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <DonutChart title="Répartition par statut (actions)"
                  data={[
                    { label: "En cours", value: actions.filter(a=>a.status==="En cours").length, color: "#06b6d4" },
                    { label: "Ouvert", value: actions.filter(a=>a.status==="Ouvert").length, color: "#6366f1" },
                    { label: "En attente", value: actions.filter(a=>a.status==="En attente").length, color: "#f59e0b" },
                    { label: "Terminé", value: actions.filter(a=>a.status==="Terminé").length, color: "#10b981" },
                    { label: "Annulé", value: actions.filter(a=>a.status==="Annulé").length, color: "#475569" },
                  ]} />
                <MiniBarChart title="Actions par service"
                  data={SERVICES.map(s => ({ label: s, value: actions.filter(a=>a.service===s).length })).filter(d=>d.value>0)} />
                <MiniBarChart title="Actions par responsable"
                  data={DEMO_USERS.map(u => ({ label: u.name.split(" ")[0] + " " + u.name.split(" ")[1][0] + ".", value: actions.filter(a=>a.responsible===u.name).length })).filter(d=>d.value>0)} />
              </div>
              {/* Projets recap */}
              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3">Projets en cours</h3>
                <div className="space-y-2">
                  {activeProjects.map(p => {
                    const pActions = actions.filter(a => a.projectId === p.id);
                    const prog = pActions.length ? Math.round(pActions.reduce((s,a)=>s+a.progress,0)/pActions.length) : p.progress;
                    const late = pActions.filter(a => isOverdue(a.dueDate, a.status)).length;
                    return (
                      <div key={p.id} className={`${cardBg} border rounded-xl p-4 flex items-center gap-4 hover:border-slate-500 transition-colors cursor-pointer`}
                        onClick={() => { setSelectedProject(p); setView("actions"); }}>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-slate-200 truncate">{p.name}</span>
                            <Badge label={p.priority} colorClass={PRIORITY_COLORS[p.priority]} />
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span>{p.responsible}</span>
                            <span>·</span>
                            <span>Échéance : {fmtDate(p.endDate)}</span>
                            {late > 0 && <span className="text-red-400">· {late} retard(s)</span>}
                          </div>
                        </div>
                        <div className="w-32"><ProgressBar value={prog} /></div>
                        <Badge label={p.status} colorClass={STATUS_COLORS[p.status]} />
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* Recent overdue */}
              {overdueActions.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-red-400 mb-3 flex items-center gap-2"><Icon name="alert" size={14} />Actions en retard ({overdueActions.length})</h3>
                  <div className="space-y-2">
                    {overdueActions.slice(0, 5).map(a => (
                      <div key={a.id} className="bg-red-500/5 border border-red-500/20 rounded-xl p-3 flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2"><span className="text-xs text-slate-500">{a.num}</span><span className="text-sm text-slate-200 truncate">{a.description}</span></div>
                          <div className="text-xs text-red-400 mt-0.5">Échéance : {fmtDate(a.dueDate)} — {a.responsible}</div>
                        </div>
                        <Badge label={a.status} colorClass={STATUS_COLORS[a.status]} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─ PROJECTS ─ */}
          {view === "projects" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">Projets</h2>
                  <p className="text-slate-400 text-sm">{filteredProjects.length} projet(s)</p>
                </div>
                <div className="flex gap-2">
                  {user.role !== "user" && <Btn onClick={() => openModal("project-new")}><Icon name="plus" size={14} />Nouveau projet</Btn>}
                </div>
              </div>
              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                <Select value={filters.status} onChange={e => setFilters(f => ({...f, status: e.target.value}))} className="w-auto text-xs py-1.5">
                  <option value="">Tous statuts</option>{PROJECT_STATUTS.map(s=><option key={s}>{s}</option>)}
                </Select>
                <Select value={filters.priority} onChange={e => setFilters(f => ({...f, priority: e.target.value}))} className="w-auto text-xs py-1.5">
                  <option value="">Toutes priorités</option>{PRIORITIES.map(p=><option key={p}>{p}</option>)}
                </Select>
                <Select value={filters.responsible} onChange={e => setFilters(f => ({...f, responsible: e.target.value}))} className="w-auto text-xs py-1.5">
                  <option value="">Tous responsables</option>{DEMO_USERS.map(u=><option key={u.id}>{u.name}</option>)}
                </Select>
                {(filters.status||filters.priority||filters.responsible) && <Btn variant="ghost" size="sm" onClick={resetFilters}><Icon name="x" size={12} />Réinitialiser</Btn>}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProjects.map(p => {
                  const pActions = actions.filter(a => a.projectId === p.id);
                  const prog = pActions.length ? Math.round(pActions.reduce((s,a)=>s+a.progress,0)/pActions.length) : p.progress;
                  const late = pActions.filter(a => isOverdue(a.dueDate, a.status)).length;
                  return (
                    <div key={p.id} className={`${cardBg} border rounded-xl p-5 hover:border-slate-500 transition-all flex flex-col gap-3`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap"><h3 className="font-semibold text-slate-100">{p.name}</h3></div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{p.description}</p>
                        </div>
                        {user.role !== "user" && (
                          <div className="flex gap-1 flex-shrink-0">
                            <Btn variant="ghost" size="sm" className="p-1.5" onClick={() => openModal("project-edit", p)}><Icon name="edit" size={14} /></Btn>
                            <Btn variant="ghost" size="sm" className="p-1.5" onClick={() => archiveProject(p.id)}><Icon name="archive" size={14} /></Btn>
                            <Btn variant="ghost" size="sm" className="p-1.5 text-red-400" onClick={() => deleteProject(p.id)}><Icon name="trash" size={14} /></Btn>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge label={p.status} colorClass={STATUS_COLORS[p.status]} />
                        <Badge label={p.priority} colorClass={PRIORITY_COLORS[p.priority]} />
                        {late > 0 && <Badge label={`${late} retard`} colorClass="text-red-400 bg-red-400/10" />}
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-500">
                          <span>Avancement</span><span>{prog}%</span>
                        </div>
                        <ProgressBar value={prog} showLabel={false} size="md" />
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                        <div><span className="block text-slate-600">Responsable</span><span className="text-slate-300">{p.responsible.split(" ")[0]}</span></div>
                        <div><span className="block text-slate-600">Échéance</span><span className={`${isOverdue(p.endDate, p.status) ? "text-red-400" : "text-slate-300"}`}>{fmtDate(p.endDate)}</span></div>
                        <div><span className="block text-slate-600">Actions</span><span className="text-slate-300">{pActions.length}</span></div>
                        <div><span className="block text-slate-600">Terminées</span><span className="text-slate-300">{pActions.filter(a=>a.status==="Terminé").length}</span></div>
                      </div>
                      <div className="flex gap-2 pt-1 border-t border-slate-700">
                        <Btn variant="secondary" size="sm" className="flex-1 justify-center text-xs" onClick={() => { setSelectedProject(p); setView("actions"); }}>
                          <Icon name="list" size={12} />Voir les actions
                        </Btn>
                      </div>
                    </div>
                  );
                })}
                {filteredProjects.length === 0 && <div className="col-span-3 text-center text-slate-500 py-16">Aucun projet trouvé.</div>}
              </div>
            </div>
          )}

          {/* ─ ACTIONS ─ */}
          {view === "actions" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">Plans d'action{selectedProject ? ` — ${selectedProject.name}` : ""}</h2>
                  <p className="text-slate-400 text-sm">{filteredActions.length} action(s)</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex rounded-lg border border-slate-700 overflow-hidden">
                    {[["list","Liste"],["kanban","Kanban"]].map(([m, l]) => (
                      <button key={m} onClick={() => setViewMode(m)}
                        className={`px-3 py-1.5 text-xs transition-colors flex items-center gap-1.5 ${viewMode === m ? "bg-cyan-600/20 text-cyan-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-700"}`}>
                        <Icon name={m} size={14} />{l}
                      </button>
                    ))}
                  </div>
                  <Btn onClick={() => openModal("action-new")}><Icon name="plus" size={14} />Nouvelle action</Btn>
                </div>
              </div>
              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                <Select value={filters.status} onChange={e => setFilters(f=>({...f,status:e.target.value}))} className="w-auto text-xs py-1.5">
                  <option value="">Tous statuts</option>{ACTION_STATUTS.map(s=><option key={s}>{s}</option>)}
                </Select>
                <Select value={filters.priority} onChange={e => setFilters(f=>({...f,priority:e.target.value}))} className="w-auto text-xs py-1.5">
                  <option value="">Toutes priorités</option>{PRIORITIES.map(p=><option key={p}>{p}</option>)}
                </Select>
                <Select value={filters.service} onChange={e => setFilters(f=>({...f,service:e.target.value}))} className="w-auto text-xs py-1.5">
                  <option value="">Tous services</option>{SERVICES.map(s=><option key={s}>{s}</option>)}
                </Select>
                <Select value={filters.responsible} onChange={e => setFilters(f=>({...f,responsible:e.target.value}))} className="w-auto text-xs py-1.5">
                  <option value="">Tous responsables</option>{DEMO_USERS.map(u=><option key={u.id}>{u.name}</option>)}
                </Select>
                {(filters.status||filters.priority||filters.service||filters.responsible) && <Btn variant="ghost" size="sm" onClick={resetFilters}><Icon name="x" size={12} />Réinitialiser</Btn>}
              </div>

              {/* KANBAN */}
              {viewMode === "kanban" && (
                <div className="flex gap-3 overflow-x-auto pb-4">
                  {ACTION_STATUTS.map(s => {
                    const colActions = filteredActions.filter(a => a.status === s);
                    const colors = { "Ouvert": "#6366f1", "En cours": "#06b6d4", "En attente": "#f59e0b", "Terminé": "#10b981", "Annulé": "#475569" };
                    return <KanbanCol key={s} title={s} actions={colActions} color={colors[s]}
                      onDrop={moveAction}
                      onView={a => openModal("action-view", a)} />;
                  })}
                </div>
              )}

              {/* LIST */}
              {viewMode === "list" && (
                <div className="space-y-2">
                  {filteredActions.map(a => {
                    const overdue = isOverdue(a.dueDate, a.status);
                    const days = daysDiff(a.dueDate);
                    const proj = projects.find(p => p.id === a.projectId);
                    return (
                      <div key={a.id} className={`${cardBg} border rounded-xl p-4 hover:border-slate-500 transition-all ${overdue ? "border-red-500/20" : ""}`}>
                        <div className="flex items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-xs text-slate-500 font-mono">{a.num}</span>
                              <Badge label={a.priority} colorClass={PRIORITY_COLORS[a.priority]} />
                              <Badge label={a.status} colorClass={STATUS_COLORS[a.status]} />
                              {overdue && <Badge label="RETARD" colorClass="text-red-300 bg-red-500/20" />}
                              {proj && <span className="text-xs text-slate-500">{proj.name}</span>}
                            </div>
                            <p className="text-sm text-slate-200 mb-2">{a.description}</p>
                            <div className="flex flex-wrap gap-4 text-xs text-slate-500 mb-2">
                              <span className="flex items-center gap-1"><Avatar initials={a.responsible.split(" ").map(n=>n[0]).join("")} size="sm" />{a.responsible}</span>
                              <span>{a.service}</span>
                              <span>Ouv. {fmtDate(a.openDate)}</span>
                              <span className={overdue ? "text-red-400" : days !== null && days <= 7 && a.status !== "Terminé" ? "text-amber-400" : ""}>
                                Éch. {fmtDate(a.dueDate)} {days !== null && a.status !== "Terminé" && `(${days < 0 ? `-${-days}j` : days === 0 ? "Auj." : `J-${days}`})`}
                              </span>
                            </div>
                            <ProgressBar value={a.progress} />
                          </div>
                          <div className="flex gap-1 flex-shrink-0">
                            <Btn variant="ghost" size="sm" className="p-1.5" onClick={() => openModal("action-view", a)}><Icon name="eye" size={14} /></Btn>
                            <Btn variant="ghost" size="sm" className="p-1.5" onClick={() => openModal("action-edit", a)}><Icon name="edit" size={14} /></Btn>
                            {user.role !== "user" && <Btn variant="ghost" size="sm" className="p-1.5 text-red-400" onClick={() => deleteAction(a.id)}><Icon name="trash" size={14} /></Btn>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {filteredActions.length === 0 && (
                    <div className="text-center text-slate-500 py-16">
                      <Icon name="list" size={32} className="mx-auto mb-3 opacity-30" />
                      <p>Aucune action trouvée.</p>
                      <Btn className="mt-3 mx-auto" onClick={() => openModal("action-new")}><Icon name="plus" size={14} />Créer une action</Btn>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ─ GANTT ─ */}
          {view === "gantt" && (
            <div className="space-y-4">
              <div><h2 className="text-xl font-bold text-white">Diagramme de Gantt</h2>
                <p className="text-slate-400 text-sm">Planification temporelle des projets</p></div>
              <div className={`${cardBg} border rounded-xl p-5`}>
                <div className="flex gap-4 mb-4 text-xs flex-wrap">
                  {PROJECT_STATUTS.map(s => <div key={s} className="flex items-center gap-1.5"><Badge label={s} colorClass={STATUS_COLORS[s]} /></div>)}
                </div>
                <GanttChart projects={filteredProjects.length ? filteredProjects : projects.filter(p=>!p.archived)} />
              </div>
              <div className={`${cardBg} border rounded-xl p-5`}>
                <h3 className="text-sm font-medium text-slate-300 mb-4">Calendrier des échéances (actions)</h3>
                <div className="space-y-2">
                  {actions.filter(a => a.dueDate).sort((a,b) => new Date(a.dueDate)-new Date(b.dueDate)).slice(0,10).map(a => {
                    const overdue = isOverdue(a.dueDate, a.status);
                    const days = daysDiff(a.dueDate);
                    return (
                      <div key={a.id} className="flex items-center gap-3 text-sm">
                        <div className={`w-20 text-xs flex-shrink-0 ${overdue ? "text-red-400" : days !== null && days <= 7 ? "text-amber-400" : "text-slate-400"}`}>{fmtDate(a.dueDate)}</div>
                        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${overdue ? "bg-red-500" : "bg-slate-500"}`} />
                        <div className="flex-1 truncate text-slate-300">{a.description}</div>
                        <div className="text-xs text-slate-500">{a.responsible.split(" ")[0]}</div>
                        <Badge label={a.status} colorClass={STATUS_COLORS[a.status]} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ─ ALERTS ─ */}
          {view === "alerts" && (
            <div className="space-y-4">
              <div><h2 className="text-xl font-bold text-white">Alertes & Notifications</h2>
                <p className="text-slate-400 text-sm">{notifications.length} alerte(s) active(s)</p></div>
              {notifications.length === 0 && (
                <div className={`${cardBg} border rounded-xl p-10 text-center`}>
                  <Icon name="check" size={32} className="text-emerald-400 mx-auto mb-3" />
                  <p className="text-slate-300 font-medium">Aucune alerte active</p>
                  <p className="text-slate-500 text-sm">Tous vos projets et actions sont à jour.</p>
                </div>
              )}
              {notifications.map(n => (
                <div key={n.id} className={`border rounded-xl p-4 flex items-start gap-3 ${n.type === "danger" ? "bg-red-500/5 border-red-500/20" : "bg-amber-500/5 border-amber-500/20"}`}>
                  <Icon name="alert" size={16} className={n.type === "danger" ? "text-red-400 mt-0.5 flex-shrink-0" : "text-amber-400 mt-0.5 flex-shrink-0"} />
                  <div>
                    <p className={`text-sm ${n.type === "danger" ? "text-red-300" : "text-amber-300"}`}>{n.type === "danger" ? "Action en retard" : "Échéance proche"}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{n.msg}</p>
                  </div>
                </div>
              ))}
              {/* Summary */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <StatCard label="Actions en retard" value={overdueActions.length} icon="alert" color="red" />
                <StatCard label="Échéances dans 5j" value={actions.filter(a=>{ const d=daysDiff(a.dueDate); return d!==null&&d>=0&&d<=5&&a.status!=="Terminé"&&a.status!=="Annulé"; }).length} icon="calendar" color="amber" />
              </div>
            </div>
          )}

          {/* ─ USERS ─ */}
          {view === "users" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div><h2 className="text-xl font-bold text-white">Utilisateurs</h2>
                  <p className="text-slate-400 text-sm">{DEMO_USERS.length} utilisateurs</p></div>
                {user.role === "admin" && <Btn><Icon name="plus" size={14} />Inviter un utilisateur</Btn>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {DEMO_USERS.map(u => {
                  const userActions = actions.filter(a => a.responsible === u.name);
                  const done = userActions.filter(a=>a.status==="Terminé").length;
                  const late = userActions.filter(a=>isOverdue(a.dueDate,a.status)).length;
                  return (
                    <div key={u.id} className={`${cardBg} border rounded-xl p-5 hover:border-slate-500 transition-colors`}>
                      <div className="flex items-center gap-3 mb-4">
                        <Avatar initials={u.avatar} size="lg" />
                        <div>
                          <div className="font-semibold text-slate-100">{u.name}</div>
                          <div className="text-xs text-slate-500">{u.service}</div>
                          <Badge label={u.role === "admin" ? "Administrateur" : u.role === "manager" ? "Manager" : "Utilisateur"}
                            colorClass={u.role === "admin" ? "text-violet-400 bg-violet-400/10" : u.role === "manager" ? "text-cyan-400 bg-cyan-400/10" : "text-slate-400 bg-slate-700"} />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="bg-slate-700/50 rounded-lg p-2"><div className="font-bold text-slate-200">{userActions.length}</div><div className="text-slate-500">Actions</div></div>
                        <div className="bg-slate-700/50 rounded-lg p-2"><div className="font-bold text-emerald-400">{done}</div><div className="text-slate-500">Terminées</div></div>
                        <div className="bg-slate-700/50 rounded-lg p-2"><div className={`font-bold ${late > 0 ? "text-red-400" : "text-slate-200"}`}>{late}</div><div className="text-slate-500">Retards</div></div>
                      </div>
                      {userActions.length > 0 && (
                        <div className="mt-3">
                          <div className="text-xs text-slate-500 mb-1">Taux de complétion</div>
                          <ProgressBar value={Math.round((done/userActions.length)*100)} size="md" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ─ REPORTING ─ */}
          {view === "reporting" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div><h2 className="text-xl font-bold text-white">Reporting & Exports</h2>
                  <p className="text-slate-400 text-sm">Rapports d'avancement et indicateurs KPI</p></div>
                <div className="flex gap-2">
                  <Btn variant="secondary"><Icon name="download" size={14} />Export Excel</Btn>
                  <Btn variant="secondary"><Icon name="download" size={14} />Export PDF</Btn>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Taux de complétion" value={`${globalProgress}%`} icon="chart" color="cyan" />
                <StatCard label="Actions terminées" value={actions.filter(a=>a.status==="Terminé").length} sub={`sur ${actions.length}`} icon="check" color="emerald" />
                <StatCard label="Projets terminés" value={projects.filter(p=>p.status==="Terminé").length} icon="folder" color="violet" />
                <StatCard label="Taux de retard" value={`${actions.length ? Math.round((overdueActions.length/actions.length)*100) : 0}%`} icon="alert" color="red" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <DonutChart title="Statut des projets"
                  data={PROJECT_STATUTS.map(s => ({ label: s, value: projects.filter(p=>p.status===s).length, color: { "À lancer":"#64748b","En cours":"#06b6d4","En attente":"#f59e0b","Terminé":"#10b981","Annulé":"#475569" }[s] }))} />
                <DonutChart title="Priorité des actions ouvertes"
                  data={PRIORITIES.map(p => ({ label: p, value: openActions.filter(a=>a.priority===p).length, color: { Faible:"#10b981",Moyenne:"#f59e0b",Haute:"#f97316",Critique:"#ef4444" }[p] }))} />
                <MiniBarChart title="Avancement par projet"
                  data={projects.filter(p=>!p.archived).map(p => {
                    const pa = actions.filter(a=>a.projectId===p.id);
                    return { label: p.name, value: pa.length ? Math.round(pa.reduce((s,a)=>s+a.progress,0)/pa.length) : 0 };
                  })} />
                <MiniBarChart title="Actions par service"
                  data={SERVICES.map(s=>({ label: s, value: actions.filter(a=>a.service===s).length })).filter(d=>d.value>0)} />
              </div>
              {/* KPI Table */}
              <div className={`${cardBg} border rounded-xl p-5`}>
                <h3 className="text-sm font-semibold text-slate-300 mb-4">Tableau des KPI par projet</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        {["Projet","Statut","Responsable","Actions","Terminées","En retard","Avancement"].map(h=>(
                          <th key={h} className="text-left text-xs text-slate-500 font-medium pb-2 pr-4">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                      {projects.filter(p=>!p.archived).map(p => {
                        const pa = actions.filter(a=>a.projectId===p.id);
                        const done = pa.filter(a=>a.status==="Terminé").length;
                        const late = pa.filter(a=>isOverdue(a.dueDate,a.status)).length;
                        const prog = pa.length ? Math.round(pa.reduce((s,a)=>s+a.progress,0)/pa.length) : 0;
                        return (
                          <tr key={p.id} className="text-slate-300">
                            <td className="py-2 pr-4 font-medium">{p.name}</td>
                            <td className="py-2 pr-4"><Badge label={p.status} colorClass={STATUS_COLORS[p.status]} /></td>
                            <td className="py-2 pr-4 text-slate-400">{p.responsible.split(" ")[0]}</td>
                            <td className="py-2 pr-4 text-center">{pa.length}</td>
                            <td className="py-2 pr-4 text-center text-emerald-400">{done}</td>
                            <td className="py-2 pr-4 text-center">{late > 0 ? <span className="text-red-400">{late}</span> : <span className="text-slate-500">0</span>}</td>
                            <td className="py-2 w-32"><ProgressBar value={prog} size="sm" /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {modalType === "project-new" && <Modal title="Nouveau projet" onClose={closeModal}><ProjectForm onSave={saveProject} onClose={closeModal} /></Modal>}
      {modalType === "project-edit" && editTarget && <Modal title="Modifier le projet" onClose={closeModal}><ProjectForm project={editTarget} onSave={saveProject} onClose={closeModal} /></Modal>}
      {modalType === "action-new" && (
        <Modal title="Nouvelle action" onClose={closeModal} wide>
          <ActionForm projectId={selectedProject?.id || projects[0]?.id} actions={actions} onSave={saveAction} onClose={closeModal} />
        </Modal>
      )}
      {modalType === "action-edit" && editTarget && (
        <Modal title="Modifier l'action" onClose={closeModal} wide>
          <ActionForm action={editTarget} projectId={editTarget.projectId} actions={actions} onSave={saveAction} onClose={closeModal} />
        </Modal>
      )}
      {modalType === "action-view" && editTarget && (
        <Modal title={`Détail — ${editTarget.num}`} onClose={closeModal} wide>
          <ActionDetail action={editTarget} onClose={closeModal} onEdit={() => { setModalType("action-edit"); }} />
        </Modal>
      )}
    </div>
  );
}
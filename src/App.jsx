
import React, { useMemo, useState } from "react";
import {
  AlertTriangle, CheckCircle2, ClipboardList, ContactRound, Download,
  FileText, FolderOpen, HelpCircle, ReceiptText, Save, ShieldCheck, Users
} from "lucide-react";

const NL = String.fromCharCode(10);
const UNKNOWN = "Unknown / Not Listed";
const STATUS = ["Not Started", "In Progress", "Waiting", "Needs Review", "Done", "N/A"];
const DOC_STATUS = ["Unknown", "Found", "Missing", "Needs Review", "N/A"];
const OWNER_TYPES = ["Unknown", "Joint", "Individual", "Trust-Owned", "TOD", "POD", "Beneficiary", "Needs Review"];
const YES_NO = ["Yes", "No", "Unknown", "N/A"];
const READY = ["Yes", "No", "Unknown", "Needs Review", "N/A"];
const FAMILY_GROUPS = ["Immediate Family", "Extended Family / Trusted Helper", "Notify Only"];
const BACKUP = ["Local Download Folder", "iCloud Drive", "Google Drive Folder", "OneDrive Folder", "Dropbox Folder", "External Drive"];
const PHASES = ["First 24-72 Hours", "First Week", "First 2-4 Weeks", "First 30-90 Days", "Do Not Rush"];

const startFamily = [
  { id: 1, group: "Immediate Family", name: "Surviving Spouse", relationship: "Spouse", role: "Primary Decision Maker", phone: "", email: "", notify: true, notes: "Primary person being supported." },
  { id: 2, group: "Immediate Family", name: "Child / Helper 1", relationship: "Adult Child", role: "Financial Coordinator", phone: "", email: "", notify: true, notes: "Bank, advisor, and account calls." },
  { id: 3, group: "Extended Family / Trusted Helper", name: "Trusted Friend / Relative", relationship: "Friend or Relative", role: "Backup Helper", phone: "", email: "", notify: false, notes: "Can take notes or attend appointments." },
];

const startTasks = [
  { id: 1, phase: "Planning Ahead", title: "Confirm location of will and/or trust documents", assignedTo: "Surviving Spouse", status: "Not Started", priority: "High", notes: "Identify location and attorney; do not judge legal validity." },
  { id: 2, phase: "Planning Ahead", title: "Assign immediate family and trusted helper roles", assignedTo: "Surviving Spouse", status: "In Progress", priority: "High", notes: "Separate decision-makers, helpers, backups, and notify-only people." },
  { id: 3, phase: "Planning Ahead", title: "List household bills and autopay sources", assignedTo: "Child / Helper 1", status: "Not Started", priority: "High", notes: "Goal is continuity, not financial advice." },
  { id: 4, phase: "Planning Ahead", title: "Identify password and digital access instruction location", assignedTo: "Trusted Friend / Relative", status: "Not Started", priority: "High", notes: "Do not store raw passwords unless protected. Focus on where access instructions are located." },
  { id: 5, phase: "First 24-72 Hours", title: "Obtain legal pronouncement of death", assignedTo: "Surviving Spouse", status: "Not Started", priority: "Critical", notes: "Hospital or hospice often handles this. If unexpected at home, call emergency services." },
  { id: 6, phase: "First 24-72 Hours", title: "Notify immediate family and trusted helper", assignedTo: "Surviving Spouse", status: "Not Started", priority: "High", notes: "Have at least one helper take notes, track calls, and attend appointments if possible." },
  { id: 7, phase: "First 24-72 Hours", title: "Choose funeral, cremation, clergy, cemetery, or veteran burial contact", assignedTo: "Surviving Spouse", status: "Not Started", priority: "High", notes: "If veteran benefits may apply, locate DD-214 or military records." },
  { id: 8, phase: "First Week", title: "Order certified death certificates", assignedTo: "Surviving Spouse", status: "Not Started", priority: "High", notes: "Many institutions require certified copies. Initial planning count is often 10-20." },
  { id: 9, phase: "First Week", title: "Locate essential documents", assignedTo: "Child / Helper 1", status: "Not Started", priority: "High", notes: "Will, trust, marriage certificate, insurance, statements, tax returns, deeds, titles, military records, and password instructions." },
  { id: 10, phase: "First Week", title: "Verify Social Security notification and survivor benefit questions", assignedTo: "Child / Helper 1", status: "Not Started", priority: "High", notes: "Funeral home may notify SSA, but family should verify and ask about survivor benefits." },
  { id: 11, phase: "First Week", title: "Identify critical bills that must continue", assignedTo: "Child / Helper 1", status: "Not Started", priority: "High", notes: "Mortgage/rent, utilities, insurance, car payments, phone, internet, and security systems." },
  { id: 12, phase: "First 2-4 Weeks", title: "Meet with estate attorney", assignedTo: "Surviving Spouse", status: "Not Started", priority: "High", notes: "Especially important if accounts, property, trust, blended family, or unknown documents exist." },
  { id: 13, phase: "First 2-4 Weeks", title: "Contact banks and investment firms", assignedTo: "Child / Helper 1", status: "Not Started", priority: "High", notes: "Ask what documents are required, how accounts are titled, and whether automatic payments continue." },
  { id: 14, phase: "First 2-4 Weeks", title: "Create master financial list", assignedTo: "Child / Helper 1", status: "Not Started", priority: "High", notes: "List institutions, account types, autopay status, contacts, and next actions." },
  { id: 15, phase: "First 30-90 Days", title: "Prepare tax question list for tax professional", assignedTo: "Child / Helper 1", status: "Not Started", priority: "Medium", notes: "Final personal return, estate/trust return, inherited retirement accounts, capital gains, and records may apply." },
  { id: 16, phase: "First 30-90 Days", title: "Review pension, annuity, IRA, and retirement income decisions", assignedTo: "Child / Helper 1", status: "Not Started", priority: "High", notes: "Ask advisor/tax professional before moving or withdrawing funds." },
  { id: 17, phase: "Do Not Rush", title: "Do not close accounts, cancel insurance, sell property, or distribute belongings before review", assignedTo: "Surviving Spouse", status: "Not Started", priority: "High", notes: "Some actions can create legal, tax, probate, coverage, or family problems." },
];

const startDocs = [
  { id: 1, category: "Legal", title: "Will", status: "Unknown", location: "", assignedTo: "Surviving Spouse", notes: "Original location matters." },
  { id: 2, category: "Legal", title: "Trust", status: "Unknown", location: "", assignedTo: "Surviving Spouse", notes: "Mark N/A if none." },
  { id: 3, category: "Military", title: "DD-214 / Military Papers", status: "Unknown", location: "", assignedTo: "Child / Helper 1", notes: "Needed if veteran benefits may apply." },
  { id: 4, category: "Digital", title: "Password Manager / Digital Access", status: "Unknown", location: "", assignedTo: "Trusted Friend / Relative", notes: "Do not store raw passwords unless protected." },
];

const startAccounts = [
  { id: 1, type: "Checking", institution: "", ownerType: "Unknown", bills: true, beneficiaryKnown: "Unknown", assignedTo: "Child / Helper 1", notes: "Which account pays household bills?" },
  { id: 2, type: "Brokerage", institution: "", ownerType: "Unknown", bills: false, beneficiaryKnown: "Unknown", assignedTo: "Child / Helper 1", notes: "Ask institution/advisor about title and transfer process." },
];

const startVendors = [
  { id: 1, category: "Utility", name: "Electric Company", account: "", autopay: "Unknown", paidFrom: UNKNOWN, contact: UNKNOWN, phone: "", website: "", status: "Needs Review", assignedTo: "Surviving Spouse", notes: "Confirm account owner and autopay source." },
  { id: 2, category: "Debt", name: "Mortgage / HELOC", account: "", autopay: "Unknown", paidFrom: UNKNOWN, contact: UNKNOWN, phone: "", website: "", status: "Needs Review", assignedTo: "Child / Helper 1", notes: "Do not stop payments without review." },
];

const startContacts = [
  { id: 1, category: "Professional", name: "Estate Attorney", organization: "", role: "Legal", phone: "", email: "", website: "", priority: "High", notes: "Ask about authority, probate, trust, and what not to do yet." },
  { id: 2, category: "Professional", name: "Financial Advisor", organization: "", role: "Financial", phone: "", email: "", website: "", priority: "High", notes: "Ask about title, beneficiaries, income changes, and transfers." },
  { id: 3, category: "Government", name: "Social Security", organization: "SSA", role: "Benefits", phone: "", email: "", website: "", priority: "High", notes: "Verify notification and survivor benefit questions." },
];

const proQuestions = {
  Attorney: ["Which documents are needed first?", "Who has authority to act?", "Is probate likely required?", "What should the family avoid doing before legal review?"],
  Advisor: ["How are accounts titled?", "Are beneficiaries current?", "Which income sources stop or continue?", "Are there IRA, annuity, or pension decisions to review?"],
  Tax: ["Is a final personal tax return needed?", "Is an estate or trust return needed?", "Are inherited retirement accounts involved?", "What records should be saved?"],
  Insurance: ["Which policies remain active?", "Which policies require a claim?", "What documents are needed?", "Should home or auto coverage continue unchanged?"],
};

const cautions = [
  "Do not rush to close accounts until ownership and bill payments are understood.",
  "Do not cancel insurance without confirming coverage needs.",
  "Do not distribute belongings before legal responsibilities are understood.",
  "Do not sell property or investments without legal/tax review.",
  "Do not empty retirement accounts without asking about tax consequences.",
  "Do not assume automatic payments will continue.",
  "Do not assume all accounts transfer the same way.",
  "Do not rely on memory; keep notes and reference numbers.",
];

function runTests() {
  console.assert(startFamily.length > 0, "family seed data exists");
  console.assert(startTasks.every((x) => STATUS.includes(x.status)), "task statuses valid");
  console.assert(startDocs.every((x) => DOC_STATUS.includes(x.status)), "doc statuses valid");
  console.assert(startAccounts.every((x) => OWNER_TYPES.includes(x.ownerType)), "account owner types valid");
  console.assert(startVendors.every((x) => STATUS.includes(x.status)), "vendor statuses valid");
  console.assert(cautions.length > 0, "cautions exist");
}
runTests();

function unique(values) {
  return Array.from(new Set(values.map((v) => String(v || "").trim()).filter(Boolean)));
}

function setField(setter, id, field, value) {
  setter((rows) => rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
}

function Pick({ value, options, onChange }) {
  const list = value && !options.includes(value) ? [...options, value] : options;
  return (
    <select value={value || list[0] || UNKNOWN} onChange={(e) => onChange(e.target.value)}>
      {list.map((item) => <option key={item} value={item}>{item}</option>)}
    </select>
  );
}

function Stat({ icon: Icon, title, text }) {
  return (
    <div className="card stat">
      <div className="iconbox"><Icon size={20} /></div>
      <div><div><b>{title}</b></div><div className="small subtle">{text}</div></div>
    </div>
  );
}

function StorageGate({ storage, setStorage, backup }) {
  const ready = storage.location.trim().length > 2 && storage.acknowledged && storage.firstBackup;
  return (
    <div className="app">
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="card orange">
          <div className="row">
            <div className="iconbox"><FolderOpen size={28} /></div>
            <div><h1>Storage Setup Required</h1><p className="subtle">Choose where backup files will be kept before continuing.</p></div>
          </div>
          <div className="card" style={{ marginTop: 20 }}>
            <b>Important:</b> browser storage alone is not enough. Save a backup file in a known folder.
          </div>
          <div className="grid" style={{ marginTop: 20 }}>
            <input value={storage.location} onChange={(e) => setStorage((s) => ({ ...s, location: e.target.value }))} placeholder="Documents / Trusted Family Plan Backup" />
            <Pick value={storage.method} options={BACKUP} onChange={(v) => setStorage((s) => ({ ...s, method: v }))} />
            <label className="row">
              <input style={{ width: "auto" }} type="checkbox" checked={storage.acknowledged} onChange={(e) => setStorage((s) => ({ ...s, acknowledged: e.target.checked }))} />
              I understand local browser storage alone is not a complete backup.
            </label>
            <div className="card">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div><b>Create first backup file</b><div className="small subtle">Move it to the folder named above.</div>{storage.firstBackup && <span className="badge green">First backup created</span>}</div>
                <button className="btn primary" onClick={backup} disabled={!storage.location || !storage.acknowledged}><Save size={16} />Create Backup</button>
              </div>
            </div>
            <div className="row" style={{ justifyContent: "flex-end" }}>
              <button className="btn primary" disabled={!ready} onClick={() => setStorage((s) => ({ ...s, completed: true }))}>Continue to App</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlanGuide({ goTab, goPhase }) {
  return (
    <div className="grid grid2 space">
      <div className="card blue">
        <div className="row"><ClipboardList size={20} /><h2>1. Build the Plan First</h2></div>
        <p className="small subtle" style={{ lineHeight: 1.6, marginTop: 8 }}>Enter shared family data: helpers, contacts, documents, accounts, vendors, bills, and professional questions. The goal is to make unknowns visible while there is time to fix them.</p>
        <div className="grid grid3" style={{ marginTop: 16 }}>
          {[
            ["Family", "family"], ["Contacts", "contacts"], ["Documents", "docs"],
            ["Accounts", "accounts"], ["Vendors/Bills", "vendors"], ["Questions", "questions"],
          ].map(([label, tab]) => <button key={tab} className="btn" onClick={() => goTab(tab)}>{label}</button>)}
        </div>
      </div>
      <div className="card orange">
        <div className="row"><AlertTriangle size={20} /><h2>2. Use the Timeline When Needed</h2></div>
        <p className="small subtle" style={{ lineHeight: 1.6, marginTop: 8 }}>The action side uses the same shared data but organizes it by time period. Go to Checklist and work by phase.</p>
        <div className="row" style={{ marginTop: 16 }}>
          {PHASES.map((phase) => <button key={phase} className="btn" onClick={() => goPhase(phase)}>{phase}</button>)}
        </div>
      </div>
    </div>
  );
}

function Dashboard({ summary, report, addTask }) {
  return (
    <div className="two-col">
      <div className="card">
        <h2>Not Done / Gap Summary</h2>
        <div style={{ marginTop: 16 }}>
          <h3>Open High/Critical Tasks</h3>
          <div className="list">
            {summary.high.map((t) => <div key={t.id} className="item"><b>{t.title}</b><br /><span className="small subtle">{t.phase} - {t.assignedTo} - {t.status}</span></div>)}
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <h3>Warnings</h3>
          <div className="list">
            {summary.warnings.map((w, i) => <div key={i} className="item row" style={{ justifyContent: "space-between" }}><span>{w}</span><button className="btn" onClick={() => addTask(w)}>Make Task</button></div>)}
          </div>
        </div>
      </div>
      <div className="card"><h2>Generated Summary Text</h2><textarea className="report" value={report} readOnly /></div>
    </div>
  );
}

function Questions() {
  return (
    <div className="grid grid2">
      {Object.entries(proQuestions).map(([role, items]) => <div key={role} className="card"><div className="row"><HelpCircle size={18} /><h2>Questions for {role}</h2></div><div className="list" style={{ marginTop: 12 }}>{items.map((q, i) => <div key={i} className="item">{q}</div>)}</div></div>)}
      <div className="card" style={{ gridColumn: "1 / -1" }}><div className="row"><ShieldCheck size={18} /><h2>Slow Down and Review First</h2></div><div className="grid grid2" style={{ marginTop: 12 }}>{cautions.map((c, i) => <div key={i} className="item">{c}</div>)}</div></div>
    </div>
  );
}

export default function App() {
  const [storage, setStorage] = useState({ completed: false, location: "", method: "Local Download Folder", acknowledged: false, firstBackup: false });
  const [tab, setTab] = useState("dashboard");
  const [selectedPhase, setSelectedPhase] = useState("");
  const [family, setFamily] = useState(startFamily);
  const [tasks, setTasks] = useState(startTasks);
  const [docs, setDocs] = useState(startDocs);
  const [accounts, setAccounts] = useState(startAccounts);
  const [vendors, setVendors] = useState(startVendors);
  const [contacts, setContacts] = useState(startContacts);
  const [calls, setCalls] = useState([{ id: 1, date: "", organization: UNKNOWN, person: UNKNOWN, reference: "", assignedTo: "Surviving Spouse", nextStep: "", notes: "" }]);
  const [intake, setIntake] = useState({ hasWill: "Unknown", hasTrust: "Unknown", hasAttorney: "Unknown", hasAdvisor: "Unknown", veteran: false, minorChildren: false, blendedFamily: false, digitalAccessKnown: "Unknown" });

  const assignees = useMemo(() => ["Unassigned", ...unique(family.filter((p) => p.group !== "Notify Only").map((p) => p.name))], [family]);
  const accountChoices = useMemo(() => [UNKNOWN, ...unique(accounts.map((a) => a.institution ? `${a.type} - ${a.institution}` : a.type))], [accounts]);
  const contactChoices = useMemo(() => [UNKNOWN, ...unique([...contacts.map((c) => c.name), ...family.map((p) => p.name)])], [contacts, family]);
  const orgChoices = useMemo(() => [UNKNOWN, ...unique([...contacts.flatMap((c) => [c.organization, c.name]), ...vendors.map((v) => v.name), ...accounts.map((a) => a.institution)])], [contacts, vendors, accounts]);

  const summary = useMemo(() => {
    const high = tasks.filter((t) => !["Done", "N/A"].includes(t.status) && ["High", "Critical"].includes(t.priority));
    const docGaps = docs.filter((d) => ["Unknown", "Missing", "Needs Review"].includes(d.status));
    const acctGaps = accounts.filter((a) => ["Unknown", "Needs Review"].includes(a.ownerType) || a.beneficiaryKnown === "Unknown");
    const vendorGaps = vendors.filter((v) => !["Done", "N/A"].includes(v.status));
    const contactGaps = contacts.filter((c) => c.priority === "High" && !c.phone && !c.email && !c.website);
    const warnings = [];
    if (intake.hasWill !== "Yes") warnings.push("Will status is not confirmed.");
    if (intake.hasTrust === "Unknown") warnings.push("Trust status is unknown.");
    if (intake.hasAttorney !== "Yes") warnings.push("Estate attorney contact is not confirmed.");
    if (intake.hasAdvisor !== "Yes") warnings.push("Financial advisor contact is not confirmed.");
    if (intake.veteran && docs.find((d) => d.title.includes("DD-214"))?.status !== "Found") warnings.push("Veteran flag is on, but DD-214 is not marked Found.");
    if (intake.digitalAccessKnown !== "Yes") warnings.push("Digital access is not confirmed.");
    if (intake.minorChildren) warnings.push("Minor children/dependents selected. Add guardian and benefit questions for attorney review.");
    if (intake.blendedFamily) warnings.push("Blended family situation selected. Add ownership and beneficiary questions for attorney review.");
    const done = tasks.filter((t) => ["Done", "N/A"].includes(t.status)).length;
    return { high, docGaps, acctGaps, vendorGaps, contactGaps, warnings, completion: Math.round((done / Math.max(tasks.length, 1)) * 100), immediate: family.filter((p) => p.group === "Immediate Family").length, extended: family.filter((p) => p.group === "Extended Family / Trusted Helper").length };
  }, [tasks, docs, accounts, vendors, contacts, family, intake]);

  const report = [
    "Trusted Family Continuity Guide", "", `Completion: ${summary.completion}%`, "",
    "Open High/Critical Tasks:", ...summary.high.map((t) => `- ${t.title} - ${t.assignedTo} - ${t.status}`), "",
    "Document Gaps:", ...summary.docGaps.map((d) => `- ${d.title} - ${d.status}`), "",
    "Account Reviews:", ...summary.acctGaps.map((a) => `- ${a.type} - ${a.ownerType} - Beneficiary: ${a.beneficiaryKnown}`), "",
    "Vendor/Bill Reviews:", ...summary.vendorGaps.map((v) => `- ${v.name} - ${v.status}`), "",
    "Contact Gaps:", ...summary.contactGaps.map((c) => `- ${c.name} - ${c.role}`), "",
    "Warnings:", ...summary.warnings.map((w) => `- ${w}`),
  ].join(NL);

  const Assignee = (props) => <Pick {...props} options={assignees} />;
  const goPhase = (phase) => { setSelectedPhase(phase); setTab("checklist"); };
  const addTask = (text) => { setTasks((rows) => [...rows, { id: Date.now(), phase: "Planning Ahead", title: text, assignedTo: "Unassigned", status: "Not Started", priority: "Medium", notes: "Generated from dashboard warning." }]); setTab("checklist"); };
  const backup = () => {
    const data = { app: "Trusted Family Continuity Guide", date: new Date().toISOString(), storage, intake, family, tasks, docs, accounts, vendors, contacts, calls };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Trusted-Family-Plan-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStorage((s) => ({ ...s, firstBackup: true }));
  };

  if (!storage.completed) return <StorageGate storage={storage} setStorage={setStorage} backup={backup} />;

  const visibleTasks = selectedPhase ? tasks.filter((t) => t.phase === selectedPhase) : tasks;

  return (
    <div className="app">
      <div className="container">
        <div className="header">
          <div><h1>Trusted Family Continuity Guide</h1><p className="subtle">What to do. When to do it.</p></div>
          <div className="row"><button className="btn" onClick={() => window.print()}><Download size={16} />Print</button><button className="btn primary" onClick={() => navigator.clipboard?.writeText(report)}><ClipboardList size={16} />Copy Summary</button></div>
        </div>

        <div className="card green space"><div className="row" style={{ justifyContent: "space-between" }}><div className="small"><b>Storage Ready:</b> {storage.location} - {storage.method}</div><button className="btn" onClick={backup}><Save size={16} />Download Backup Now</button></div></div>

        <PlanGuide goTab={setTab} goPhase={goPhase} />

        <div className="card space"><b>Shared Data Model:</b> Family, contacts, documents, accounts, vendors, bills, and call history are entered once. Planning screens use them to build readiness; the checklist uses the same data to drive what to do and when to do it.</div>

        <div className="grid grid4 space">
          <Stat icon={CheckCircle2} title={`${summary.completion}% Complete`} text="Checklist done or N/A." />
          <Stat icon={AlertTriangle} title={`${summary.high.length} High/Critical Open`} text="Top items needing attention." />
          <Stat icon={FileText} title={`${summary.docGaps.length} Document Gaps`} text="Missing, unknown, or review." />
          <Stat icon={Users} title={`${summary.immediate} Immediate Family`} text="Core decision team." />
          <Stat icon={Users} title={`${summary.extended} Trusted Helpers`} text="Backup helpers." />
          <Stat icon={ReceiptText} title={`${summary.vendorGaps.length} Vendor/Bill Reviews`} text="Utilities and bills." />
          <Stat icon={ContactRound} title={`${summary.contactGaps.length} Contact Gaps`} text="High-priority contacts." />
        </div>

        <div className="tabs">
          {["dashboard","intake","family","checklist","docs","accounts","vendors","contacts","calls","questions"].map((name) => <button key={name} className={`tab ${tab === name ? "active" : ""}`} onClick={() => setTab(name)}>{name}</button>)}
        </div>

        {tab === "dashboard" && <Dashboard summary={summary} report={report} addTask={addTask} />}

        {tab === "intake" && <div className="card"><h2>Readiness Interview</h2><div className="grid grid3" style={{ marginTop: 16 }}>{[["hasWill","Will exists?"],["hasTrust","Trust exists?"],["hasAttorney","Estate attorney known?"],["hasAdvisor","Financial advisor known?"],["digitalAccessKnown","Digital access known?"]].map(([k,l]) => <div key={k}><label>{l}</label><Pick value={intake[k]} options={READY} onChange={(v) => setIntake((s) => ({...s,[k]:v}))} /></div>)}{[["veteran","Veteran benefits may apply"],["minorChildren","Minor children/dependents"],["blendedFamily","Blended family situation"]].map(([k,l]) => <label key={k} className="row item"><input style={{width:"auto"}} type="checkbox" checked={intake[k]} onChange={(e) => setIntake((s) => ({...s,[k]:e.target.checked}))} />{l}</label>)}</div></div>}

        {tab === "family" && <div className="card"><h2>Immediate Family / Extended Family</h2><div className="list" style={{ marginTop: 16 }}>{family.map((p) => <div key={p.id} className="item grid grid8"><Pick value={p.group} options={FAMILY_GROUPS} onChange={(v) => setField(setFamily,p.id,"group",v)} /><input value={p.name} onChange={(e) => setField(setFamily,p.id,"name",e.target.value)} placeholder="Name" /><input value={p.relationship} onChange={(e) => setField(setFamily,p.id,"relationship",e.target.value)} placeholder="Relationship" /><input value={p.role} onChange={(e) => setField(setFamily,p.id,"role",e.target.value)} placeholder="Role" /><input value={p.phone} onChange={(e) => setField(setFamily,p.id,"phone",e.target.value)} placeholder="Phone" /><input value={p.email} onChange={(e) => setField(setFamily,p.id,"email",e.target.value)} placeholder="Email" /><label className="row"><input style={{width:"auto"}} type="checkbox" checked={p.notify} onChange={(e) => setField(setFamily,p.id,"notify",e.target.checked)} />Notify</label><input value={p.notes} onChange={(e) => setField(setFamily,p.id,"notes",e.target.value)} placeholder="Notes" /></div>)}</div><button className="btn" style={{marginTop:16}} onClick={() => setFamily((rows) => [...rows,{id:Date.now(),group:"Extended Family / Trusted Helper",name:"",relationship:"",role:"",phone:"",email:"",notify:false,notes:""}])}>Add Family / Helper</button></div>}

        {tab === "checklist" && <div className="card"><h2>Action Checklist: What to Do and When to Do It</h2><p className="small subtle" style={{marginTop:8}}>Build the plan ahead of time, then use these time periods when action is required.</p><div className="row" style={{marginTop:12}}><button className="btn" onClick={() => setSelectedPhase("")}>All Phases</button>{PHASES.map((p) => <button key={p} className="btn" onClick={() => setSelectedPhase(p)}>{p}</button>)}</div><div className="list" style={{ marginTop: 16 }}>{visibleTasks.map((t) => <div key={t.id} className="item"><div className="row"><span className="badge">{t.status}</span><span className="badge">{t.phase}</span><span className="badge">{t.priority}</span><b>{t.title}</b></div><p className="small subtle" style={{marginTop:8}}>{t.notes}</p><div className="grid grid2" style={{marginTop:10}}><Pick value={t.status} options={STATUS} onChange={(v) => setField(setTasks,t.id,"status",v)} /><Assignee value={t.assignedTo} onChange={(v) => setField(setTasks,t.id,"assignedTo",v)} /></div></div>)}</div><button className="btn" style={{marginTop:16}} onClick={() => setTasks((rows) => [...rows,{id:Date.now(),phase:"Planning Ahead",title:"New custom task",assignedTo:"Unassigned",status:"Not Started",priority:"Medium",notes:""}])}>Add Custom Task</button></div>}

        {tab === "docs" && <div className="card"><h2>Document Tracker</h2><div className="list" style={{marginTop:16}}>{docs.map((d) => <div key={d.id} className="item grid grid6"><div><b>{d.title}</b><div className="small subtle">{d.category}</div></div><Pick value={d.status} options={DOC_STATUS} onChange={(v) => setField(setDocs,d.id,"status",v)} /><input value={d.location} onChange={(e) => setField(setDocs,d.id,"location",e.target.value)} placeholder="Location" /><Assignee value={d.assignedTo} onChange={(v) => setField(setDocs,d.id,"assignedTo",v)} /><input value={d.notes} onChange={(e) => setField(setDocs,d.id,"notes",e.target.value)} placeholder="Notes" /></div>)}</div></div>}

        {tab === "accounts" && <div className="card"><h2>Account & Asset Inventory</h2><div className="list" style={{marginTop:16}}>{accounts.map((a) => <div key={a.id} className="item grid grid7"><input value={a.type} onChange={(e) => setField(setAccounts,a.id,"type",e.target.value)} placeholder="Type" /><input value={a.institution} onChange={(e) => setField(setAccounts,a.id,"institution",e.target.value)} placeholder="Institution" /><Pick value={a.ownerType} options={OWNER_TYPES} onChange={(v) => setField(setAccounts,a.id,"ownerType",v)} /><Pick value={a.beneficiaryKnown} options={YES_NO} onChange={(v) => setField(setAccounts,a.id,"beneficiaryKnown",v)} /><label className="row"><input style={{width:"auto"}} type="checkbox" checked={a.bills} onChange={(e) => setField(setAccounts,a.id,"bills",e.target.checked)} />Pays Bills</label><Assignee value={a.assignedTo} onChange={(v) => setField(setAccounts,a.id,"assignedTo",v)} /><input value={a.notes} onChange={(e) => setField(setAccounts,a.id,"notes",e.target.value)} placeholder="Notes" /></div>)}</div><button className="btn" style={{marginTop:16}} onClick={() => setAccounts((rows) => [...rows,{id:Date.now(),type:"",institution:"",ownerType:"Unknown",bills:false,beneficiaryKnown:"Unknown",assignedTo:"Unassigned",notes:""}])}>Add Account</button></div>}

        {tab === "vendors" && <div className="card"><h2>Vendors / Utilities / Bills</h2><div className="list" style={{marginTop:16}}>{vendors.map((v) => <div key={v.id} className="item grid grid8"><input value={v.category} onChange={(e) => setField(setVendors,v.id,"category",e.target.value)} placeholder="Category" /><input value={v.name} onChange={(e) => setField(setVendors,v.id,"name",e.target.value)} placeholder="Vendor" /><input value={v.account} onChange={(e) => setField(setVendors,v.id,"account",e.target.value)} placeholder="Acct" /><Pick value={v.autopay} options={YES_NO} onChange={(x) => setField(setVendors,v.id,"autopay",x)} /><Pick value={v.paidFrom} options={accountChoices} onChange={(x) => setField(setVendors,v.id,"paidFrom",x)} /><input value={v.phone} onChange={(e) => setField(setVendors,v.id,"phone",e.target.value)} placeholder="Phone" /><Pick value={v.status} options={STATUS} onChange={(x) => setField(setVendors,v.id,"status",x)} /><Assignee value={v.assignedTo} onChange={(x) => setField(setVendors,v.id,"assignedTo",x)} /><input value={v.website} onChange={(e) => setField(setVendors,v.id,"website",e.target.value)} placeholder="Website" /><Pick value={v.contact} options={contactChoices} onChange={(x) => setField(setVendors,v.id,"contact",x)} /><input value={v.notes} onChange={(e) => setField(setVendors,v.id,"notes",e.target.value)} placeholder="Notes" /></div>)}</div><button className="btn" style={{marginTop:16}} onClick={() => setVendors((rows) => [...rows,{id:Date.now(),category:"",name:"",account:"",autopay:"Unknown",paidFrom:UNKNOWN,contact:UNKNOWN,phone:"",website:"",status:"Needs Review",assignedTo:"Unassigned",notes:""}])}>Add Vendor</button></div>}

        {tab === "contacts" && <div className="card"><h2>Contact List</h2><div className="list" style={{marginTop:16}}>{contacts.map((c) => <div key={c.id} className="item grid grid8"><input value={c.category} onChange={(e) => setField(setContacts,c.id,"category",e.target.value)} placeholder="Category" /><input value={c.name} onChange={(e) => setField(setContacts,c.id,"name",e.target.value)} placeholder="Name" /><input value={c.organization} onChange={(e) => setField(setContacts,c.id,"organization",e.target.value)} placeholder="Org" /><input value={c.role} onChange={(e) => setField(setContacts,c.id,"role",e.target.value)} placeholder="Role" /><input value={c.phone} onChange={(e) => setField(setContacts,c.id,"phone",e.target.value)} placeholder="Phone" /><input value={c.email} onChange={(e) => setField(setContacts,c.id,"email",e.target.value)} placeholder="Email" /><input value={c.website} onChange={(e) => setField(setContacts,c.id,"website",e.target.value)} placeholder="Website" /><input value={c.priority} onChange={(e) => setField(setContacts,c.id,"priority",e.target.value)} placeholder="Priority" /><input value={c.notes} onChange={(e) => setField(setContacts,c.id,"notes",e.target.value)} placeholder="Notes" /></div>)}</div><button className="btn" style={{marginTop:16}} onClick={() => setContacts((rows) => [...rows,{id:Date.now(),category:"",name:"",organization:"",role:"",phone:"",email:"",website:"",priority:"",notes:""}])}>Add Contact</button></div>}

        {tab === "calls" && <div className="card"><h2>Call Log</h2><div className="list" style={{marginTop:16}}>{calls.map((c) => <div key={c.id} className="item grid grid4"><input value={c.date} onChange={(e) => setField(setCalls,c.id,"date",e.target.value)} placeholder="Date" /><Pick value={c.organization} options={orgChoices} onChange={(x) => setField(setCalls,c.id,"organization",x)} /><Pick value={c.person} options={contactChoices} onChange={(x) => setField(setCalls,c.id,"person",x)} /><input value={c.reference} onChange={(e) => setField(setCalls,c.id,"reference",e.target.value)} placeholder="Reference #" /><Assignee value={c.assignedTo} onChange={(x) => setField(setCalls,c.id,"assignedTo",x)} /><input value={c.nextStep} onChange={(e) => setField(setCalls,c.id,"nextStep",e.target.value)} placeholder="Next step" /><textarea value={c.notes} onChange={(e) => setField(setCalls,c.id,"notes",e.target.value)} placeholder="Notes" /></div>)}</div><button className="btn" style={{marginTop:16}} onClick={() => setCalls((rows) => [...rows,{id:Date.now(),date:"",organization:UNKNOWN,person:UNKNOWN,reference:"",assignedTo:"Unassigned",nextStep:"",notes:""}])}>Add Call</button></div>}

        {tab === "questions" && <Questions />}
      </div>
    </div>
  );
}

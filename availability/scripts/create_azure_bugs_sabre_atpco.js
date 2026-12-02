// Creates the consolidated SabreAtpco V2 bugs in Azure DevOps as children of User Story 67726, assigned to the SabreAtpco developer,
// with the evidence screenshot (bug_highlight.png) embedded inline in Description and Repro Steps and the full JSON chain attached.
// Usage (PowerShell):  $env:ADO_PAT="<PAT with Work Items Read & Write>"; node create_azure_bugs_sabre_atpco.js --create
//   without --create it is a dry run. The PAT is read from the environment only and never written anywhere.
// Inputs (next to this script): sabre_atpco_bugs_for_azure.json, evidence_sabre_atpco/<BUG_ID>/*.  Output: ado_bug_map_sabre_atpco.json.
const fs = require("fs"), path = require("path");
const ORG = process.env.ADO_ORG_URL || "https://dev.azure.com/tilde-technology";
const PROJECT = process.env.ADO_PROJECT || "NDCIntegrations";
const PARENT = Number(process.env.ADO_PARENT_ID || 67726);
const ASSIGNEE = process.env.ADO_ASSIGNEE || "abdelrahman.said@tildetech.ae";
const PAT = process.env.ADO_PAT;
const LIVE = process.argv.includes("--create");
const DIR = __dirname, P = encodeURIComponent(PROJECT), V = "api-version=7.1";
// Semantic duplicates / related items among existing open SabreAtpco bugs (decided after reviewing their titles).
const DUP_OF = JSON.parse(process.env.ADO_DUP_OF || "{}");      // { ROOT: existingId } -> not created
const RELATED = JSON.parse(process.env.ADO_RELATED || "{}");    // { ROOT: [ids] } -> created and linked as Related
const bugs = JSON.parse(fs.readFileSync(path.join(DIR, "sabre_atpco_bugs_for_azure.json"), "utf8"));
const esc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const auth = () => ({ Authorization: "Basic " + Buffer.from(":" + PAT).toString("base64") });
async function ado(method, url, body, ct = "application/json") {
  const r = await fetch(url, { method, headers: { ...auth(), "Content-Type": ct }, body: body === undefined ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body) });
  const t = await r.text(); if (!r.ok) { let msg = t.slice(0, 400); try { msg = JSON.parse(t).message || msg; } catch {} const e = new Error(`${method} ${url.replace(/\?.*/, "")} -> HTTP ${r.status}: ${msg}`); e.status = r.status; e.body = t; throw e; }
  return t ? JSON.parse(t) : {};
}
const img = url => `<p><img src="${url}" alt="Bug Evidence Screenshot" style="max-width:100%" /></p>`;
const description = (b, shot) => `<p>${esc(b.summary)}</p>${shot ? img(shot) : ""}`;
const repro = (b, shot) => [
  `<p>${esc(b.summary)}</p>`, shot ? img(shot) : "",
  `<b>Steps to Reproduce</b><ol>${b.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`,
  `<b>Actual Result</b><p>${esc(b.actual)}</p>`, `<b>Expected Result</b><p>${esc(b.expected)}</p>`,
  `<b>Affected Supplier / Version</b><p>SabreAtpco / V2</p>`, `<b>Affected Endpoint</b><p>${esc(b.endpoint)}</p>`,
  `<b>Correlation ID / Trace ID</b><ul>${(b.traces.length ? b.traces : ["n/a"]).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`,
  `<b>Linked master test cases</b><p>${esc(b.cases.join(", "))}</p>`,
  `<p><i>Full request/response JSON for every endpoint in the scenario is attached (00_chain_index.json lists URL, HTTP status and CorrelationId per step).</i></p>`].join("");
(async () => {
  console.log(`${bugs.length} bugs → ${ORG}/${PROJECT}, parent User Story ${PARENT}, assignee ${ASSIGNEE} (${LIVE ? "LIVE" : "DRY RUN"})`);
  if (!LIVE) { bugs.forEach(b => console.log(`- ${b.id} [Sev ${b.sev}, P${b.pri}] ${b.title} (${(b.evidenceFiles || []).length} files)${DUP_OF[b.root] ? " → SKIP dup of #" + DUP_OF[b.root] : ""}`)); return; }
  if (!PAT) throw new Error("Set ADO_PAT in the environment.");
  const parent = await ado("GET", `${ORG}/${P}/_apis/wit/workitems/${PARENT}?$expand=relations&${V}`);
  const area = parent.fields["System.AreaPath"], iteration = parent.fields["System.IterationPath"];
  console.log(`Parent #${PARENT} "${parent.fields["System.Title"]}" – AreaPath "${area}", IterationPath "${iteration}"`);
  const childIds = (parent.relations || []).filter(r => r.rel === "System.LinkTypes.Hierarchy-Forward").map(r => +r.url.split("/").pop());
  const q = await ado("POST", `${ORG}/${P}/_apis/wit/wiql?${V}`, { query: "SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project AND [System.WorkItemType] = 'Bug' AND [System.State] <> 'Closed' AND ([System.Title] CONTAINS 'Atpco' OR [System.Title] CONTAINS 'ATPCO')" });
  const ids = [...new Set([...childIds, ...(q.workItems || []).map(w => w.id)])]; const existing = {};
  for (let i = 0; i < ids.length; i += 200) { const res = await ado("GET", `${ORG}/${P}/_apis/wit/workitems?ids=${ids.slice(i, i + 200).join(",")}&fields=System.Title,System.WorkItemType,System.State&${V}`); for (const w of res.value) existing[w.fields["System.Title"].trim()] = w; }
  console.log(`Duplicate check against ${Object.keys(existing).length} existing items (children of #${PARENT} + open SabreAtpco bugs)`);
  const mapFile = path.join(DIR, "ado_bug_map_sabre_atpco.json"); const map = fs.existsSync(mapFile) ? JSON.parse(fs.readFileSync(mapFile, "utf8")) : {};
  for (const b of bugs) {
    const title = b.title.slice(0, 255);
    if (DUP_OF[b.root]) { const id = DUP_OF[b.root]; map[b.title] = { bug: b.id, id, url: `${ORG}/${P}/_workitems/edit/${id}`, status: "duplicate of existing open bug – not created", attachments: 0 }; console.log(`SKIP ${b.id}: same root cause as existing #${id}`); continue; }
    if (existing[title.trim()]) { const w = existing[title.trim()]; map[b.title] = { bug: b.id, id: w.id, url: `${ORG}/${P}/_workitems/edit/${w.id}`, status: `existing (${w.fields["System.State"]}) – not duplicated`, attachments: 0 }; console.log(`SKIP ${b.id}: exact title exists as #${w.id}`); continue; }
    const dir = path.join(DIR, "evidence_sabre_atpco", b.id); const files = fs.existsSync(dir) ? fs.readdirSync(dir).sort((x, y) => (x === "bug_highlight.png" ? -1 : y === "bug_highlight.png" ? 1 : x.localeCompare(y))) : [];
    const up = {}; for (const f of files) { const a = await ado("POST", `${ORG}/${P}/_apis/wit/attachments?fileName=${encodeURIComponent(f)}&${V}`, fs.readFileSync(path.join(dir, f)), "application/octet-stream"); up[f] = a.url; }
    const shot = up["bug_highlight.png"];
    let fields = [["System.Title", title], ["System.AssignedTo", ASSIGNEE], ["System.Description", description(b, shot)], ["Microsoft.VSTS.TCM.ReproSteps", repro(b, shot)],
      ["System.AreaPath", area], ["System.IterationPath", iteration], ["Microsoft.VSTS.Common.Severity", b.sev], ["Microsoft.VSTS.Common.Priority", b.pri]];
    const ops = () => [...fields.map(([k, v]) => ({ op: "add", path: "/fields/" + k, value: v })),
      { op: "add", path: "/relations/-", value: { rel: "System.LinkTypes.Hierarchy-Reverse", url: `${ORG}/_apis/wit/workItems/${PARENT}`, attributes: { comment: "QA automation – SabreAtpco V2 availability audit" } } },
      ...(RELATED[b.root] || []).map(id => ({ op: "add", path: "/relations/-", value: { rel: "System.LinkTypes.Related", url: `${ORG}/_apis/wit/workItems/${id}`, attributes: { comment: "Related existing SabreAtpco bug" } } })),
      ...Object.entries(up).map(([f, url]) => ({ op: "add", path: "/relations/-", value: { rel: "AttachedFile", url, attributes: { comment: `${b.id} evidence: ${f}` } } }))];
    let wi;
    try { wi = await ado("POST", `${ORG}/${P}/_apis/wit/workitems/$Bug?${V}`, ops(), "application/json-patch+json"); }
    catch (e) { if (e.status === 400 && /Severity|Priority/.test(e.body || "")) { fields = fields.filter(([k]) => !/Severity|Priority/.test(k)); wi = await ado("POST", `${ORG}/${P}/_apis/wit/workitems/$Bug?${V}`, ops(), "application/json-patch+json"); } else throw e; }
    const url = `${ORG}/${P}/_workitems/edit/${wi.id}`;
    map[b.title] = { bug: b.id, id: wi.id, url, status: "created", attachments: Object.keys(up).length, assignedTo: (wi.fields["System.AssignedTo"] || {}).uniqueName || wi.fields["System.AssignedTo"] };
    fs.writeFileSync(mapFile, JSON.stringify(map, null, 1));
    console.log(`CREATED ${b.id} -> #${wi.id} (${Object.keys(up).length} attachments, screenshot ${shot ? "inline" : "MISSING"}, assigned ${map[b.title].assignedTo}) ${url}`);
  }
  fs.writeFileSync(mapFile, JSON.stringify(map, null, 1));
  const after = await ado("GET", `${ORG}/${P}/_apis/wit/workitems/${PARENT}?$expand=relations&${V}`);
  const kids = new Set((after.relations || []).filter(r => r.rel === "System.LinkTypes.Hierarchy-Forward").map(r => +r.url.split("/").pop()));
  const created = Object.values(map).filter(m => m.status === "created"); const missing = created.filter(m => !kids.has(m.id));
  console.log(`VERIFY: ${created.length} created, ${created.length - missing.length} linked as children of #${PARENT}${missing.length ? "; NOT linked: " + missing.map(m => m.id).join(",") : ""}`);
})().catch(e => { console.error("ERROR", e.message); process.exit(1); });

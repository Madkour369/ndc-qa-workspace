// Creates the consolidated SabreNDC bugs in Azure DevOps as children of User Story 64107 and attaches the full-chain JSON evidence.
// Usage (PowerShell):  $env:ADO_PAT="<PAT with Work Items Read & Write>"; node create_azure_bugs_sabre.js --create
//   without --create it is a dry run (lists what would be created). The PAT is read from the environment only and never written anywhere.
// Inputs (next to this script): sabre_bugs_for_azure.json, evidence_sabre/<BUG_ID>/*.json.  Output: ado_bug_map_sabre.json (bug title -> work item id/url).
const fs = require("fs"), path = require("path");
const ORG = process.env.ADO_ORG_URL || "https://dev.azure.com/tilde-technology";
const PROJECT = process.env.ADO_PROJECT || "NDCIntegrations";
let ITERATION = process.env.ADO_ITERATION_PATH || null; // taken from the parent User Story
const PARENT = Number(process.env.ADO_PARENT_ID || 64107);
const PAT = process.env.ADO_PAT;
const LIVE = process.argv.includes("--create");
// Semantic duplicate check against existing children of the parent (titles differ, same root cause).
const DUP_OF = {};  // exact-title duplicates are skipped at runtime (children of the parent + open SabreNDC bugs in the project)
const RELATED = { RAW_SUPPLIER_LEAK: [66132], UNCLASSIFIED_409: [66468], PAGING_IDS_CONSUMED: [66458], UNPRICEABLE_OFFERS: [66459] }; // create + link as Related
const DIR = __dirname, P = encodeURIComponent(PROJECT), V = "api-version=7.1";
const bugs = JSON.parse(fs.readFileSync(path.join(DIR, "sabre_bugs_for_azure.json"), "utf8"));
const esc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const pre = o => `<pre>${esc(typeof o === "string" ? o : JSON.stringify(o, null, 2))}</pre>`;
const auth = () => ({ Authorization: "Basic " + Buffer.from(":" + PAT).toString("base64") });
async function ado(method, url, body, ct = "application/json") {
  const r = await fetch(url, { method, headers: { ...auth(), "Content-Type": ct }, body: body === undefined ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body) });
  const t = await r.text(); if (!r.ok) { let msg = t.slice(0, 400); try { msg = JSON.parse(t).message || msg; } catch {} const e = new Error(`${method} ${url.replace(/\?.*/, "")} -> HTTP ${r.status}: ${msg}`); e.status = r.status; e.body = t; throw e; }
  return t ? JSON.parse(t) : {};
}
const description = b => `<p>${esc(b.description).replace(/\n/g, "<br>")}</p><p><b>Evidence:</b> ${(b.evidenceFiles || []).length} JSON files attached (full request/response for every endpoint in the scenario chain; 00_chain_index.json lists URL, HTTP status and CorrelationId per step).</p>`;
const repro = b => [
  `<b>Steps to Reproduce</b><ol>${b.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`,
  `<b>Actual Result</b><p>${esc(b.actual)}</p>`, `<b>Expected Result</b><p>${esc(b.expected)}</p>`,
  `<b>Affected Supplier / Version</b><ul><li>Supplier: Galileo</li><li>Version: V2</li></ul>`,
  `<b>Affected Endpoint</b><ul><li>${esc(b.endpoint)}</li></ul>`,
  `<b>Correlation ID / Trace ID</b><ul>${(b.traces.length ? b.traces : ["n/a (static review)"]).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`,
  `<b>Request Payload (Evidence)</b>${pre(b.request)}`, `<b>Response Payload (Evidence)</b>${pre(b.response)}`].join("");
(async () => {
  console.log(`${bugs.length} bugs → ${ORG}/${PROJECT}, parent User Story ${PARENT}, iteration "${ITERATION}" (${LIVE ? "LIVE" : "DRY RUN"})`);
  if (!LIVE) { bugs.forEach(b => console.log(`- ${b.id} [Sev ${b.sev}, P${b.pri}] ${b.title} (${(b.evidenceFiles || []).length} files)`)); return; }
  if (!PAT) throw new Error("Set ADO_PAT in the environment.");
  // parent: area path + existing children (duplicate check)
  const parent = await ado("GET", `${ORG}/${P}/_apis/wit/workitems/${PARENT}?$expand=relations&${V}`);
  const area = parent.fields["System.AreaPath"];
  const norm = s => String(s).normalize("NFKC").replace(/[‐-―−]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();
  if (!ITERATION || norm(parent.fields["System.IterationPath"]) === norm(ITERATION)) ITERATION = parent.fields["System.IterationPath"];
  console.log(`Using exact AreaPath "${area}" and IterationPath "${ITERATION}" from #${PARENT}`);
  console.log(`Parent #${PARENT} "${parent.fields["System.Title"]}" (${parent.fields["System.WorkItemType"]}) area "${area}"`);
  const childIds = (parent.relations || []).filter(r => r.rel === "System.LinkTypes.Hierarchy-Forward").map(r => +r.url.split("/").pop());
  const existing = {};
  for (let i = 0; i < childIds.length; i += 200) { const ids = childIds.slice(i, i + 200).join(","); const res = await ado("GET", `${ORG}/${P}/_apis/wit/workitems?ids=${ids}&fields=System.Title,System.WorkItemType,System.State&${V}`); for (const w of res.value) existing[w.fields["System.Title"].trim()] = w; }
  const q = await ado("POST", `${ORG}/${P}/_apis/wit/wiql?${V}`, { query: "SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project AND [System.WorkItemType] = 'Bug' AND [System.State] <> 'Closed' AND [System.Title] CONTAINS 'SabreNDC'" });
  const openIds = (q.workItems || []).map(w => w.id).filter(id => !childIds.includes(id));
  for (let i = 0; i < openIds.length; i += 200) { const res = await ado("GET", `${ORG}/${P}/_apis/wit/workitems?ids=${openIds.slice(i, i + 200).join(",")}&fields=System.Title,System.WorkItemType,System.State&${V}`); for (const w of res.value) existing[w.fields["System.Title"].trim()] = w; }
  console.log(`Existing children of #${PARENT}: ${childIds.length}; other open SabreNDC bugs in project: ${openIds.length}`);
  const mapFile = path.join(DIR, "ado_bug_map_sabre.json"); const map = fs.existsSync(mapFile) ? JSON.parse(fs.readFileSync(mapFile, "utf8")) : {};
  for (const b of bugs) {
    const title = b.title.slice(0, 255);
    if (DUP_OF[b.root]) { map[b.title] = { bug: b.id, id: DUP_OF[b.root], url: `${ORG}/${P}/_workitems/edit/${DUP_OF[b.root]}`, status: "duplicate of existing open bug – not created", attachments: 0 }; console.log(`SKIP ${b.id}: same root cause as existing #${DUP_OF[b.root]}`); continue; }
    if (existing[title.trim()]) { const w = existing[title.trim()]; map[b.title] = { bug: b.id, id: w.id, url: `${ORG}/${P}/_workitems/edit/${w.id}`, status: `existing (${w.fields["System.State"]}) – not duplicated`, attachments: map[b.title] ? map[b.title].attachments : 0 }; console.log(`SKIP ${b.id}: already a child of #${PARENT} as #${w.id}`); continue; }
    let fields = [
      ["System.Title", title], ["System.Description", description(b)], ["Microsoft.VSTS.TCM.ReproSteps", repro(b)],
      ["System.AreaPath", area], ["System.IterationPath", ITERATION], ["Microsoft.VSTS.Common.Severity", b.sev], ["Microsoft.VSTS.Common.Priority", b.pri],
      ...(process.env.ADO_TAGS ? [["System.Tags", process.env.ADO_TAGS]] : [])];
    const ops = () => [...fields.map(([k, v]) => ({ op: "add", path: "/fields/" + k, value: v })), { op: "add", path: "/relations/-", value: { rel: "System.LinkTypes.Hierarchy-Reverse", url: `${ORG}/_apis/wit/workItems/${PARENT}`, attributes: { comment: "QA automation – SabreNDC V2 audit" } } }, ...(RELATED[b.root] || []).map(id => ({ op: "add", path: "/relations/-", value: { rel: "System.LinkTypes.Related", url: `${ORG}/_apis/wit/workItems/${id}`, attributes: { comment: "Same area – see for history" } } }))];
    let wi;
    try { wi = await ado("POST", `${ORG}/${P}/_apis/wit/workitems/$Bug?${V}`, ops(), "application/json-patch+json"); }
    catch (e) { if (e.status === 400 && /Severity|Priority/.test(e.body || "")) { fields = fields.filter(([k]) => !/Severity|Priority/.test(k)); wi = await ado("POST", `${ORG}/${P}/_apis/wit/workitems/$Bug?${V}`, ops(), "application/json-patch+json"); } else throw e; }
    const url = `${ORG}/${P}/_workitems/edit/${wi.id}`;
    // attachments
    const dir = path.join(DIR, "evidence_sabre", b.id); const files = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
    const rels = [];
    for (const f of files) { const a = await ado("POST", `${ORG}/${P}/_apis/wit/attachments?fileName=${encodeURIComponent(f)}&${V}`, fs.readFileSync(path.join(dir, f)), "application/octet-stream"); rels.push({ op: "add", path: "/relations/-", value: { rel: "AttachedFile", url: a.url, attributes: { comment: `${b.id} evidence: ${f}` } } }); }
    for (let i = 0; i < rels.length; i += 50) await ado("PATCH", `${ORG}/${P}/_apis/wit/workitems/${wi.id}?${V}`, rels.slice(i, i + 50), "application/json-patch+json");
    map[b.title] = { bug: b.id, id: wi.id, url, status: "created", attachments: rels.length };
    fs.writeFileSync(mapFile, JSON.stringify(map, null, 1));
    console.log(`CREATED ${b.id} -> #${wi.id} (${rels.length} attachments) ${url}`);
  }
  fs.writeFileSync(mapFile, JSON.stringify(map, null, 1));
  // verification: re-read parent children
  const after = await ado("GET", `${ORG}/${P}/_apis/wit/workitems/${PARENT}?$expand=relations&${V}`);
  const kids = new Set((after.relations || []).filter(r => r.rel === "System.LinkTypes.Hierarchy-Forward").map(r => +r.url.split("/").pop()));
  const missing = Object.values(map).filter(m => !kids.has(m.id));
  console.log(`VERIFY: ${Object.keys(map).length} bugs mapped; ${Object.keys(map).length - missing.length} linked as children of #${PARENT}${missing.length ? "; NOT linked: " + missing.map(m => m.id).join(",") : ""}`);
})().catch(e => { console.error("ERROR", e.message); process.exit(1); });

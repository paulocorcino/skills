#!/usr/bin/env node
// Read-only lookups against SAP's public, login-free catalogues. Node 18+, no dependencies.
//   apps <text> [--release "S/4HANA 2023"] [--gui] [--top N]   Fiori Apps Library: standard apps whose name contains <text>
//   releases <text>                                          release names the Apps Library knows for apps matching <text>
//   api <text|NAME> [--pkg op|cloud|all] [--top N]           Business Accelerator Hub: exact API name, else title/name search
//   help <query> [--product ID] [--version V] [--top N]       SAP Help Portal search
//   read <help.sap.com URL> [--max N]                         SAP Help Portal topic as plain text
// Every result line carries its source so it can be cited.

const FAL = "https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/services/SingleApp.xsodata";
const HUB = "https://api.sap.com/odata/1.0/catalog.svc/APIContent.APIs";
const HELP = "https://help.sap.com/http.svc";
const PKG = { op: "S4HANAOPAPI", cloud: "SAPS4HANACloud" };

const [cmd, ...rest] = process.argv.slice(2);
const opts = {};
const args = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith("--")) {
    const k = rest[i].slice(2);
    opts[k] = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true;
  } else args.push(rest[i]);
}
const text = args.join(" ");
const top = Number(opts.top || 15);
const q = (s) => String(s).replace(/'/g, "''");

async function get(url, json = true) {
  const res = await fetch(url, { signal: AbortSignal.timeout(90000), headers: { Accept: json ? "application/json" : "*/*" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return json ? res.json() : res.text();
}
// The Hub rejects '+' for spaces and silently ignores filters it does not support: build the query by hand, %20 only.
const odata = (base, params) => base + "?" + Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");

async function apps() {
  if (!text) usage();
  let f = `substringof('${q(text.toLowerCase())}',tolower(AppName))`;
  if (opts.release) f += ` and ReleaseName eq '${q(opts.release)}'`;
  if (!opts.gui) f += ` and AppType ne 'SAP GUI'`;
  const sel = "fioriId,AppName,ReleaseName,AppType,PrimaryODataServiceName,AdditionalODataServices,BusinessRoleName,SemanticObject,SemanticAction,AppDocumentationLink,ExtensibilityDocumentationLink";
  const d = await get(odata(`${FAL}/FuzzySearch`, { $filter: f, $select: sel, $top: opts.release ? top : 3000, $format: "json" }));
  // Newest release per app when no --release: "S/4HANA Cloud 2608" → 2026.08, "S/4HANA 2023 FPS03" → 2023.03, "Wave 9" → 0.
  const rank = (n) => {
    const c = n.match(/Cloud (\d\d)(\d\d)/);
    if (c) return 2000 + Number(c[1]) + Number(c[2]) / 100;
    const o = n.match(/(\d{4})(?: FPS(\d+))?/);
    return o ? Number(o[1]) + Number(o[2] || 0) / 100 : 0;
  };
  const seen = new Map();
  for (const r of d.d.results) {
    const prev = seen.get(r.fioriId);
    if (!prev || rank(r.ReleaseName) > rank(prev.ReleaseName)) seen.set(r.fioriId, r);
  }
  const rows = [...seen.values()].slice(0, top);
  if (!rows.length) return console.log(`no standard app name contains "${text}"${opts.release ? ` in ${opts.release}` : ""} (source: SAP Fiori Apps Library)`);
  for (const r of rows) {
    console.log(`${r.fioriId}  ${r.AppName}  [${r.AppType}, ${r.ReleaseName}]`);
    console.log(`  OData: ${[r.PrimaryODataServiceName, r.AdditionalODataServices].filter(Boolean).join(", ") || "-"}   roles: ${r.BusinessRoleName || "-"}   intent: ${r.SemanticObject || "-"}-${r.SemanticAction || "-"}`);
    if (r.AppDocumentationLink) console.log(`  docs: ${r.AppDocumentationLink}`);
    if (r.ExtensibilityDocumentationLink) console.log(`  extensibility: ${r.ExtensibilityDocumentationLink}`);
  }
  console.log(`source: SAP Fiori Apps Library, https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('<fioriId>')`);
}

async function releases() {
  if (!text) usage();
  const d = await get(odata(`${FAL}/FuzzySearch`, { $filter: `substringof('${q(text.toLowerCase())}',tolower(AppName))`, $select: "ReleaseName", $top: 2000, $format: "json" }));
  console.log([...new Set(d.d.results.map((r) => r.ReleaseName))].sort().join("\n"));
}

async function api() {
  if (!text) usage();
  const sel = "Name,Title,State,ParentTechnicalName,ServiceCode,DeprecationDate,Successors";
  const show = (r) => console.log(`${r.Name}  ${r.Title}  [${r.State}${r.DeprecationDate ? " since " + r.DeprecationDate : ""}, ${r.ParentTechnicalName}, ${r.ServiceCode}]${r.Successors ? "  successor: " + r.Successors : ""}`);
  if (/^[A-Z0-9_\-/]+$/i.test(text) && !text.includes(" ")) {
    const base = text.replace(/^\//, "").split("/").pop();
    const names = [...new Set([text, base, `OP_${base}_0001`, `sap-s4-OP_${base}-v1`, `sap-s4-CE_${base}-v1`])];
    const found = [];
    for (const n of names) {
      const d = await get(odata(HUB, { $filter: `Name eq '${q(n)}'`, $select: sel, $format: "json" }));
      found.push(...d.d.results);
    }
    if (found.length) {
      found.forEach(show);
      return console.log(`source: SAP Business Accelerator Hub, https://api.sap.com/api/<Name>/overview`);
    }
  }
  const pkg = opts.pkg === "all" ? null : PKG[opts.pkg || "op"] || opts.pkg;
  const params = { $select: sel, $top: 20000, $format: "json" };
  if (pkg) params.$filter = `ParentTechnicalName eq '${q(pkg)}'`;
  const d = await get(odata(HUB, params));
  const words = text.toLowerCase().split(/\s+/);
  const hits = d.d.results.filter((r) => words.every((w) => `${r.Name} ${r.Title}`.toLowerCase().includes(w)));
  if (!hits.length) return console.log(`no API in ${pkg || "the whole Hub"} matches "${text}" (source: SAP Business Accelerator Hub). Not in the Hub means not a released API: Level B/C, with an ADR.`);
  hits.slice(0, top).forEach(show);
  console.log(`${hits.length} match(es) in ${pkg || "the whole Hub"}; source: SAP Business Accelerator Hub, https://api.sap.com/api/<Name>/overview`);
}

async function help() {
  if (!text) usage();
  const p = { area: "content", language: opts.language || "en-US", state: "PRODUCTION", q: text, to: top };
  if (opts.product) p.product = opts.product;
  if (opts.version) p.version = opts.version;
  const d = await get(odata(`${HELP}/elasticsearch`, p));
  const rows = d.data?.results || [];
  if (!rows.length) return console.log(`no SAP Help Portal result for "${text}"`);
  for (const r of rows) {
    console.log(`${r.title}  [${r.productId || r.product} ${r.versionId || r.version}]`);
    console.log(`  https://help.sap.com${r.url}`);
    const snip = (r.snippet || "").replace(/<[^>]+>/g, "").replace(/&hellip;/g, "…").replace(/\s+/g, " ").trim();
    if (snip) console.log(`  ${snip.slice(0, 240)}`);
  }
}

async function read() {
  let u = new URL(args[0] || usage());
  // Apps Library documentation links are http.svc/outputlink redirects to a /docs/ topic URL.
  if (u.pathname.endsWith("/http.svc/outputlink")) {
    const res = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(90000) });
    const loc = res.headers.get("location");
    if (!loc) throw new Error(`${res.status}: outputlink did not redirect for ${u}`);
    u = new URL(loc, u);
  }
  const m = u.pathname.match(/^\/docs\/([^/]+)\/([^/]+)\/([^/]+\.html)$/);
  if (!m) throw new Error("expected a help.sap.com /docs/<product>/<deliverable>/<topic>.html or /http.svc/outputlink URL (as printed by `help` and `apps`)");
  const [, product, deliverable, topic] = m;
  const meta = await get(odata(`${HELP}/deliverableMetadata`, {
    topic_url: topic, product_url: product, deliverable_url: deliverable,
    version: u.searchParams.get("version") || "", locale: u.searchParams.get("locale") || "en-US", state: "PRODUCTION",
  }));
  const dl = meta.data?.deliverable;
  if (!dl) throw new Error(`no deliverable metadata for ${u}`);
  const page = await get(odata(`${HELP}/pagecontent`, { deliverableInfo: 1, deliverable_id: dl.id, buildNo: dl.buildNo, file_path: topic }));
  const body = (page.data?.body || "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/(p|div|li|tr|h\d)>/gi, "\n").replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  const max = Number(opts.max || 6000);
  console.log(body.slice(0, max) + (body.length > max ? `\n… (${body.length - max} more chars; --max to raise)` : ""));
  console.log(`source: ${u.href}`);
}

function usage() {
  console.error("usage: sap-lookup.mjs apps|releases|api|help|read <text|URL> [options] (see header)");
  process.exit(2);
}

const run = { apps, releases, api, help, read }[cmd];
if (!run) usage();
run().catch((e) => { console.error(`sap-lookup ${cmd}: ${e.message}`); process.exit(1); });

// Read-only discovery of SAP integration contracts, for humans and agents.
//   node scripts/sap-discover.mjs hub <API_NAME...>        Business Accelerator Hub catalog: state, deprecation, successor (no login)
//   node scripts/sap-discover.mjs catalog [text]           Gateway catalog of the configured system: OData V2 services available there
//   node scripts/sap-discover.mjs metadata <dataSource...> Download $metadata into webapp/localService/<service>/metadata.xml
// The system is reached only for service catalogs and $metadata: never entity data, never writes.
// Credentials: SAP_SYSTEM_URL, SAP_CLIENT, SAP_USER, SAP_PASSWORD from the environment or a git-ignored .env.sap
// (loaded here; agents run this script and never open the file), else a system saved in SAP Fiori tools
// (@sap-ux/store, OS secure storage) whose URL matches. Corporate TLS: set NODE_EXTRA_CA_CERTS to the CA bundle.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const HUB = "https://api.sap.com/odata/1.0/catalog.svc/APIContent.APIs";
const CATALOG = "/sap/opu/odata/IWFND/CATALOGSERVICE;v=2/ServiceCollection";
const [command, ...args] = process.argv.slice(2);

function fail(message) {
	console.error(message);
	process.exit(1);
}

function manifestSources() {
	const manifest = JSON.parse(readFileSync("webapp/manifest.json", "utf8"));
	return Object.entries(manifest["sap.app"]?.dataSources ?? {}).filter(([, d]) => (d.type ?? "OData") === "OData");
}

function proxyUrl() {
	const yaml = existsSync("ui5.yaml") ? readFileSync("ui5.yaml", "utf8") : "";
	return /backend:[\s\S]*?url:\s*(\S+)/.exec(yaml)?.[1];
}

async function system() {
	if (existsSync(".env.sap")) {
		process.loadEnvFile(".env.sap");
	}
	const env = process.env;
	if (env.SAP_SYSTEM_URL && env.SAP_USER && env.SAP_PASSWORD) {
		return { url: env.SAP_SYSTEM_URL, client: env.SAP_CLIENT, user: env.SAP_USER, password: env.SAP_PASSWORD, source: "environment" };
	}
	const wanted = (env.SAP_SYSTEM_URL ?? proxyUrl() ?? "").replace(/\/$/, "");
	try {
		const { getService } = await import("@sap-ux/store");
		const saved = await (await getService({ entityName: "system" })).getAll();
		const match = saved.find((s) => s.url?.replace(/\/$/, "") === wanted && (!env.SAP_CLIENT || s.client === env.SAP_CLIENT));
		if (match?.username && match?.password) {
			return { url: match.url, client: match.client, user: match.username, password: match.password, source: `Fiori tools system "${match.name}"` };
		}
	} catch {
		// @sap-ux/store not installed or secure storage unavailable: fall through.
	}
	fail(`No credentials for ${wanted || "the SAP system"}: set SAP_SYSTEM_URL, SAP_CLIENT, SAP_USER, SAP_PASSWORD in .env.sap or the environment, or save the system in SAP Fiori tools.`);
}

async function get(sys, path, accept) {
	const url = new URL(path, sys.url);
	if (sys.client) {
		url.searchParams.set("sap-client", sys.client);
	}
	const response = await fetch(url, {
		headers: { Accept: accept, Authorization: "Basic " + Buffer.from(`${sys.user}:${sys.password}`).toString("base64") },
		signal: AbortSignal.timeout(60000)
	});
	if (!response.ok) {
		fail(`${response.status} ${response.statusText} for ${url.pathname}`);
	}
	return response;
}

// The Hub lists S/4HANA Public Cloud APIs under their service name (package SAPS4HANACloud) and on-premise /
// Private Cloud APIs as OP_<service>_0001 or sap-s4-OP_<service>-v1 (package S4HANAOPAPI): look up every form.
const PACKAGE = { SAPS4HANACloud: "Public Cloud", S4HANAOPAPI: "on-premise/Private Cloud" };

async function hub(names) {
	for (const name of names) {
		const found = [];
		for (const candidate of [name, `OP_${name}_0001`, `sap-s4-OP_${name}-v1`]) {
			const url = `${HUB}?$filter=Name eq '${encodeURIComponent(candidate)}'&$select=Name,Title,State,Version,DeprecationDate,Successors,ParentTechnicalName&$format=json`;
			const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
			found.push(...(response.ok ? (await response.json()).d.results : []));
		}
		if (!found.length) {
			console.log(`${name}\tNOT IN HUB\t(not a published released API: Clean Core level B/C, needs an ADR)`);
			continue;
		}
		for (const api of found) {
			const since = api.State === "DEPRECATED" && api.DeprecationDate ? ` since ${api.DeprecationDate.slice(0, 10)}` : "";
			const successor = api.Successors ? `\tsuccessor ${api.Successors}` : "";
			const edition = PACKAGE[api.ParentTechnicalName] ?? api.ParentTechnicalName;
			console.log(`${name}\t${api.Name}\t${edition}\t${api.State}${since}\tv${api.Version}\t${api.Title}${successor}`);
		}
	}
}

async function catalog(text) {
	const sys = await system();
	const filter = text ? `&$filter=substringof('${text.toUpperCase()}',TechnicalServiceName)` : "";
	const response = await get(sys, `${CATALOG}?$format=json&$select=TechnicalServiceName,TechnicalServiceVersion,Title,ServiceUrl${filter}`, "application/json");
	const rows = (await response.json()).d?.results;
	if (!Array.isArray(rows) || rows.some((s) => !s.TechnicalServiceName)) {
		fail(`${new URL(sys.url).host} did not answer as a Gateway catalog (${CATALOG})`);
	}
	console.error(`${rows.length} services on ${new URL(sys.url).host} (credentials: ${sys.source})`);
	for (const s of rows) {
		console.log(`${s.TechnicalServiceName}\tv${s.TechnicalServiceVersion}\t${s.Title}`);
	}
}

async function metadata(keys) {
	const sys = await system();
	const sources = manifestSources();
	for (const key of keys) {
		const [name, source] = sources.find(([n, d]) => n === key || d.uri.includes(key)) ?? fail(`${key}: no OData dataSource with that name or uri in webapp/manifest.json`);
		const service = source.uri.replace(/\/$/, "").split("/").pop().split(";")[0];
		const target = source.settings?.localUri ? join("webapp", source.settings.localUri) : join("webapp", "localService", service, "metadata.xml");
		const xml = await (await get(sys, source.uri.replace(/\/?$/, "/$metadata"), "application/xml")).text();
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(target, xml);
		const hint = source.settings?.localUri ? "" : `  (add "localUri": "${target.replace(/^webapp[\\/]/, "").replaceAll("\\", "/")}" to dataSource "${name}")`;
		console.log(`${name}\t${target}\t${Buffer.byteLength(xml)} bytes${hint}`);
	}
}

const commands = { hub, catalog, metadata };
if (!commands[command] || (command !== "catalog" && !args.length)) {
	fail("usage: sap-discover.mjs hub <API...> | catalog [text] | metadata <dataSource...>");
}
await commands[command](command === "catalog" ? args[0] : args);

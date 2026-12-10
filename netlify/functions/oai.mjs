/**
 * OAI-PMH 2.0 endpoint (Dublin Core) for harvesters such as BASE, CORE and DOAJ.
 * Served at /oai (see netlify.toml). Data comes from oai-records.mjs, generated at build time.
 * Spec: https://www.openarchives.org/OAI/openarchivesprotocol.html
 */
import data from "./oai-records.mjs";

const { journal: J, articles } = data;
const HOST = new URL(J.siteUrl).host;
const BASE_URL = `${J.siteUrl}/oai`;
const EARLIEST = articles.reduce((m, a) => (a.dates.published < m ? a.dates.published : m), `${J.firstYear}-01-01`);
const SET = { spec: "journal", name: J.title };

const x = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const oaiId = (a) => `oai:${HOST}:${a.slug}`;
const articleUrl = (a) => `${J.siteUrl}/articles/${a.slug}/`;

function header(a) {
  return `<header><identifier>${oaiId(a)}</identifier><datestamp>${a.dates.published}</datestamp><setSpec>${SET.spec}</setSpec></header>`;
}

function dc(a) {
  const year = a.dates.published.slice(0, 4);
  const src = `${J.title}; Vol. ${a.volume}${a.issue ? `, No. ${a.issue}` : ""} (${year}): ${a.elocator}`;
  return `<metadata><oai_dc:dc xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/oai_dc/ http://www.openarchives.org/OAI/2.0/oai_dc.xsd">
<dc:title xml:lang="en">${x(a.title)}</dc:title>
${a.authors.map((au) => `<dc:creator>${x(`${au.familyName}, ${au.givenName}`)}</dc:creator>`).join("\n")}
${a.keywords.map((k) => `<dc:subject xml:lang="en">${x(k)}</dc:subject>`).join("\n")}
<dc:subject>${x(a.specialty)}</dc:subject>
<dc:description xml:lang="en">${x(a.abstract.replace(/\s+/g, " "))}</dc:description>
<dc:publisher>${x(J.publisher)}</dc:publisher>
<dc:date>${a.dates.published}</dc:date>
<dc:type>info:eu-repo/semantics/article</dc:type>
<dc:type>info:eu-repo/semantics/publishedVersion</dc:type>
<dc:type>Peer-reviewed Article</dc:type>
<dc:format>text/html</dc:format>
${a.hasPdf !== false ? "<dc:format>application/pdf</dc:format>" : ""}
<dc:identifier>${articleUrl(a)}</dc:identifier>
${a.doi ? `<dc:identifier>https://doi.org/${x(a.doi)}</dc:identifier>` : ""}
<dc:source>${x(src)}</dc:source>
${J.eissn ? `<dc:source>${x(J.eissn)}</dc:source>` : ""}
<dc:language>eng</dc:language>
<dc:rights>${x(J.license.url)}</dc:rights>
<dc:rights>info:eu-repo/semantics/openAccess</dc:rights>
</oai_dc:dc></metadata>`;
}

function envelope(params, inner) {
  const attrs = Object.entries(params)
    .filter(([k]) => ["verb", "identifier", "metadataPrefix", "from", "until", "set", "resumptionToken"].includes(k))
    .map(([k, v]) => ` ${k}="${x(v)}"`)
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/ http://www.openarchives.org/OAI/2.0/OAI-PMH.xsd">
<responseDate>${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</responseDate>
<request${attrs}>${BASE_URL}</request>
${inner}
</OAI-PMH>`;
}

const error = (code, msg) => `<error code="${code}">${x(msg)}</error>`;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function handle(params) {
  const verb = params.verb;
  const allowed = {
    Identify: [],
    ListMetadataFormats: ["identifier"],
    ListSets: ["resumptionToken"],
    ListIdentifiers: ["metadataPrefix", "from", "until", "set", "resumptionToken"],
    ListRecords: ["metadataPrefix", "from", "until", "set", "resumptionToken"],
    GetRecord: ["identifier", "metadataPrefix"],
  };
  if (!verb || !allowed[verb]) return envelope({}, error("badVerb", "Illegal or missing verb"));
  const extra = Object.keys(params).filter((k) => k !== "verb" && !allowed[verb].includes(k));
  if (extra.length) return envelope({}, error("badArgument", `Illegal argument(s): ${extra.join(", ")}`));

  if (params.resumptionToken) return envelope(params, error("badResumptionToken", "This repository does not issue resumption tokens"));

  if (verb === "Identify") {
    return envelope(params, `<Identify>
<repositoryName>${x(J.title)}</repositoryName>
<baseURL>${BASE_URL}</baseURL>
<protocolVersion>2.0</protocolVersion>
<adminEmail>${x(J.editorialEmail)}</adminEmail>
<earliestDatestamp>${EARLIEST}</earliestDatestamp>
<deletedRecord>no</deletedRecord>
<granularity>YYYY-MM-DD</granularity>
<description><oai-identifier xmlns="http://www.openarchives.org/OAI/2.0/oai-identifier" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/oai-identifier http://www.openarchives.org/OAI/2.0/oai-identifier.xsd"><scheme>oai</scheme><repositoryIdentifier>${HOST}</repositoryIdentifier><delimiter>:</delimiter><sampleIdentifier>oai:${HOST}:pm-${J.firstYear}-001</sampleIdentifier></oai-identifier></description>
</Identify>`);
  }

  if (verb === "ListMetadataFormats") {
    if (params.identifier && !articles.find((a) => oaiId(a) === params.identifier))
      return envelope(params, error("idDoesNotExist", "No such identifier"));
    return envelope(params, `<ListMetadataFormats><metadataFormat><metadataPrefix>oai_dc</metadataPrefix><schema>http://www.openarchives.org/OAI/2.0/oai_dc.xsd</schema><metadataNamespace>http://www.openarchives.org/OAI/2.0/oai_dc/</metadataNamespace></metadataFormat></ListMetadataFormats>`);
  }

  if (verb === "ListSets") {
    return envelope(params, `<ListSets><set><setSpec>${SET.spec}</setSpec><setName>${x(SET.name)}</setName></set></ListSets>`);
  }

  if (!params.metadataPrefix) return envelope(params, error("badArgument", "metadataPrefix is required"));
  if (params.metadataPrefix !== "oai_dc") return envelope(params, error("cannotDisseminateFormat", "Only oai_dc is supported"));

  if (verb === "GetRecord") {
    if (!params.identifier) return envelope(params, error("badArgument", "identifier is required"));
    const a = articles.find((r) => oaiId(r) === params.identifier);
    if (!a) return envelope(params, error("idDoesNotExist", "No such identifier"));
    return envelope(params, `<GetRecord><record>${header(a)}${dc(a)}</record></GetRecord>`);
  }

  for (const k of ["from", "until"]) {
    if (params[k] && !DATE_RE.test(params[k])) return envelope(params, error("badArgument", `${k} must be YYYY-MM-DD`));
  }
  if (params.from && params.until && params.from > params.until) return envelope(params, error("badArgument", "from is later than until"));
  if (params.set && params.set !== SET.spec) return envelope(params, error("noRecordsMatch", "Unknown set"));

  const list = articles.filter(
    (a) => (!params.from || a.dates.published >= params.from) && (!params.until || a.dates.published <= params.until),
  );
  if (!list.length) return envelope(params, error("noRecordsMatch", "No records match the request"));

  if (verb === "ListIdentifiers") return envelope(params, `<ListIdentifiers>${list.map(header).join("")}</ListIdentifiers>`);
  return envelope(params, `<ListRecords>${list.map((a) => `<record>${header(a)}${dc(a)}</record>`).join("\n")}</ListRecords>`);
}

export default async (req) => {
  const url = new URL(req.url);
  const params = Object.fromEntries(url.searchParams.entries());
  if (req.method === "POST") {
    const body = new URLSearchParams(await req.text());
    for (const [k, v] of body) params[k] = v;
  }
  return new Response(handle(params), {
    headers: { "content-type": "text/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
};

// Routed from /oai by a rewrite in netlify.toml

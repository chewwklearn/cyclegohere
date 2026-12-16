// Builds data/rides.json (places to cycle to) from an OpenStreetMap download.
//   node tools/build-rides.mjs osm.json data/rides.json
// osm.json is the result of RIDES_QUERY from an Overpass server.
// It is plain JavaScript, so build() also runs in a browser.

export const RIDES_QUERY = `[out:json][timeout:180];
area["ISO3166-1"="SG"][admin_level=2]->.sg;
(
  wr["leisure"~"^(park|nature_reserve|garden)$"]["name"](area.sg);
  nwr["natural"="beach"]["name"](area.sg);
);
out tags center bb;`;

// parks by the sea or a reservoir, suggested as "Seaside & waterfront"
const SEASIDE = /^(?!.*road neighbourhood).*(beach|east coast park|pasir ris park|punggol point|coney island|sembawang park|west coast park|changi|marina barrage|bedok jetty|lower seletar|lower peirce|macritchie|bedok reservoir|jurong lake|punggol waterway|kallang riverside|gardens by the bay|marina bay|labrador)/i;
const MIN_SPAN_M = 300;   // parks and gardens smaller than this across are left out (playgrounds, HDB pocket parks)
const SKIP = /golf|cemetery|columbarium|crematorium|private|condo|residences|\bclub\b|playground|fitness corner|roof ?garden|sky garden|terrace garden|community garden|allotment|park connector|\bPCN\b|connector|dog run|residents' park|open space|gardening|community park|^beach area|business park|industrial park|tech(nology)? park|science park|logistics park/i;

const metres = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371e3; };
// islands you can't ride to from the mainland: Sentosa and the southern islands, Pulau Ubin, Pulau Tekong
const offshore = (lat, lon) => lat < 1.262 || (lat > 1.395 && lon > 103.92) || (lat > 1.38 && lon > 104.02);

export function build(osm, now = new Date()) {
  const found = [];
  for (const e of osm.elements || []) {
    const t = e.tags || {}, name = (t['name:en'] || t.name || '').trim();
    const b0 = e.bounds;   // Overpass gives the outline's bounding box for ways and relations: use its middle
    const lat = e.lat ?? e.center?.lat ?? (b0 && (b0.minlat + b0.maxlat) / 2), lon = e.lon ?? e.center?.lon ?? (b0 && (b0.minlon + b0.maxlon) / 2);
    if (!name || lat == null || SKIP.test(name) || /^(private|no|customers|members|permit)$/.test(t.access || '')) continue;
    if (offshore(lat, lon)) continue;
    const b = e.bounds, span = b ? metres(b.minlat, b.minlon, b.maxlat, b.maxlon) : 0;
    let y;
    if (t.natural === 'beach') y = 'beach';
    else if (t.leisure === 'nature_reserve' || /nature (park|reserve)|wetland|mangrove|marsh/i.test(name)) y = 'nature';
    else if (span >= MIN_SPAN_M) y = 'park';
    else continue;
    if (y === 'park' && SEASIDE.test(name)) y = 'beach';
    found.push({ n: name, y, lat: +lat.toFixed(6), lon: +lon.toFixed(6), span: Math.round(span), t });
  }
  // the same park mapped in pieces: keep the biggest piece
  found.sort((a, b) => b.span - a.span);
  const places = [];
  for (const p of found) {
    if (places.some(q => q.n.toLowerCase() === p.n.toLowerCase() && metres(p.lat, p.lon, q.lat, q.lon) < 4000)) continue;
    const out = { n: p.n, y: p.y, lat: p.lat, lon: p.lon };
    const km = p.span >= 1000 ? `${(p.span / 1000).toFixed(1)} km across` : p.span ? `${p.span} m across` : '';
    const s = [km, p.t.opening_hours && p.t.opening_hours !== '24/7' ? `Open ${p.t.opening_hours}` : ''].filter(Boolean).join(' · ');
    if (s) out.s = s;
    places.push(out);
  }
  places.sort((a, b) => a.n.localeCompare(b.n));
  return { generated: now.toISOString().slice(0, 10), source: 'OpenStreetMap contributors (ODbL)', places };
}

// command line
if (typeof process !== 'undefined' && process.argv && /build-rides\.mjs$/.test(process.argv[1] || '')) {
  const fs = await import('node:fs');
  const [, , input, output] = process.argv;
  if (!input || !output) { console.error('Usage: node tools/build-rides.mjs osm.json data/rides.json'); process.exit(2); }
  const r = build(JSON.parse(fs.readFileSync(input, 'utf8')));
  const counts = {}; r.places.forEach(p => { counts[p.y] = (counts[p.y] || 0) + 1; });
  fs.writeFileSync(output, JSON.stringify(r).replace(/\},\{"n"/g, '},\n{"n"') + '\n');
  console.log(`Wrote ${r.places.length} places to ${output}:`, counts);
}

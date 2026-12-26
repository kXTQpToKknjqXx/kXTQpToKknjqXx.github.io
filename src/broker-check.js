// Checks what a visitor typed against two lists: the investment fraud domains and
// the firms allowed to serve clients in Bulgaria (data/licensed-intermediaries.json).
// Bulgarian firms have an `eik`; firms from other EU countries have a `country` instead.
// In that file `sites` are a firm's own websites. `related` are other addresses of the
// same firm or group that are not confirmed as its website: they are never shown as
// licensed, but they do not raise the "looks like" warning either.
// `guard` names the sites of a foreign firm that are watched for imitations. The rest are
// not: short names such as "bridge" or "circle" would accuse too many ordinary sites.

// Cyrillic letters that look like Latin ones: trаding212.com with a Cyrillic "а".
const LOOKALIKE = { а: 'a', в: 'b', с: 'c', е: 'e', һ: 'h', і: 'i', ј: 'j', к: 'k', м: 'm', н: 'h', о: 'o', р: 'p', ѕ: 's', т: 't', у: 'y', х: 'x', ԁ: 'd', ԛ: 'q', ԝ: 'w' };
const latin = (s) => s.replace(/[^\x00-\x7f]/g, (c) => LOOKALIKE[c] || c);

// Punycode label (xn--...) back to letters, RFC 3492. Browsers copy such addresses this way.
const decodeLabel = (label) => {
    if (!label.startsWith('xn--')) return label;
    const src = label.slice(4);
    const cut = src.lastIndexOf('-');
    const out = cut > 0 ? [...src.slice(0, cut)].map((c) => c.codePointAt(0)) : [];
    let n = 128, i = 0, bias = 72, first = true;
    for (let p = cut > 0 ? cut + 1 : 0; p < src.length;) {
        const old = i;
        for (let w = 1, k = 36; ; k += 36) {
            const c = src.charCodeAt(p++);
            const digit = c >= 97 && c <= 122 ? c - 97 : c >= 48 && c <= 57 ? c - 22 : -1;
            if (digit < 0) return label;
            i += digit * w;
            const t = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
            if (digit < t) break;
            w *= 36 - t;
        }
        const len = out.length + 1;
        let d = first ? Math.floor((i - old) / 700) : (i - old) >> 1;
        first = false;
        d += Math.floor(d / len);
        let k = 0;
        while (d > 455) { d = Math.floor(d / 35); k += 36; }
        bias = k + Math.floor((36 * d) / (d + 38));
        n += Math.floor(i / len);
        i %= len;
        if (n > 0x10ffff) return label;
        out.splice(i++, 0, n);
    }
    return String.fromCodePoint(...out);
};

// A pasted link, email address or domain -> its host in ASCII form, or null for plain words.
export const parseHost = (input) => {
    const s = String(input).replace(/[\u200b-\u200f\u2060\ufeff]/g, '').trim()
        .replace(/\[\.\]|\(\.\)/g, '.').replace(/^hxxp/i, 'http');
    if (!s || /\s/.test(s)) return null;
    try {
        const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `http://${s.replace(/^\/+/, '')}`);
        const host = url.hostname.replace(/\.+$/, '').replace(/^www\./, '');
        return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]+$/.test(host) ? host : null;
    } catch {
        return null;
    }
};

const within = (host, domain) => host === domain || host.endsWith(`.${domain}`);

// The name a firm is known by: trading212 for www.trading212.com.
const brandOf = (host) => {
    const l = host.split('.');
    return l.length > 2 && /^(com|co|net|org)$/.test(l[l.length - 2]) ? l[l.length - 3] : l[l.length - 2];
};

// Ordinary words and international groups: the same name under another ending is
// usually a different, legitimate site (postbank.de, allianz.com).
const COMMON = new Set(['benchmark', 'uptrend', 'denovo', 'focalpoint', 'postbank', 'allianz', 'amundi', 'bnpparibas', 'citigroup', 'municipalbank', 'altcoins', 'intercapitalmarkets']);

// Known sites and ordinary words that are one letter away from a firm's name: investing.com
// is not an imitation of ainvesting.eu.
const NOT_IMITATIONS = new Set(['eurofinance.com']);
const WORDS = new Set(['investing', 'factoring']);

// At most one letter added, dropped, replaced or swapped with its neighbour.
const oneOff = (a, b) => {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i += 1;
    if (a.length !== b.length) return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
};

const resembles = (host, site) => {
    if (NOT_IMITATIONS.has(host) || WORDS.has(brandOf(host))) return false;
    const seen = host.split('.').map(decodeLabel);
    const plain = seen.map(latin);
    if (plain.join('.') !== seen.join('.') && within(plain.join('.'), site)) return true;
    const brand = brandOf(site).replace(/-/g, '');
    if (brand.length < 6 || COMMON.has(brandOf(site))) return false;
    return plain.slice(0, -1).some((label) => {
        const joined = label.replace(/-/g, '');
        return oneOff(joined, brand) || label.split('-').includes(brand) || (brand.length >= 7 && joined.includes(brand));
    });
};

// `partners` are platforms without a licence of their own that name the licensed firms
// (`via`) behind their services.
// `warnings` (data/regulator-warnings.json) maps a site to [source, date]: financial regulators
// have published it as having no right to offer investments or crypto-assets. A licence wins
// over it, because some firms were licensed after the warning.

// `notNotified` are firms licensed in another EU country that are not in the FSC's list of
// firms notified for Bulgaria.

// -> { status: 'fraud' | 'licensed' | 'regulator' | 'partner' | 'notNotified' | 'similar' | 'unknown', host, domain?, entities?, partner?, warning? }
//    { status: 'address' } when it is not a full address, or null for nothing to check.
// A name alone is never answered: fraudsters use the names of real firms.
// The fraud list always wins.
export const checkSite = (input, fraudDomains, entities, partners = [], warnings = {}, notNotified = []) => {
    const host = parseHost(input);
    if (!host) return String(input).trim() ? { status: 'address' } : null;
    const fraud = fraudDomains.find((d) => within(host, d.toLowerCase()));
    if (fraud) return { status: 'fraud', host, domain: fraud };
    // Several firms of one group can share a site.
    const owners = entities.filter((e) => e.sites.some((s) => within(host, s)));
    if (owners.length) return { status: 'licensed', host, domain: owners[0].sites.find((s) => within(host, s)), entities: owners };
    // bg.shop.example.com -> shop.example.com -> example.com
    for (let d = host; d.includes('.'); d = d.slice(d.indexOf('.') + 1)) {
        if (Object.hasOwn(warnings, d)) return { status: 'regulator', host, domain: d, warning: warnings[d] };
    }
    const partner = partners.find((p) => [p.site, ...(p.aliases || [])].some((s) => within(host, s)));
    if (partner) return { status: 'partner', host, domain: partner.site, partner, entities: entities.filter((e) => partner.via.includes(e.name)) };
    const abroad = notNotified.find((e) => e.sites.some((s) => within(host, s)));
    if (abroad) return { status: 'notNotified', host, domain: abroad.sites.find((s) => within(host, s)), entities: [abroad] };
    if (entities.some((e) => e.related.some((r) => within(host, r)))) return { status: 'unknown', host };
    for (const entity of entities) {
        const domain = (entity.guard || (entity.eik ? entity.sites : [])).find((s) => resembles(host, s));
        if (domain) return { status: 'similar', host, domain, entities: [entity] };
    }
    return { status: 'unknown', host };
};

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const assert = (condition, message) => {
    if (!condition) throw new Error(message);
};

const css = read("src/index.css");
const config = JSON.parse(read("vercel.json"));
const globalHeaders = config.headers.find((entry) => entry.source === "/(.*)")?.headers || [];
const headerMap = new Map(globalHeaders.map((header) => [header.key, header.value]));

assert(css.includes("--nav-bg-dark") && css.includes("--card-bg-dark"), "Dark navbar and card tokens are missing.");
assert(css.split("{").length === css.split("}").length, "CSS braces are unbalanced.");
assert(!fs.existsSync(path.join(root, "manifest.json")), "Duplicate root manifest.");
const manifest = JSON.parse(read("public/manifest.json"));
const html = read("index.html");
assert(html.includes('rel="manifest" href="/manifest.json"'), "Missing public manifest link.");
const favicon = "/assets/brand/ehm-favicon.svg?v=3";
assert(html.includes(`href="${favicon}"`) && manifest.icons.some(({ src }) => src === favicon),
    "HTML and manifest must reference the canonical favicon.");
assert(html.includes(`name="theme-color" content="${manifest.theme_color}"`), "Theme colors differ.");
const logo = read("public/assets/brand/ehm-logo.svg");
const component = read("src/components/BrandLogo.tsx");
const paths = [...logo.matchAll(/<path[^>]* d="([^"]+)"/g)].map((match) => match[1]);
assert(paths.length === 3 && paths.every((geometry) => component.includes(`d="${geometry}"`)),
    "BrandLogo geometry differs from the canonical SVG.");
for (const name of ["ehm-logo.svg", "ehm-favicon.svg", "ehm-mark.svg"]) {
    const deployed = read(`public/assets/brand/${name}`);
    assert(deployed === read(`assets/brand/${name}`), `Brand copies differ: ${name}`);
    assert(paths.every((geometry) => deployed.includes(`d="${geometry}"`)) &&
        !/<text\b/i.test(deployed), `Invalid vector brand asset: ${name}`);
}
for (const { src } of manifest.icons) {
    const iconPath = src.split("?")[0].replace(/^\//, "");
    const icon = fs.readFileSync(path.join(root, "public", iconPath));
    assert(icon.equals(fs.readFileSync(path.join(root, iconPath))), `Icon copies differ: ${src}`);
}
const csp = headerMap.get("Content-Security-Policy") || "";
for (const directive of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'"]) {
    assert(csp.split(";").map((part) => part.trim()).includes(directive), `Missing CSP directive: ${directive}`);
}
assert(headerMap.get("X-Content-Type-Options") === "nosniff", "Missing nosniff header.");
assert(headerMap.get("X-Frame-Options") === "DENY", "Missing frame protection.");
assert(headerMap.get("Referrer-Policy") === "strict-origin-when-cross-origin", "Missing Referrer Policy.");
assert(/max-age=63072000/i.test(headerMap.get("Strict-Transport-Security") || ""), "Missing HSTS header.");
assert(!headerMap.has("X-XSS-Protection"), "Deprecated X-XSS-Protection header is enabled.");
assert(!config.rewrites.some(({ destination }) => destination === "/index.html"), "Unexpected home fallback rewrite.");
assert(config.redirects.some(({ source, destination, statusCode }) =>
    source === "/projects-dr-momenul-islam.html" && destination === "/projects/dr-momenul-islam" && statusCode === 301),
"Legacy case-study redirect is missing.");
assert(headerMap.has("Permissions-Policy"), "Permissions Policy is missing.");
assert(/404/i.test(read("public/404.html")), "Public 404 page is missing its status.");
for (const endpoint of ["contact", "quick-audit"]) {
    assert(typeof require(path.join(root, "api", endpoint)) === "function", `Invalid API handler: ${endpoint}`);
}

console.log("Portfolio verification checks passed.");

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const assert = (condition, message) => {
    if (!condition) throw new Error(message);
};

const css = read("public/assets/styles/style.css");
const config = JSON.parse(read("vercel.json"));
const globalHeaders = config.headers.find((entry) => entry.source === "/(.*)")?.headers || [];
const headerMap = new Map(globalHeaders.map((header) => [header.key, header.value]));

assert(css.includes("--nav-bg-dark") && css.includes("--card-bg-dark"), "Dark navbar and card tokens are missing.");
assert(css.split("{").length === css.split("}").length, "CSS braces are unbalanced.");
const csp = headerMap.get("Content-Security-Policy") || "";
for (const directive of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'"]) {
    assert(csp.split(";").map((part) => part.trim()).includes(directive), `Missing CSP directive: ${directive}`);
}
assert(headerMap.get("X-Content-Type-Options") === "nosniff", "Missing nosniff header.");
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

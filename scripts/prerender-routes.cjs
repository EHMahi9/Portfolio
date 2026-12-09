const fs = require('fs');
const path = require('path');

const distDir = path.resolve(__dirname, '../dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const ssrBundlePath = path.resolve(__dirname, '../dist-ssr/entry-server.mjs');

async function prerender() {
  if (!fs.existsSync(indexHtmlPath)) {
    console.error('[prerender-routes] dist/index.html not found! Aborting.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

  if (!fs.existsSync(ssrBundlePath)) {
    console.error('[prerender-routes] dist-ssr/entry-server.mjs not found! Run SSR build first.');
    process.exit(1);
  }

  // Import SSR bundle compiled directly from React component source files
  const ssr = await import(`file://${ssrBundlePath.replace(/\\/g, '/')}`);
  function injectRoute(html, meta, route, content) {
    let updated = html;

    // Replace <title>
    updated = updated.replace(/<title>.*?<\/title>/s, () => `<title>${meta.title}</title>`);

    // Replace canonical
    updated = updated.replace(/<link rel="canonical" href=".*?"/s, () => `<link rel="canonical" href="${meta.canonical}"`);

    // Replace description
    updated = updated.replace(/<meta name="description" content=".*?"/s, () => `<meta name="description" content="${meta.description}"`);

    // Replace og:title
    updated = updated.replace(/<meta property="og:title" content=".*?"/s, () => `<meta property="og:title" content="${meta.ogTitle}"`);

    // Replace og:description
    updated = updated.replace(/<meta property="og:description" content=".*?"/s, () => `<meta property="og:description" content="${meta.ogDescription}"`);

    // Replace og:url
    updated = updated.replace(/<meta property="og:url" content=".*?"/s, () => `<meta property="og:url" content="${meta.canonical}"`);

    // Replace twitter:title
    updated = updated.replace(/<meta name="twitter:title" content=".*?"/s, () => `<meta name="twitter:title" content="${meta.ogTitle}"`);

    // Replace twitter:description
    updated = updated.replace(/<meta name="twitter:description" content=".*?"/s, () => `<meta name="twitter:description" content="${meta.ogDescription}"`);

    if (route !== '/') {
      updated = updated.replace(/<noscript>.*?<\/noscript>/s, '');
    }
    return updated.replace(/<div id="root"><\/div>/s,
      () => `<div id="root" data-prerendered-route="${route}">${content}</div>`);
  }

  for (const route of Object.keys(ssr.routeMetadata)) {
    const targetDir = path.join(distDir, route.slice(1));
    fs.mkdirSync(targetDir, { recursive: true });
    const html = injectRoute(baseHtml, ssr.routeMetadata[route], route, ssr.renderRoute(route));
    fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
    console.log(`[prerender-routes] Generated ${route}`);
  }

  // Clean up dist-ssr after prerender
  try {
    const distSsrDir = path.resolve(__dirname, '../dist-ssr');
    if (fs.existsSync(distSsrDir)) {
      fs.rmSync(distSsrDir, { recursive: true, force: true });
      console.log('[prerender-routes] Cleaned temporary dist-ssr directory.');
    }
  } catch (err) {
    // Ignore cleanup error if file locked
  }

  console.log('[prerender-routes] All client routes pre-rendered with customized SEO metadata and full DOM HTML.');
}

prerender().catch((err) => {
  console.error('[prerender-routes] Error during prerender:', err);
  process.exit(1);
});

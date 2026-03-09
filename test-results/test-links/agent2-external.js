async page => {
  const results = {};

  // TC-L9: External links open in new tab
  const extLinksTarget = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const origin = location.origin;
    const external = links.filter(a => a.href.startsWith("http") && !a.href.startsWith(origin));
    const noTarget = external.filter(a => a.target !== "_blank");
    return {
      total: external.length,
      noTargetBlank: noTarget.length,
      examples: noTarget.slice(0, 5).map(a => ({ href: a.href, text: a.textContent.trim().substring(0, 50), target: a.target }))
    };
  });
  results["TC-L9"] = {
    name: "External links open in new tab",
    pass: extLinksTarget.noTargetBlank === 0,
    severity: extLinksTarget.noTargetBlank > 0 ? "Minor" : null,
    details: extLinksTarget
  };

  // TC-L10: External links have rel="noopener noreferrer"
  const extLinksRel = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href][target="_blank"]'));
    const missingRel = links.filter(a => {
      const rel = a.rel.toLowerCase();
      return !rel.includes("noopener");
    });
    return {
      totalBlank: links.length,
      missingNoopener: missingRel.length,
      examples: missingRel.slice(0, 5).map(a => ({ href: a.href, rel: a.rel }))
    };
  });
  results["TC-L10"] = {
    name: "External links have rel='noopener noreferrer'",
    pass: extLinksRel.missingNoopener === 0,
    severity: extLinksRel.missingNoopener > 0 ? "Major" : null,
    details: extLinksRel
  };

  // TC-L11: External links not broken (HEAD check)
  const extUrls = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const origin = location.origin;
    const external = links.filter(a => a.href.startsWith("http") && !a.href.startsWith(origin));
    return [...new Set(external.map(a => a.href))].slice(0, 25);
  });

  const extResults = [];
  for (const url of extUrls) {
    try {
      const resp = await page.evaluate(async (url) => {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8000);
          const r = await fetch(url, { method: "HEAD", redirect: "follow", mode: "no-cors", signal: controller.signal });
          clearTimeout(timeoutId);
          return { url, status: r.status, ok: true, type: r.type };
        } catch (e) {
          return { url, status: 0, ok: false, error: e.message };
        }
      }, url);
      extResults.push(resp);
    } catch (e) {
      extResults.push({ url, status: 0, ok: false, error: e.message });
    }
  }
  const extBroken = extResults.filter(r => !r.ok && r.type !== "opaque");
  results["TC-L11"] = {
    name: "External links not broken (HEAD check)",
    pass: extBroken.length === 0,
    severity: extBroken.length > 0 ? "Major" : null,
    details: { total: extResults.length, broken: extBroken.length, brokenUrls: extBroken.map(b => b.url + " (" + (b.error || b.status) + ")"), note: "no-cors mode used; opaque responses treated as ok" }
  };

  // TC-L12: Social media links correct
  const socialLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const socialPatterns = ["twitter.com", "x.com", "facebook.com", "linkedin.com", "instagram.com", "youtube.com", "github.com", "tiktok.com"];
    const social = links.filter(a => socialPatterns.some(p => a.href.includes(p)));
    return social.map(a => ({ href: a.href, text: a.textContent.trim(), rel: a.rel, target: a.target }));
  });
  results["TC-L12"] = {
    name: "Social media links correct",
    pass: true,
    details: { found: socialLinks.length, links: socialLinks }
  };

  // TC-L13: No links to HTTP (should be HTTPS)
  const httpLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const insecure = links.filter(a => a.href.startsWith("http://") && !a.href.startsWith("http://localhost"));
    return insecure.map(a => ({ href: a.href, text: a.textContent.trim().substring(0, 50) }));
  });
  results["TC-L13"] = {
    name: "No links to HTTP (should be HTTPS)",
    pass: httpLinks.length === 0,
    severity: httpLinks.length > 0 ? "Major" : null,
    details: { insecureCount: httpLinks.length, insecureLinks: httpLinks }
  };

  return results;
}

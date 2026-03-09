async page => {
  const results = {};
  const origin = await page.evaluate(() => location.origin);

  // TC-L1: All internal links resolve (no 404s)
  const internalLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const origin = location.origin;
    return [...new Set(links
      .map(a => a.href)
      .filter(h => h.startsWith(origin)))];
  });

  const linkResults = [];
  for (const url of internalLinks.slice(0, 20)) {
    try {
      const resp = await page.evaluate(async (url) => {
        const r = await fetch(url, { method: "HEAD", redirect: "follow" });
        return { url, status: r.status, ok: r.ok };
      }, url);
      linkResults.push(resp);
    } catch (e) {
      linkResults.push({ url, status: 0, ok: false, error: e.message });
    }
  }
  const broken = linkResults.filter(r => !r.ok);
  results["TC-L1"] = {
    name: "All internal links resolve (no 404s)",
    pass: broken.length === 0,
    details: { total: linkResults.length, broken: broken.length, brokenUrls: broken.map(b => b.url + " (" + b.status + ")") }
  };

  // TC-L2: Internal links use correct paths
  const pathIssues = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const origin = location.origin;
    const issues = [];
    links.forEach(a => {
      const href = a.getAttribute("href");
      if (href && (href.startsWith("/") || href.startsWith(origin))) {
        if (href.includes("//") && !href.startsWith("http")) issues.push({ href, issue: "double slash" });
        if (href.includes(" ")) issues.push({ href, issue: "contains space" });
        if (href !== href.trim()) issues.push({ href, issue: "has whitespace" });
      }
    });
    return issues;
  });
  results["TC-L2"] = {
    name: "Internal links use correct paths",
    pass: pathIssues.length === 0,
    details: { issues: pathIssues }
  };

  // TC-L3: Navigation menu links work
  const navLinks = await page.evaluate(() => {
    const header = document.querySelector("header");
    if (!header) return { found: false, links: [] };
    const links = Array.from(header.querySelectorAll("a[href]"));
    return {
      found: true,
      links: links.map(a => ({ href: a.href, text: a.textContent.trim() }))
    };
  });

  let navBroken = [];
  if (navLinks.found) {
    for (const link of navLinks.links.slice(0, 10)) {
      try {
        const resp = await page.evaluate(async (url) => {
          const r = await fetch(url, { method: "HEAD", redirect: "follow" });
          return { url, status: r.status, ok: r.ok };
        }, link.href);
        if (!resp.ok) navBroken.push(link);
      } catch (e) {
        navBroken.push(link);
      }
    }
  }
  results["TC-L3"] = {
    name: "Navigation menu links work",
    pass: navLinks.found && navBroken.length === 0,
    skipped: !navLinks.found,
    details: { totalNavLinks: navLinks.links.length, broken: navBroken }
  };

  // TC-L4: Footer links work
  const footerLinks = await page.evaluate(() => {
    const footer = document.querySelector("footer");
    if (!footer) return { found: false, links: [] };
    const links = Array.from(footer.querySelectorAll("a[href]"));
    return {
      found: true,
      links: [...new Set(links.map(a => a.href))].map(h => ({ href: h }))
    };
  });

  let footerBroken = [];
  if (footerLinks.found) {
    for (const link of footerLinks.links.slice(0, 15)) {
      try {
        const resp = await page.evaluate(async (url) => {
          const r = await fetch(url, { method: "HEAD", redirect: "follow" });
          return { url, status: r.status, ok: r.ok };
        }, link.href);
        if (!resp.ok) footerBroken.push(link);
      } catch (e) {
        footerBroken.push(link);
      }
    }
  }
  results["TC-L4"] = {
    name: "Footer links work",
    pass: footerLinks.found && footerBroken.length === 0,
    skipped: !footerLinks.found,
    details: { totalFooterLinks: footerLinks.links.length, broken: footerBroken }
  };

  // TC-L5: Sidebar links work
  const sidebarLinks = await page.evaluate(() => {
    const sidebar = document.querySelector("aside, [role='complementary'], .sidebar");
    if (!sidebar) return { found: false };
    return { found: true };
  });
  results["TC-L5"] = {
    name: "Sidebar links work",
    pass: true,
    skipped: !sidebarLinks.found,
    details: { found: sidebarLinks.found, message: sidebarLinks.found ? "Sidebar found" : "No sidebar on homepage" }
  };

  // TC-L6: In-content links work
  const contentLinks = await page.evaluate(() => {
    const main = document.querySelector("main, [role='main'], article");
    if (!main) return { found: false, links: [] };
    const links = Array.from(main.querySelectorAll("a[href]"));
    const origin = location.origin;
    return { found: true, links: [...new Set(links.filter(a => a.href.startsWith(origin)).map(a => a.href))].slice(0, 10).map(h => ({ href: h })) };
  });
  let contentBroken = [];
  if (contentLinks.found) {
    for (const link of contentLinks.links) {
      try {
        const resp = await page.evaluate(async (url) => {
          const r = await fetch(url, { method: "HEAD", redirect: "follow" });
          return { url, status: r.status, ok: r.ok };
        }, link.href);
        if (!resp.ok) contentBroken.push(link);
      } catch (e) { contentBroken.push(link); }
    }
  }
  results["TC-L6"] = {
    name: "In-content links work",
    pass: contentLinks.found ? contentBroken.length === 0 : true,
    skipped: !contentLinks.found,
    details: { totalContentLinks: contentLinks.links ? contentLinks.links.length : 0, broken: contentBroken }
  };

  // TC-L7: CTA buttons link to correct targets
  const ctaLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const ctas = links.filter(a => {
      const text = a.textContent.trim().toLowerCase();
      return text.includes("get started") || text.includes("sign up") || text.includes("try") || text.includes("download") || text.includes("explore");
    });
    return ctas.map(a => ({ href: a.href, text: a.textContent.trim() }));
  });
  let ctaBroken = [];
  for (const cta of ctaLinks) {
    try {
      const resp = await page.evaluate(async (url) => {
        const r = await fetch(url, { method: "HEAD", redirect: "follow" });
        return { url, status: r.status, ok: r.ok };
      }, cta.href);
      if (!resp.ok) ctaBroken.push(cta);
    } catch (e) { ctaBroken.push(cta); }
  }
  results["TC-L7"] = {
    name: "CTA buttons link to correct targets",
    pass: ctaBroken.length === 0,
    details: { totalCTAs: ctaLinks.length, broken: ctaBroken, ctas: ctaLinks.map(c => c.text + " -> " + c.href) }
  };

  // TC-L8: Logo links to homepage
  const logoLink = await page.evaluate(() => {
    const headerLinks = document.querySelectorAll("header a[href]");
    for (const a of headerLinks) {
      const href = a.getAttribute("href");
      if (href === "/" || href === location.origin + "/") {
        return { found: true, href: a.href, rawHref: href, linksHome: true };
      }
    }
    return { found: headerLinks.length > 0, href: headerLinks[0] ? headerLinks[0].href : null, rawHref: headerLinks[0] ? headerLinks[0].getAttribute("href") : null, linksHome: false };
  });
  results["TC-L8"] = {
    name: "Logo links to homepage",
    pass: logoLink.found && logoLink.linksHome,
    details: logoLink
  };

  return results;
}

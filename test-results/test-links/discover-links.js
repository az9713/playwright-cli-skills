async page => {
  const allLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a[href]"));
    const origin = location.origin;
    const results = links.map(a => ({
      href: a.href,
      rawHref: a.getAttribute("href"),
      text: a.textContent.trim().substring(0, 80),
      target: a.target,
      rel: a.rel,
      isInternal: a.href.startsWith(origin) || a.getAttribute("href").startsWith("/"),
      isExternal: a.href.startsWith("http") && !a.href.startsWith(origin),
      isMailto: a.href.startsWith("mailto:"),
      isTel: a.href.startsWith("tel:"),
      isAnchor: a.getAttribute("href").startsWith("#"),
      hasDownload: a.hasAttribute("download"),
      inNav: !!a.closest("nav"),
      inFooter: !!a.closest("footer"),
      inMain: !!a.closest("main")
    }));
    return results;
  });
  const internal = allLinks.filter(l => l.isInternal);
  const external = allLinks.filter(l => l.isExternal);
  const mailto = allLinks.filter(l => l.isMailto);
  const tel = allLinks.filter(l => l.isTel);
  const download = allLinks.filter(l => l.hasDownload);
  return {
    total: allLinks.length,
    internalCount: internal.length,
    externalCount: external.length,
    mailtoCount: mailto.length,
    telCount: tel.length,
    downloadCount: download.length,
    uniqueInternalHrefs: [...new Set(internal.map(l => l.href))],
    uniqueExternalHrefs: [...new Set(external.map(l => l.href))],
    allLinks: allLinks
  };
}

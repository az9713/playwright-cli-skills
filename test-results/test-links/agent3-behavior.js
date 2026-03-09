async page => {
  const results = {};

  // TC-L14: Links have descriptive text
  const genericLinks = await page.evaluate(() => {
    const genericTexts = ["click here", "here", "read more", "link", "more", "learn more"];
    const links = Array.from(document.querySelectorAll("a[href]"));
    const generic = links.filter(a => {
      const text = a.textContent.trim().toLowerCase();
      return genericTexts.includes(text);
    });
    const emptyText = links.filter(a => {
      const text = a.textContent.trim();
      const hasAriaLabel = a.hasAttribute("aria-label");
      const hasTitle = a.hasAttribute("title");
      const hasImg = a.querySelector("img[alt], svg");
      return text === "" && !hasAriaLabel && !hasTitle && !hasImg;
    });
    return {
      genericCount: generic.length,
      emptyCount: emptyText.length,
      generic: generic.slice(0, 5).map(a => ({ href: a.href, text: a.textContent.trim() })),
      empty: emptyText.slice(0, 5).map(a => ({ href: a.href }))
    };
  });
  results["TC-L14"] = {
    name: "Links have descriptive text",
    pass: genericLinks.genericCount === 0 && genericLinks.emptyCount === 0,
    severity: (genericLinks.genericCount + genericLinks.emptyCount) > 0 ? "Minor" : null,
    details: genericLinks
  };

  // TC-L15: Links visually distinguishable from text
  const linkStyles = await page.evaluate(() => {
    const link = document.querySelector("a[href]");
    const para = document.querySelector("p");
    if (!link || !para) return { found: false };
    const linkStyle = getComputedStyle(link);
    const paraStyle = getComputedStyle(para);
    return {
      found: true,
      linkColor: linkStyle.color,
      paraColor: paraStyle.color,
      linkDecoration: linkStyle.textDecoration,
      paraDecoration: paraStyle.textDecoration,
      different: linkStyle.color !== paraStyle.color || linkStyle.textDecoration !== paraStyle.textDecoration
    };
  });
  results["TC-L15"] = {
    name: "Links visually distinguishable from text",
    pass: linkStyles.found ? linkStyles.different : true,
    skipped: !linkStyles.found,
    details: linkStyles
  };

  // TC-L16: Visited links have different style
  const visitedCheck = await page.evaluate(() => {
    const styles = Array.from(document.styleSheets);
    let hasVisited = false;
    try {
      for (const sheet of styles) {
        try {
          const rules = Array.from(sheet.cssRules || []);
          for (const rule of rules) {
            if (rule.selectorText && rule.selectorText.includes(":visited")) {
              hasVisited = true;
              break;
            }
          }
        } catch (e) { /* cross-origin stylesheet */ }
        if (hasVisited) break;
      }
    } catch (e) {}
    return { hasVisitedStyles: hasVisited };
  });
  results["TC-L16"] = {
    name: "Visited links have different style",
    pass: visitedCheck.hasVisitedStyles,
    severity: !visitedCheck.hasVisitedStyles ? "Info" : null,
    details: visitedCheck
  };

  // TC-L17: Links have hover state
  const hoverCheck = await page.evaluate(() => {
    const styles = Array.from(document.styleSheets);
    let hasHover = false;
    try {
      for (const sheet of styles) {
        try {
          const rules = Array.from(sheet.cssRules || []);
          for (const rule of rules) {
            if (rule.selectorText && rule.selectorText.includes("a:hover")) {
              hasHover = true;
              break;
            }
            if (rule.selectorText && rule.selectorText.includes("a") && rule.selectorText.includes(":hover")) {
              hasHover = true;
              break;
            }
          }
        } catch (e) {}
        if (hasHover) break;
      }
    } catch (e) {}
    return { hasHoverStyles: hasHover };
  });
  results["TC-L17"] = {
    name: "Links have hover state",
    pass: hoverCheck.hasHoverStyles,
    severity: !hoverCheck.hasHoverStyles ? "Minor" : null,
    details: hoverCheck
  };

  // TC-L18: Links have focus state
  const focusCheck = await page.evaluate(() => {
    const link = document.querySelector("a[href]");
    if (!link) return { found: false };
    link.focus();
    const style = getComputedStyle(link);
    const hasOutline = style.outlineStyle !== "none" && style.outlineWidth !== "0px";
    const hasBoxShadow = style.boxShadow !== "none";
    const hasBorder = false;
    return {
      found: true,
      hasFocusIndicator: hasOutline || hasBoxShadow,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
      boxShadow: style.boxShadow.substring(0, 50)
    };
  });
  results["TC-L18"] = {
    name: "Links have focus state",
    pass: focusCheck.found ? focusCheck.hasFocusIndicator : true,
    skipped: !focusCheck.found,
    severity: focusCheck.found && !focusCheck.hasFocusIndicator ? "Major" : null,
    details: focusCheck
  };

  // TC-L19: Anchor links scroll to correct section
  const anchorLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href^="#"]'));
    const results = [];
    for (const a of links) {
      const targetId = a.getAttribute("href").substring(1);
      if (!targetId) continue;
      const target = document.getElementById(targetId);
      results.push({ href: a.getAttribute("href"), text: a.textContent.trim(), targetExists: !!target });
    }
    return results;
  });
  const brokenAnchors = anchorLinks.filter(a => !a.targetExists);
  results["TC-L19"] = {
    name: "Anchor links scroll to correct section",
    pass: brokenAnchors.length === 0,
    skipped: anchorLinks.length === 0,
    severity: brokenAnchors.length > 0 ? "Major" : null,
    details: { total: anchorLinks.length, broken: brokenAnchors.length, brokenAnchors }
  };

  // TC-L20: Download links have download attribute
  const downloadLinks = await page.evaluate(() => {
    const exts = [".pdf", ".zip", ".doc", ".docx", ".xls", ".xlsx", ".csv", ".tar", ".gz", ".rar"];
    const links = Array.from(document.querySelectorAll("a[href]"));
    const downloadable = links.filter(a => exts.some(ext => a.href.toLowerCase().endsWith(ext)));
    const missingAttr = downloadable.filter(a => !a.hasAttribute("download"));
    return {
      total: downloadable.length,
      missingDownload: missingAttr.length,
      links: downloadable.map(a => ({ href: a.href, hasDownload: a.hasAttribute("download") }))
    };
  });
  results["TC-L20"] = {
    name: "Download links have download attribute",
    pass: downloadLinks.missingDownload === 0,
    skipped: downloadLinks.total === 0,
    details: downloadLinks
  };

  // TC-L21: Email links use mailto:
  const emailLinks = await page.evaluate(() => {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const links = Array.from(document.querySelectorAll("a[href]"));
    const withEmail = links.filter(a => emailRegex.test(a.textContent) || emailRegex.test(a.href));
    const noMailto = withEmail.filter(a => !a.href.startsWith("mailto:"));
    return {
      total: withEmail.length,
      noMailto: noMailto.length,
      links: withEmail.map(a => ({ href: a.href, text: a.textContent.trim(), isMailto: a.href.startsWith("mailto:") }))
    };
  });
  results["TC-L21"] = {
    name: "Email links use mailto:",
    pass: emailLinks.noMailto === 0,
    skipped: emailLinks.total === 0,
    details: emailLinks
  };

  // TC-L22: Phone links use tel:
  const phoneLinks = await page.evaluate(() => {
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    const links = Array.from(document.querySelectorAll("a[href]"));
    const withPhone = links.filter(a => phoneRegex.test(a.textContent) || phoneRegex.test(a.href));
    const noTel = withPhone.filter(a => !a.href.startsWith("tel:"));
    return {
      total: withPhone.length,
      noTel: noTel.length,
      links: withPhone.map(a => ({ href: a.href, text: a.textContent.trim(), isTel: a.href.startsWith("tel:") }))
    };
  });
  results["TC-L22"] = {
    name: "Phone links use tel:",
    pass: phoneLinks.noTel === 0,
    skipped: phoneLinks.total === 0,
    details: phoneLinks
  };

  // TC-L23: No orphan pages (simplified - check if nav links cover major sections)
  const navCoverage = await page.evaluate(() => {
    const navLinks = Array.from(document.querySelectorAll("nav a[href], header a[href]"));
    const footerLinks = Array.from(document.querySelectorAll("footer a[href]"));
    const allPageLinks = Array.from(document.querySelectorAll("a[href]"));
    const origin = location.origin;
    const internalPages = [...new Set(allPageLinks.filter(a => a.href.startsWith(origin)).map(a => new URL(a.href).pathname))];
    const navPages = [...new Set(navLinks.map(a => new URL(a.href).pathname).filter(p => p !== "#"))];
    const footerPages = [...new Set(footerLinks.map(a => { try { return new URL(a.href).pathname; } catch(e) { return ""; } }).filter(p => p && p !== "#"))];
    const reachable = new Set([...navPages, ...footerPages]);
    const orphans = internalPages.filter(p => !reachable.has(p));
    return { totalInternalPages: internalPages.length, reachableFromNav: navPages.length, reachableFromFooter: footerPages.length, orphanPages: orphans };
  });
  results["TC-L23"] = {
    name: "No orphan pages",
    pass: navCoverage.orphanPages.length === 0,
    severity: navCoverage.orphanPages.length > 0 ? "Info" : null,
    details: navCoverage
  };

  return results;
}

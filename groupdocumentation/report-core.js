// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Renick Bell <renick@gmail.com> (https://renickbell.net)
// Part of html-report-generator.
//
// This program is free software: you can redistribute it and/or modify it under
// the terms of the GNU General Public License as published by the Free Software
// Foundation, either version 3 of the License, or (at your option) any later
// version. This program is distributed WITHOUT ANY WARRANTY; see the GNU General
// Public License (the LICENSE file) for details.
'use strict';
// report-core.js: the pure markdown-to-report engine shared by the CLI
// (md-to-brief.js, render-report.js) and the browser interface (index.html).
//
// It has NO dependency on fs, path, process, or the DOM: it turns a markdown
// string plus a CSS string into a finished HTML report. Because both the CLI
// and the browser call the exact same functions, the interface preview is
// byte-for-byte what the CLI writes to disk.
//
// UMD wrapper: exposes `module.exports` under Node and `window.ReportCore`
// (or `self.ReportCore`) in a browser, with no build step.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ReportCore = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  // ---- shared error (throws in both Node and browser) ----
  function coreError(msg) { throw new Error(msg); }

  // ---- tiny POSIX-path helpers (avoid the Node `path` module) ----
  function baseName(p) {
    const s = String(p).replace(/\/+$/, '');
    const i = s.lastIndexOf('/');
    return i === -1 ? s : s.slice(i + 1);
  }
  function dirName(p) {
    const s = String(p).replace(/\/+$/, '');
    const i = s.lastIndexOf('/');
    if (i === -1) return '.';
    if (i === 0) return '/';
    return s.slice(0, i);
  }

  // ---- date and time helpers ----
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatTime(d) {
    if (!d) d = new Date();
    if (d instanceof Date) {
      if (isNaN(d.getTime())) return '';
      return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    }
    const s = String(d).trim();
    if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(s)) return s;
    const parsed = new Date(s);
    if (!isNaN(parsed.getTime())) {
      return `${pad2(parsed.getHours())}:${pad2(parsed.getMinutes())}:${pad2(parsed.getSeconds())}`;
    }
    return '';
  }

  function formatDateTime(d) {
    if (!d) d = new Date();
    if (d instanceof Date) {
      if (isNaN(d.getTime())) return '';
      return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    }
    const s = String(d).trim();
    if (/\d{4}-\d{2}-\d{2}\s+\d{1,2}:\d{2}/.test(s)) return s;
    const parsed = new Date(s);
    if (!isNaN(parsed.getTime())) {
      return `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(parsed.getDate())} ${pad2(parsed.getHours())}:${pad2(parsed.getMinutes())}:${pad2(parsed.getSeconds())}`;
    }
    return s;
  }

  // =========================================================================
  // Parsing: markdown source -> JSON brief  (from md-to-brief.js)
  // =========================================================================

  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  const STATUS_TOKENS = ['VERIFIED', 'DONE', 'FIXED', 'INCORRECT', 'BROKEN', 'UNVERIFIED', 'PENDING'];
  const STATUS_TOKEN_SET = new Set(STATUS_TOKENS);
  const STATUS_TOKEN_RE = /\[([A-Z]+)\]/g;

  function replaceStatusTokens(html) {
    return html.replace(STATUS_TOKEN_RE, (m, tok) => {
      if (!STATUS_TOKEN_SET.has(tok)) return m;
      return `<span class="status ${tok.toLowerCase()}">${tok}</span>`;
    });
  }

  // Escape a string for use inside a double-quoted HTML attribute.
  function escAttr(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // A link or image target may not carry a script scheme. The scheme is read
  // after dropping whitespace and control characters, which browsers ignore
  // when they parse a URL, so "java\tscript:" is caught too. `data:` is
  // allowed for images (inline pictures) but not for links. Anything unsafe
  // is replaced by "#" so the text still renders and nothing executes.
  const UNSAFE_SCHEME_RE = /^(javascript|vbscript|data):/i;
  function safeUrl(url, allowData) {
    const s = String(url);
    // Inspect only the scheme prefix (up to 64 non-control/non-space chars)
    // so multi-megabyte data: URLs are checked in O(1) time without copying.
    let probe = '';
    for (let i = 0; i < s.length && probe.length < 64; i++) {
      const c = s.charCodeAt(i);
      if (c <= 0x20 || (c >= 0x7f && c <= 0x9f)) continue;
      probe += s[i].toLowerCase();
    }
    const m = probe.match(/^([a-z][a-z0-9+.-]*):/);
    if (!m) return url;
    if (allowData && m[1] === 'data' && /^data:image\//.test(probe)) return url;
    return UNSAFE_SCHEME_RE.test(probe) ? '#' : url;
  }

  // Parse the (...) target of a Markdown image or link starting at `openIdx`
  // (where s[openIdx] === '('). Supports angle-bracket destinations `<...>`,
  // balanced parentheses inside URLs, optional `"..."` or `'...'` titles, and
  // (for images) unbracketed relative paths containing spaces. Linear time.
  function parseMdTarget(s, openIdx, allowSpaces) {
    const n = s.length;
    let p = openIdx + 1;
    while (p < n && (s[p] === ' ' || s[p] === '\t')) p++;
    if (p >= n || s[p] === '\n') return null;

    if (s[p] === '<') {
      let gt = p + 1;
      while (gt < n && s[gt] !== '>' && s[gt] !== '\n' && s[gt] !== '<') gt++;
      if (gt >= n || s[gt] !== '>') return null;
      const url = s.slice(p + 1, gt).trim();
      if (!url) return null;
      p = gt + 1;
      while (p < n && (s[p] === ' ' || s[p] === '\t')) p++;
      let title = '';
      if (p < n && (s[p] === '"' || s[p] === "'")) {
        const q = s[p++];
        const tStart = p;
        while (p < n && s[p] !== q && s[p] !== '\n') p++;
        if (p >= n || s[p] !== q) return null;
        title = s.slice(tStart, p);
        p++;
        while (p < n && (s[p] === ' ' || s[p] === '\t')) p++;
      }
      if (p < n && s[p] === ')') return { url, title, endIdx: p };
      return null;
    }

    let k = p;
    let depth = 0;
    let quote = null;
    while (k < n && s[k] !== '\n' && s[k] !== '\u0000') {
      const ch = s[k];
      if (quote) {
        if (ch === quote) quote = null;
        k++;
        continue;
      }
      if (ch === '(') { depth++; k++; continue; }
      if (ch === ')') {
        if (depth === 0) break;
        depth--;
        k++;
        continue;
      }
      if ((ch === '"' || ch === "'") && k > p && (s[k - 1] === ' ' || s[k - 1] === '\t')) {
        quote = ch;
      }
      k++;
    }
    if (k >= n || s[k] !== ')') return null;
    const raw = s.slice(p, k).trim();
    if (!raw) return null;

    let url = raw;
    let title = '';
    const last = raw[raw.length - 1];
    if (last === '"' || last === "'") {
      const openQ = raw.lastIndexOf(last, raw.length - 2);
      if (openQ > 0 && (raw[openQ - 1] === ' ' || raw[openQ - 1] === '\t')) {
        url = raw.slice(0, openQ).trim();
        title = raw.slice(openQ + 1, -1);
      }
    }
    if (!url) return null;
    if (!allowSpaces && /\s/.test(url)) return null;
    return { url, title, endIdx: k };
  }

  // Linear-time scanner for Markdown images (`![alt](target)`) or links
  // (`[text](target)`). Anchoring on `](` avoids quadratic backtracking on
  // pathological strings containing thousands of unclosed `[` or `![`.
  function replaceMdBrackets(src, isImage, buildHtml) {
    if (src.indexOf('](') === -1) return src;
    let out = '';
    let pos = 0;
    let search = 0;
    while (search < src.length) {
      const mid = src.indexOf('](', search);
      if (mid === -1) break;
      // Walk backward from `mid` to find the matching `[` on the same line,
      // never crossing before `pos`.
      let open = -1;
      let bracketDepth = 0;
      for (let j = mid - 1; j >= pos; j--) {
        const ch = src[j];
        if (ch === '\n') break;
        if (ch === ']') { bracketDepth++; continue; }
        if (ch === '[') {
          if (bracketDepth === 0) { open = j; break; }
          bracketDepth--;
        }
      }
      if (open === -1) { search = mid + 2; continue; }
      const hasBang = open > pos && src[open - 1] === '!';
      if (isImage ? !hasBang : hasBang) { search = mid + 2; continue; }
      const label = src.slice(open + 1, mid);
      if (!isImage && label.length === 0) { search = mid + 2; continue; }
      const target = parseMdTarget(src, mid + 1, isImage);
      if (!target) { search = mid + 2; continue; }
      const start = isImage ? open - 1 : open;
      out += src.slice(pos, start) + buildHtml(label, target.url, target.title);
      pos = target.endIdx + 1;
      search = pos;
    }
    return pos === 0 ? src : out + src.slice(pos);
  }

  function renderInline(src) {
    // Protected spans are pulled out first so the later inline transforms
    // (HTML-escaping, bold/italic, em-dash, status tokens) cannot mangle their
    // contents. Each is swapped for a NUL-delimited placeholder and restored at
    // the end. The delimiter must be written as a backslash-u-0000 escape, never
    // as a literal NUL byte: a raw NUL in the source makes git treat this file
    // as binary, which costs us diffs, blame, and three-way merges.
    const codeSpans = [];   // inline `code`
    const rawHtml = [];     // images and links: finished HTML, inserted verbatim

    // Inline code first, so a `![x](y)` or `[x](y)` inside backticks stays literal.
    let t = src.replace(/`([^`]+)`/g, (_, c) => {
      codeSpans.push(escHtml(c));
      return `\u0000C${codeSpans.length - 1}\u0000`;
    });

    // Images: ![alt](src "optional title"). Extracted before links, because a
    // link pattern would otherwise also match the [alt](src) tail of an image.
    t = replaceMdBrackets(t, true, (alt, url, title) => {
      const titleAttr = title ? ` title="${escAttr(title)}"` : '';
      rawHtml.push(`<img src="${escAttr(safeUrl(url, true))}" alt="${escAttr(alt)}"${titleAttr}>`);
      return `\u0000H${rawHtml.length - 1}\u0000`;
    });

    // Links: [text](href "optional title").
    t = replaceMdBrackets(t, false, (text, href, title) => {
      const titleAttr = title ? ` title="${escAttr(title)}"` : '';
      const inner = escHtml(text)
        .replace(/\u0000C(\d+)\u0000/g, (_, i) => `<code>${codeSpans[+i]}</code>`)
        .replace(/\u0000H(\d+)\u0000/g, (_, i) => rawHtml[+i]);
      rawHtml.push(`<a href="${escAttr(safeUrl(href, false))}"${titleAttr}>${inner}</a>`);
      return `\u0000H${rawHtml.length - 1}\u0000`;
    });

    // Bare URLs (GFM autolinks): "Available at: https://doi.org/..." becomes a
    // link. Trailing sentence punctuation is not part of the URL, and a closing
    // parenthesis is kept only while it balances one inside the URL, so DOIs
    // such as 10.1016/s0167-8760(97)00071-8 survive intact.
    t = t.replace(/\bhttps?:\/\/[^\s<>"\u0000]+/g, (url) => {
      let tail = '';
      for (;;) {
        const last = url[url.length - 1];
        if (/[.,;:!?'*_]/.test(last)) { tail = last + tail; url = url.slice(0, -1); continue; }
        if (last === ')' && (url.match(/\(/g) || []).length < (url.match(/\)/g) || []).length) {
          tail = last + tail; url = url.slice(0, -1); continue;
        }
        break;
      }
      rawHtml.push(`<a href="${escAttr(url)}">${escHtml(url)}</a>`);
      return `\u0000H${rawHtml.length - 1}\u0000${tail}`;
    });

    // Convert pandoc [@key] citations if present (linear-time scan to avoid
    // quadratic backtracking on repeated unclosed `[@`).
    if (t.indexOf('[@') !== -1) {
      let out = '';
      let pos = 0;
      while (pos < t.length) {
        const start = t.indexOf('[@', pos);
        if (start === -1) { out += t.slice(pos); break; }
        const end = t.indexOf(']', start + 2);
        if (end === -1) { out += t.slice(pos); break; }
        const nested = t.indexOf('[@', start + 2);
        if (nested !== -1 && nested < end) {
          out += t.slice(pos, nested);
          pos = nested;
          continue;
        }
        const cite = t.slice(start + 2, end);
        if (cite.length === 0) {
          out += t.slice(pos, end + 1);
          pos = end + 1;
          continue;
        }
        const formatted = cite.split(';').map(s => s.trim().replace(/^@/, '')).join('; ');
        out += t.slice(pos, start) + `(${formatted})`;
        pos = end + 1;
      }
      t = out;
    }

    t = escHtml(t);
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    t = replaceStatusTokens(t);
    t = t.replace(/\u0000C(\d+)\u0000/g, (_, i) => `<code>${codeSpans[+i]}</code>`);
    t = t.replace(/\u0000H(\d+)\u0000/g, (_, i) => rawHtml[+i]);
    return t;
  }

  // Render a run of free Markdown (paragraphs, lists, #### headings, tables,
  // fenced code, quotes, rules) to an HTML fragment. Used for content that is
  // stored as one HTML string in the brief (phase, slide, lesson).
  // Headings inside such a fragment never join the TOC.
  function renderParagraphs(text) {
    const subheading = (title) => `<h4>${esc(title)}</h4>`;
    return parseSimpleBody(text).map(s => renderSection(s, subheading)).join('\n');
  }

  // A quote's text is stored as HTML: one paragraph renders inline, several
  // render as separate paragraphs.
  function renderQuote(text) {
    return /\n[ \t]*\n/.test(text) ? renderParagraphs(text) : renderInline(text);
  }

  // Drop a trailing " # comment" from a frontmatter line. When the value
  // starts with a quote (or a bracketed list), the comment can only begin
  // after the closing quote (or bracket), so `title: "a #b"` keeps its text.
  // Unquoted values behave exactly as before: the first space followed by #
  // ends the value.
  // Linear-time removal of a trailing " # comment" (whitespace followed by #
  // to end of line). Avoids quadratic regex backtracking on long runs of spaces.
  function stripTrailingComment(s) {
    for (let k = 1; k < s.length; k++) {
      if (s[k] === '#' && s.charCodeAt(k - 1) <= 0x20) {
        let j = k - 1;
        while (j > 0 && s.charCodeAt(j - 1) <= 0x20) j--;
        return s.slice(0, j);
      }
    }
    return s;
  }

  function stripFrontmatterComment(raw) {
    const m = raw.match(/^(\s*[A-Za-z_][A-Za-z0-9_]*\s*:\s*)(.*)$/);
    if (m) {
      const head = m[1];
      const rest = m[2];
      const open = rest[0];
      let end = -1;
      if (open === '"' || open === "'") {
        for (let k = 1; k < rest.length; k++) {
          if (rest[k] === '\\') { k++; continue; }
          if (rest[k] === open) { end = k; break; }
        }
      } else if (open === '[') {
        let quote = null;
        for (let k = 1; k < rest.length; k++) {
          const ch = rest[k];
          if (quote) {
            if (ch === '\\') { k++; continue; }
            if (ch === quote) quote = null;
          } else if (ch === '"' || ch === "'") {
            quote = ch;
          } else if (ch === ']') { end = k; break; }
        }
      }
      if (end !== -1) {
        return head + rest.slice(0, end + 1) + stripTrailingComment(rest.slice(end + 1));
      }
    }
    return stripTrailingComment(raw);
  }

  function parseFrontmatter(lines, startLine) {
    const data = {};
    for (let i = startLine; i < lines.length; i++) {
      const raw = lines[i];
      if (raw.trim() === '---') return { data, endLine: i };
      const line = stripFrontmatterComment(raw).trim();
      if (!line) continue;
      const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
      if (!m) coreError(`frontmatter parse error at line ${i + 1}: ${raw}`);
      const key = m[1];
      let val = m[2];
      if (val === '') { data[key] = ''; continue; }
      const arr = val.match(/^\[(.*)\]$/);
      if (arr) {
        const inner = arr[1].trim();
        if (inner === '') { data[key] = []; continue; }
        const parts = [];
        let buf = '';
        let quote = null;
        for (let k = 0; k < inner.length; k++) {
          const ch = inner[k];
          if (quote) {
            if (ch === '\\' && k + 1 < inner.length) { buf += inner[++k]; continue; }
            if (ch === quote) { quote = null; continue; }
            buf += ch; continue;
          }
          if (ch === '"' || ch === "'") { quote = ch; continue; }
          if (ch === ',') { parts.push(buf.trim()); buf = ''; continue; }
          buf += ch;
        }
        if (buf.trim() !== '' || parts.length > 0) parts.push(buf.trim());
        data[key] = parts.filter(p => p !== '');
        continue;
      }
      // A double-quoted value is decoded as a JSON string, so \n, \t and
      // \uXXXX escapes written by JSON.stringify come back as the characters
      // they stand for (a multi-line abstract keeps its paragraph breaks). If
      // the text is not valid JSON, fall back to the plain backslash rule.
      // Single-quoted values use the plain rule only.
      const dq = val.match(/^"((?:[^"\\]|\\.)*)"$/);
      if (dq) {
        try { data[key] = JSON.parse(val); }
        catch (e) { data[key] = dq[1].replace(/\\(.)/g, '$1'); }
        continue;
      }
      const qm = val.match(/^'((?:[^'\\]|\\.)*)'$/);
      if (qm) { data[key] = qm[1].replace(/\\(.)/g, '$1'); continue; }
      if (val === 'true' || val === 'false') { data[key] = (val === 'true'); continue; }
      if (val === 'null' || val === '~') { data[key] = null; continue; }
      if (/^-?\d+$/.test(val)) { data[key] = parseInt(val, 10); continue; }
      if (/^-?\d+\.\d+$/.test(val)) { data[key] = parseFloat(val); continue; }
      data[key] = val;
    }
    coreError('frontmatter is not closed with ---');
  }

  function splitByH1(bodyLines) {
    const sections = {};
    let current = null, buf = [], fence = null;
    const flush = () => { if (current != null) sections[current] = buf.join('\n'); buf = []; };
    for (const line of bodyLines) {
      const f = line.match(/^\s*(`{3,}|~{3,})/);
      if (f && (!fence || f[1][0] === fence)) fence = fence ? null : f[1][0];
      if (!fence) {
        const m = line.match(/^#\s+(.*)$/);
        if (m) {
          const name = m[1].trim();
          if (name) { flush(); current = name; continue; }
        }
      }
      if (current != null) buf.push(line);
    }
    flush();
    return sections;
  }

  function parseImagesLine(spec) {
    const items = [];
    const parts = spec.split('|').map(p => p.trim()).filter(Boolean);
    for (const p of parts) {
      const ang = p.match(/^<([^>]+)>\s*(?:"([^"]*)"|'([^']*)')?\s*$/);
      if (ang) {
        items.push({ src: ang[1].trim(), alt: ang[2] != null ? ang[2] : (ang[3] != null ? ang[3] : '') });
        continue;
      }
      const m = p.match(/^(.+?)\s+"([^"]*)"\s*$/) || p.match(/^(.+?)\s+'([^']*)'\s*$/);
      if (m) items.push({ src: m[1].trim(), alt: m[2] });
      else items.push({ src: p, alt: '' });
    }
    return { type: 'images', items };
  }

  // A structural heading in the Content section is ## or ### followed by a
  // title. Hashes with nothing after them ("## ", "### ") are a heading the
  // writer has not finished typing: that line is ordinary text. Every loop in
  // parseContentSection asks this one question through these two patterns, so
  // they cannot disagree about whether a line is a heading.
  // The title group runs to the end of the line and is trimmed by the caller.
  // (A lazy group followed by \s*$ re-scans every run of spaces and takes
  // seconds on a line with thousands of them.)
  const H2_RE = /^##\s+(\S[\s\S]*)$/;
  const H3_RE = /^###\s+(\S[\s\S]*)$/;
  function isStructuralHeading(line) { return H2_RE.test(line) || H3_RE.test(line); }

  function parseContentSection(body) {
    const out = [];
    const lines = String(body || '').replace(/\r\n?/g, '\n').split('\n');
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      let m = line.match(H2_RE);
      if (m) {
        out.push({ type: 'heading', title: m[1].trim() });
        i++;
        continue;
      }

      m = line.match(H3_RE);
      if (m) {
        const h3 = m[1].trim();

        const imgM = h3.match(/^Images:\s*(.+)$/i);
        if (imgM) {
          out.push(parseImagesLine(imgM[1].trim()));
          i++;
          continue;
        }

        const tierM = h3.match(/^Tier:\s*(.+)$/i);
        if (tierM) {
          const tierName = tierM[1].trim();
          i++;
          while (i < lines.length && lines[i].trim() === '') i++;
          const pStart = i;
          while (
            i < lines.length &&
            lines[i].trim() !== '' &&
            !/^#{1,3}\s+/.test(lines[i]) &&
            !/^>\s?/.test(lines[i])
          ) i++;
          const paraText = lines.slice(pStart, i).join('\n').trim();
          if (paraText) {
            const inner = renderInline(paraText);
            out.push({
              type: 'text',
              content: `<p><span class="tier">${escHtml(tierName)}</span> ${inner}</p>`,
            });
          } else {
            out.push({
              type: 'text',
              content: `<p><span class="tier">${escHtml(tierName)}</span></p>`,
            });
          }
          continue;
        }

        i++;
        const subStart = i;
        let subFence = null;
        while (i < lines.length && (subFence || !isStructuralHeading(lines[i]))) {
          const f = lines[i].match(/^\s*(`{3,}|~{3,})/);
          if (f && (!subFence || f[1][0] === subFence)) subFence = subFence ? null : f[1][0];
          i++;
        }
        const subBody = lines.slice(subStart, i).join('\n');

        // Files, Bug, Table and Metrics blocks are made of one kind of line
        // (bullets, field bullets, or table rows). The block takes those
        // lines; whatever follows them before the next heading (a quote, a
        // paragraph, another list) is ordinary Markdown and is rendered
        // after the block, so nothing the writer typed is left out.
        const filesM = h3.match(/^Files:\s*(.+)$/i);
        if (filesM) {
          const title = filesM[1].trim();
          const part = splitTypedBlock(subBody, BULLET_LINE);
          const items = parseBulletList(part.block).map(renderInline);
          out.push({ type: 'filelist', title, items });
          out.push(...parseSimpleBody(part.rest));
          continue;
        }

        const kindMatch = h3.match(/^(Bug|Phase|Slide|Table):\s*(.+)$/);
        if (kindMatch) {
          const kind = kindMatch[1].toLowerCase();
          const title = kindMatch[2].trim();
          if (kind === 'bug') {
            const part = splitTypedBlock(subBody, BUG_FIELD_LINE);
            out.push(parseBugBlock(title, part.block));
            out.push(...parseSimpleBody(part.rest));
          }
          else if (kind === 'phase') out.push({ type: 'phase', title, content: renderParagraphs(subBody) });
          else if (kind === 'slide') out.push({ type: 'slide', title, content: renderParagraphs(subBody) });
          else if (kind === 'table') {
            const part = splitTypedBlock(subBody, TABLE_ROW_LINE);
            const tbl = parseMarkdownTable(part.block);
            out.push({ type: 'tableblock', title, table: tbl });
            out.push(...parseSimpleBody(tbl ? part.rest : subBody));
          }
        } else if (/^Metrics\b/i.test(h3)) {
          const part = splitTypedBlock(subBody, BULLET_LINE);
          out.push({ type: 'metrics', values: parseBulletList(part.block) });
          out.push(...parseSimpleBody(part.rest));
        } else {
          // A ### heading with no prefix: a subheading of the current section.
          out.push({ type: 'subheading', title: h3 });
          out.push(...parseSimpleBody(subBody));
        }
        continue;
      }

      if (line.trim() === '') { i++; continue; }

      // Anything else up to the next ## or ### is free Markdown: paragraphs,
      // lists, #### headings, tables, fenced code, quotes. Only ## and ### are
      // structural in this profile, so #### and deeper stay inside the run.
      // A heading-like line inside a fenced code block is code, not a heading.
      // The first line of the run is always taken, so this loop moves forward
      // whatever the line holds.
      const runStart = i;
      let fence = null;
      do {
        const f = lines[i].match(/^\s*(`{3,}|~{3,})/);
        if (f && (!fence || f[1][0] === fence)) fence = fence ? null : f[1][0];
        i++;
      } while (i < lines.length && (fence || !isStructuralHeading(lines[i])));
      out.push(...parseSimpleBody(lines.slice(runStart, i).join('\n')));
    }

    return out;
  }

  // Split the text under a typed heading into the block's own lines and the
  // rest. The block is the leading run of lines that match `lineRe`, with
  // blank lines allowed between them; the rest starts at the first other line.
  const BULLET_LINE = /^\s*-\s+\S/;
  const BUG_FIELD_LINE = /^\s*-\s+\*\*[a-z_]+\*\*\s*:\s*\S/;
  const TABLE_ROW_LINE = /^\s*\|/;
  function splitTypedBlock(body, lineRe) {
    const lines = body.split('\n');
    let end = 0;
    for (let k = 0; k < lines.length; k++) {
      if (lineRe.test(lines[k])) end = k + 1;
      else if (lines[k].trim() !== '') break;
    }
    return { block: lines.slice(0, end).join('\n'), rest: lines.slice(end).join('\n') };
  }

  function parseBugBlock(title, body) {
    const fields = {};
    const labelMap = {
      symptom: 'Symptom',
      root_cause: 'Root cause',
      fix: 'Fix',
      rationale: 'Rationale',
    };
    for (const raw of body.split('\n')) {
      const m = raw.match(/^\s*-\s+\*\*([a-z_]+)\*\*\s*:\s*(.+)$/);
      if (!m) continue;
      const key = m[1].toLowerCase();
      const label = labelMap[key] || (key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '));
      fields[label] = renderInline(m[2].trim());
    }
    return { type: 'bug', title, fields };
  }

  function parseMarkdownTable(body) {
    const rows = body.split('\n').map(l => l.trim()).filter(l => l.startsWith('|'));
    if (rows.length < 2) return null;
    const splitRow = (r) => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    const headers = splitRow(rows[0]);
    const dataRows = rows.slice(2).map(splitRow);
    return {
      type: 'table',
      headers,
      rows: dataRows.map(r => r.map(renderInline)),
    };
  }

  function parseBulletList(body) {
    const items = [];
    for (const raw of body.split('\n')) {
      const m = raw.match(/^\s*-\s+(.+)$/);
      if (m) items.push(m[1].trim());
    }
    return items;
  }

  // ---- General Markdown block parser (used only by the "simple" profile) ----
  // Understands ordinary Markdown a junior developer would write: headings,
  // paragraphs, fenced code, bullet and ordered lists, GFM pipe tables,
  // blockquotes, and horizontal rules. Inline formatting (bold, italic, code,
  // links, images) is handled by renderInline, shared with the agent profile.
  function splitPipeRow(row) {
    return row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
  }

  function isTableSeparator(line) {
    // A GFM alignment row, e.g. "| --- | :--: |" or "---|---".
    return line != null && /\|/.test(line) && /-/.test(line) && /^[\s|:-]+$/.test(line);
  }

  // Parse one list starting at lines[i]. A marker indented deeper than the
  // list's own markers starts a nested list inside the current item, so an
  // ordered list keeps its numbering across sub-bullets. Returns the section
  // and the index of the first line after the list.
  // LIST_LINE is the only test for "this line is a list item": the block
  // parser and parseListAt both use it, so a line one of them takes as a list
  // item is one the other can read. Indentation may be any whitespace (a
  // no-break or full-width space counts as one column, a tab as four).
  const LIST_LINE = /^(\s*)([-*+]|\d+[.)])\s+([\s\S]*)$/;
  function indentWidth(ws) { return ws.replace(/\t/g, '    ').length; }

  // A general heading: 1 to 6 hashes, whitespace, a title. Returns
  // { level, title } or null. Closing hashes preceded by whitespace and the
  // spaces around them are not part of the title ("## Title ##" is "Title",
  // while "# C#" keeps its "#"); a title made only of hashes keeps its first
  // one. Written as plain string steps so the time is proportional to the
  // line length whatever the line holds.
  const HEADING_RE = /^(#{1,6})\s+(\S[\s\S]*)$/;
  function parseHeadingLine(line) {
    const m = line.match(HEADING_RE);
    if (!m) return null;
    const rest = m[2];
    let end = rest.length;
    while (end > 0 && /\s/.test(rest[end - 1])) end--;
    const hashEnd = end;
    while (end > 0 && rest[end - 1] === '#') end--;
    if (end < hashEnd && (end === 0 || /\s/.test(rest[end - 1]))) {
      while (end > 0 && /\s/.test(rest[end - 1])) end--;
      return { level: m[1].length, title: end > 0 ? rest.slice(0, end) : rest[0] };
    }
    return { level: m[1].length, title: rest.slice(0, hashEnd) };
  }
  function parseListAt(lines, i, depth) {
    depth = depth || 0;
    const n = lines.length;
    const first = lines[i].match(LIST_LINE);
    if (!first) {
      return { section: { type: 'text', content: `<p>${renderInline(lines[i].trim())}</p>` }, next: i + 1 };
    }
    const base = indentWidth(first[1]);
    const ordered = /\d/.test(first[2]);
    const start = ordered ? parseInt(first[2], 10) : 1;
    const items = [];
    while (i < n) {
      const m = lines[i].match(LIST_LINE);
      if (!m) break;
      const ind = indentWidth(m[1]);
      if (ind < base) break;
      if (ind > base && items.length && depth < 32) {
        const sub = parseListAt(lines, i, depth + 1);
        items[items.length - 1] += '\n' + renderSection(sub.section);
        i = sub.next > i ? sub.next : i + 1;
        continue;
      }
      const sameKind = ordered ? /\d/.test(m[2]) : !/\d/.test(m[2]);
      if (!sameKind) break;
      let text = m[3];
      i++;
      // Fold plain continuation lines into the current item.
      while (i < n && lines[i].trim() !== '' &&
             !LIST_LINE.test(lines[i]) &&
             !/^#{1,6}\s+/.test(lines[i]) &&
             !/^\s*(`{3,}|~{3,})/.test(lines[i]) &&
             !/^>\s?/.test(lines[i])) {
        text += ' ' + lines[i].trim();
        i++;
      }
      items.push(renderInline(text.trim()));
    }
    const section = { type: ordered ? 'olist' : 'list', items };
    if (ordered && start !== 1) section.start = start;
    return { section, next: i };
  }

  function parseSimpleBody(body) {
    const out = [];
    const lines = String(body || '').replace(/\r\n?/g, '\n').split('\n');
    const n = lines.length;
    let i = 0;

    const isBlockStart = (ln, nextLn) =>
      ln == null ? false : (
        /^#{1,6}\s+/.test(ln) ||
        /^>\s?/.test(ln) ||
        /^\s*(`{3,}|~{3,})/.test(ln) ||
        LIST_LINE.test(ln) ||
        /^\s*([-*_])(\s*\1){2,}\s*$/.test(ln) ||
        (/\|/.test(ln) && isTableSeparator(nextLn))
      );

    while (i < n) {
      const line = lines[i];

      if (line.trim() === '') { i++; continue; }

      // Fenced code block: ``` or ~~~
      const fence = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
      if (fence) {
        const fenceChar = fence[1][0];
        const lang = fence[2].trim();
        const closeRe = new RegExp('^\\s*' + fenceChar + '{3,}\\s*$');
        i++;
        const buf = [];
        while (i < n && !closeRe.test(lines[i])) { buf.push(lines[i]); i++; }
        if (i < n) i++; // consume the closing fence
        out.push({ type: 'code', lang, code: buf.join('\n') });
        continue;
      }

      // Heading: # .. ###### followed by a title. Hashes with only spaces
      // after them fall through and become paragraph text.
      const h = parseHeadingLine(line);
      if (h) { out.push({ type: 'heading', level: h.level, title: h.title }); i++; continue; }

      // Horizontal rule: ---, ***, ___
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push({ type: 'hr' }); i++; continue; }

      // Blockquote
      if (/^>\s?/.test(line)) {
        const buf = [];
        while (i < n && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, '')); i++; }
        out.push({ type: 'quote', text: renderQuote(buf.join('\n').trim()) });
        continue;
      }

      // GFM pipe table: a row with pipes whose next line is a separator row.
      if (/\|/.test(line) && isTableSeparator(lines[i + 1])) {
        const headers = splitPipeRow(line);
        i += 2; // consume header + separator
        const rows = [];
        while (i < n && lines[i].trim() !== '' && /\|/.test(lines[i])) {
          rows.push(splitPipeRow(lines[i]).map(renderInline));
          i++;
        }
        out.push({ type: 'table', headers, rows });
        continue;
      }

      // Lists: unordered (-, *, +) or ordered (1. / 1))
      if (LIST_LINE.test(line)) {
        const res = parseListAt(lines, i, 0);
        i = res.next > i ? res.next : i + 1;
        out.push(res.section);
        continue;
      }

      // Paragraph: consume until a blank line or the start of another block.
      const pStart = i;
      i++;
      while (i < n && lines[i].trim() !== '' && !isBlockStart(lines[i], lines[i + 1])) i++;
      const para = lines.slice(pStart, i).join('\n').trim();
      if (para) out.push({ type: 'text', content: `<p>${renderInline(para)}</p>` });
    }

    return out;
  }

  function padReportNumber(n) {
    return String(n).padStart(3, '0');
  }

  // The fixed set of top-level (#) headings a design document may use.
  // Abstract comes from the frontmatter, never from a body heading.
  const TOP_LEVEL_SECTIONS = ['Content', 'Lesson'];

  function checkTopLevelHeadings(h1) {
    for (const name of Object.keys(h1)) {
      if (name === 'Abstract') {
        coreError('"# Abstract" is not a body section: put the abstract in the frontmatter as abstract: "..."');
      }
      if (!TOP_LEVEL_SECTIONS.includes(name)) {
        coreError(`unknown top-level heading "# ${name}": allowed top-level headings are # Content and # Lesson (the Abstract comes from the frontmatter)`);
      }
    }
  }

  // Join the parts of the byline (name, student number) that are present.
  function joinPresent(parts, sep) {
    return parts.map(p => (p == null ? '' : String(p).trim())).filter(Boolean).join(sep);
  }

  // Build the JSON brief from markdown. Pure: callers supply metadata that used
  // to come from the filesystem.
  //   opts.reportNumber: fallback report number when frontmatter omits it.
  //                        When neither is given the title has no number.
  //   opts.outputPath: the eventual HTML path, used only to derive the
  //                        footer line (e.g. "reports/report-008.html").
  // Frontmatter keys read: title, subtitle, name, student_number, date,
  // time, generated_at, abstract, report_number. Any other key is ignored.
  function buildBrief(md, opts) {
    opts = opts || {};
    const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    if (lines[0].trim() !== '---') coreError('expected YAML frontmatter opening "---" on line 1');
    const { data: fm, endLine } = parseFrontmatter(lines, 1);
    const body = lines.slice(endLine + 1);

    let dateStr = fm.date != null ? String(fm.date).trim() : '';
    if (dateStr && fm.time != null && !/\d{1,2}:\d{2}/.test(dateStr)) {
      dateStr = `${dateStr} ${String(fm.time).trim()}`;
    }
    const genTime = fm.generated_at != null
      ? String(fm.generated_at).trim()
      : (opts.generatedAt || (dateStr && /\d{1,2}:\d{2}/.test(dateStr) ? dateStr : (dateStr ? `${dateStr} ${formatTime()}` : formatDateTime())));

    const subtitle = fm.subtitle ? String(fm.subtitle) : '';
    const byline = joinPresent([fm.name, fm.student_number], ', ');

    // Simple / general-document profile: a relaxed schema for ordinary Markdown.
    // Only title, subtitle, name, student_number and date are read from the
    // frontmatter; the whole body is parsed as general Markdown. None of the
    // design-document scaffolding (abstract, lesson) applies.
    if (opts.simple) {
      return {
        title: fm.title ? String(fm.title) : '',
        date: dateStr,
        generatedAt: genTime,
        subtitle,
        byline,
        abstract: '',
        sections: parseSimpleBody(body.join('\n')),
        outputPath: opts.outputPath || '',
        simple: true,
      };
    }

    const h1 = splitByH1(body);
    checkTopLevelHeadings(h1);

    const contentBody = h1['Content'] || '';
    const sections = parseContentSection(contentBody);

    if (h1['Lesson'] != null) {
      const lessonText = h1['Lesson'].trim();
      if (lessonText) sections.push({ type: 'lesson', content: renderParagraphs(lessonText) });
    }

    // The report number is optional. Without one the title carries no
    // "Report NNN" prefix and the default file name is design-document.html.
    let reportNumber = fm.report_number;
    if (reportNumber == null || reportNumber === '') {
      reportNumber = (opts.reportNumber != null ? opts.reportNumber : null);
    }
    const paddedNum = reportNumber != null ? padReportNumber(reportNumber) : '';

    const fmTitle = fm.title != null ? String(fm.title).trim() : '';
    const fullTitle = paddedNum
      ? `Report ${paddedNum}` + (fmTitle ? `: ${fmTitle}` : '')
      : fmTitle;

    const outputPath = opts.outputPath || (paddedNum ? `report-${paddedNum}.html` : 'design-document.html');

    const brief = {
      reportNumber,
      reportNumberPadded: paddedNum,
      title: fullTitle,
      date: dateStr,
      generatedAt: genTime,
      subtitle,
      byline,
      abstract: fm.abstract != null ? renderInline(String(fm.abstract)) : '',
      sections,
      outputPath,
    };

    return brief;
  }

  function validateBrief(b) {
    const errs = [];
    if (!b.title) errs.push('missing title');
    // Simple / general documents need only a title.
    if (b.simple) return errs;
    if (!b.date) errs.push('missing date');
    if (!b.abstract) errs.push('missing abstract');
    if (!Array.isArray(b.sections) || b.sections.length === 0) errs.push('sections is empty');
    return errs;
  }

  // =========================================================================
  // Rendering: JSON brief -> HTML  (from render-report.js)
  // =========================================================================

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function wrapBlock(s) {
    return s && s.trimStart().startsWith('<') ? s : `<p>${s || ''}</p>`;
  }

  function slugify(s) {
    return String(s)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section';
  }

  // A typed block (Phase, Slide, Bug, Table, Files) shows what it is: a small
  // label above its title. When the document is being assembled (render
  // passes `block`), the block also gets an id and an indented entry in the
  // contents list. A plain ### subheading gets the id and the entry too.
  function blockOpen(cls, kind, title, block) {
    const id = block ? block(kind, title) : '';
    return `<div class="${cls}"${id ? ` id="${id}"` : ''}><div class="block-kind">${kind}</div><h3>${esc(title)}</h3>`;
  }
  function renderTable(s) {
    let th = (s.headers || []).map(h => `<th>${esc(h)}</th>`).join('');
    let rows = (s.rows || []).map(r =>
      '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('\n');
    return `<table><tr>${th}</tr>\n${rows}</table>`;
  }

  function renderSection(s, heading, block) {
    switch (s.type) {
      case 'heading':
        // Simple-profile headings carry a level. h3 and deeper render as plain
        // subheadings (no TOC entry); level 1 and 2 go through the TOC collector.
        if (s.level && s.level >= 3) {
          const lvl = Math.min(s.level, 4);
          return `<h${lvl}>${esc(s.title)}</h${lvl}>`;
        }
        return heading(s.title);
      case 'bug': {
        let dl = Object.entries(s.fields || {}).map(([k, v]) =>
          `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('\n');
        return `${blockOpen('bug', 'Bug', s.title, block)}<dl>${dl}</dl></div>`;
      }
      case 'quote':
        return `<div class="userquote">${s.text}</div>`;
      case 'table':
        return renderTable(s);
      case 'tableblock':
        return `${blockOpen('table-block', 'Table', s.title, block)}${s.table ? renderTable(s.table) : ''}</div>`;
      case 'subheading': {
        const id = block ? block('', s.title) : '';
        return `<h3${id ? ` id="${id}"` : ''}>${esc(s.title)}</h3>`;
      }
      case 'metrics': {
        let badges = (s.values || []).map(v =>
          `<span class="metric">${esc(v)}</span>`).join('\n');
        return `<div class="metrics"><div class="block-kind">Metrics</div>${badges}</div>`;
      }
      case 'text':
        return wrapBlock(s.content);
      case 'list': {
        let items = (s.items || []).map(i => `<li>${i}</li>`).join('\n');
        return `<ul>${items}</ul>`;
      }
      case 'olist': {
        let items = (s.items || []).map(i => `<li>${i}</li>`).join('\n');
        return s.start ? `<ol start="${s.start}">${items}</ol>` : `<ol>${items}</ol>`;
      }
      case 'code':
        return `<pre><code>${esc(s.code || '')}</code></pre>`;
      case 'hr':
        return `<hr>`;
      case 'lesson':
        return `<div class="lessons">${wrapBlock(s.content)}</div>`;
      case 'phase':
        return `${blockOpen('phase', 'Phase', s.title, block)}${wrapBlock(s.content)}</div>`;
      case 'slide':
        return `${blockOpen('slide', 'Slide', s.title, block)}${wrapBlock(s.content)}</div>`;
      case 'images': {
        const imgs = (s.items || []).map(it =>
          `<img src="${esc(safeUrl(it.src, true))}" alt="${esc(it.alt || '')}">`).join('\n');
        return `<div class="img-row">\n${imgs}\n</div>`;
      }
      case 'filelist': {
        const items = (s.items || []).map(i => `<li>${i}</li>`).join('\n');
        const open = s.title ? blockOpen('file-list', 'Files', s.title, block) : '<div class="file-list">';
        return `${open}<ul>\n${items}\n</ul></div>`;
      }
      default:
        return `<!-- unknown section type: ${esc(s.type)} -->`;
    }
  }

  function renderHeaderMeta(b, genTime) {
    const parts = [];
    const dateDisplay = (b.date && /\d{1,2}:\d{2}/.test(b.date)) ? b.date : (genTime || b.date);
    if (dateDisplay) parts.push(esc(dateDisplay));
    if (b.subtitle) parts.push(esc(b.subtitle));
    if (parts.length === 0) return '';
    return `<div class="meta">${parts.join(' | ')}</div>`;
  }

  // Word counts for the header. Words are runs of non-whitespace in the
  // rendered text, the same rule the editor's "Abstract word count" uses.
  // Tags are dropped (block-level ones become a space so adjacent blocks do
  // not merge into one word), script and style content is ignored, and the
  // common entities are decoded so "&amp;" counts as one word, not part of one.
  const BLOCK_TAG = /^(p|div|li|ol|ul|h[1-6]|tr|td|th|table|thead|tbody|pre|blockquote|br|hr|img|figure|figcaption|section|nav|dl|dt|dd)$/i;
  function countWords(html) {
    const text = String(html || '')
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
      // The Phase / Slide / Bug label is added by the tool, not written by the author.
      .replace(/<div class="block-kind">[^<]*<\/div>/g, ' ')
      .replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g, (m, tag) => (BLOCK_TAG.test(tag) ? ' ' : ''))
      .replace(/&(?:nbsp|#160);/g, ' ')
      .replace(/&(?:amp|lt|gt|quot|#39|#x27|#\d+|#x[0-9a-f]+);/gi, 'x');
    const m = text.match(/\S+/g);
    return m ? m.length : 0;
  }
  function wordsLabel(n) { return `${n.toLocaleString('en-US')} ${n === 1 ? 'word' : 'words'}`; }

  function renderTocMeta(b, genTime) {
    const parts = [];
    if (genTime) parts.push(`Generated: ${esc(genTime)}`);
    if (parts.length === 0) return '';
    return `\n    <hr class="toc-rule">\n    <div class="toc-meta">${parts.join('<br>')}</div>`;
  }

  // The runtime script that makes the sticky-header anchor offset exact.
  const HEADER_MEASURE_SCRIPT = `<script>
(function () {
  function setHeaderHeight() {
    var header = document.querySelector('.header');
    if (!header) return;
    document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setHeaderHeight);
  } else {
    setHeaderHeight();
  }
  window.addEventListener('resize', setHeaderHeight);
  window.addEventListener('load', setHeaderHeight);
})();
</script>`;

  // Render a brief to a full HTML document. `css` is the stylesheet text to
  // inline (the CLI reads report-template.css; the browser passes the CSS
  // panel's contents). `opts.fontCss` is the embedded @font-face block
  // (report-fonts.css, generated by build-assets.js). It gets its own <style>
  // before `css`, so a custom stylesheet can still override the font.
  // Text placed inside a <style> element ends at the first "</style" the HTML
  // parser sees, whatever the CSS grammar says. A stylesheet that contains
  // that sequence would close the element and the rest would be parsed as
  // HTML, including any <script>. Breaking the sequence with a CSS escape
  // ("<\/style") keeps the HTML parser inside the element; CSS reads "\/"
  // as a literal slash, so the text is at worst an invalid rule.
  function escStyle(css) {
    return String(css).replace(/<\/(style)/gi, '<\\/$1');
  }

  // MathJax is loaded from the CDN only when the document body contains TeX
  // math: $...$, $$...$$, \( ... \) or \[ ... \]. Reports without math make
  // no network request at all. The version is pinned and the script tag
  // carries an integrity hash, so a changed or substituted file is refused.
  const MATHJAX_PLACEHOLDER = '<!--mathjax-->';
  const MATHJAX_SRC = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-mml-chtml.js';
  const MATHJAX_SRI = 'sha384-Wuix6BuhrWbjDBs24bXrjf4ZQ5aFeFWBuKkFekO2t8xFU0iNaLQfp2K6/1Nxveei';
  const MATHJAX_TAG = `<script>
MathJax = {
  tex: {
    inlineMath: [['$', '$'], ['\\\\(', '\\\\)']],
    displayMath: [['$$', '$$'], ['\\\\[', '\\\\]']]
  }
};
</script>
<script id="MathJax-script" async src="${MATHJAX_SRC}" integrity="${MATHJAX_SRI}" crossorigin="anonymous"></script>`;
  const MATH_RE = /\$\$[\s\S]+?\$\$|\$[^$\n]+\$|\\\(|\\\[/;
  function needsMathJax(doc) {
    const i = doc.indexOf('<body');
    return MATH_RE.test(i < 0 ? doc : doc.slice(i));
  }

  function render(brief, css, opts) {
    const b = brief;
    css = escStyle(css == null ? '' : css);
    const fontCss = escStyle((opts && opts.fontCss) || '');

    const toc = [];
    const usedIds = new Set();
    function heading(title) {
      let id = slugify(title);
      if (usedIds.has(id)) {
        let n = 2;
        while (usedIds.has(`${id}-${n}`)) n++;
        id = `${id}-${n}`;
      }
      usedIds.add(id);
      toc.push({ id, title });
      return `<h2 id="${id}">${esc(title)}</h2>`;
    }
    // Contents entry for a typed block or a ### subheading, listed under its section.
    function block(kind, title) {
      let id = slugify(title);
      if (usedIds.has(id)) {
        let n = 2;
        while (usedIds.has(`${id}-${n}`)) n++;
        id = `${id}-${n}`;
      }
      usedIds.add(id);
      toc.push({ id, title: kind ? `${kind}: ${title}` : title, sub: true });
      return id;
    }

    const renderSections = () =>
      (b.sections || []).map(s => renderSection(s, heading, block)).join('\n\n');

    const genTime = b.generatedAt
      || (b.date && /\d{1,2}:\d{2}/.test(b.date) ? b.date : '')
      || (b.date ? `${b.date} ${formatTime()}` : formatDateTime());

    const headerMeta = renderHeaderMeta(b, genTime);
    const tocMeta = renderTocMeta(b, genTime);

    let inner;
    let wordCounts = '';
    if (b.simple) {
      // General-document profile: just the body sections and a light footer
      // (the title and the generation date/time). No design-document scaffolding.
      const footParts = [];
      if (b.title) footParts.push(esc(b.title));
      if (genTime) footParts.push(esc(genTime));
      const simpleFooter = footParts.length
        ? `<div class="meta footer">\n${footParts.join(' | ')}\n</div>`
        : '';
      const sectionsHtml = renderSections();
      wordCounts = `Body: ${wordsLabel(countWords(sectionsHtml))}`;
      inner = `${sectionsHtml}${simpleFooter ? `\n\n${simpleFooter}` : ''}`;
    } else {
    const padded = b.reportNumberPadded
      || (b.reportNumber != null && /^\d+$/.test(String(b.reportNumber))
        ? String(b.reportNumber).padStart(3, '0')
        : String(b.reportNumber == null ? '' : b.reportNumber));

    const outputBasename = b.outputPath
      ? baseName(b.outputPath)
      : (padded ? `report-${padded}.html` : 'design-document.html');
    const reportsDirName = b.outputPath ? baseName(dirName(b.outputPath)) : 'reports';
    const footerPath = reportsDirName === '.' ? outputBasename : `${reportsDirName}/${outputBasename}`;

    // Footer: the full document title (the same string as <title> and the
    // header h1), then the report number when there is one, the generation
    // time and the output path.
    const footParts = [];
    if (b.title) footParts.push(esc(b.title));
    if (padded) footParts.push(`Report ${esc(padded)}`);
    footParts.push(`Generated ${esc(genTime)}`);
    footParts.push(esc(footerPath));
    const metaFooter = `<div class="meta footer">
${footParts.join(' | ')}
</div>`;

    // Sections in output order: Abstract, Content, Lesson.
    // heading() records each one in the TOC as it runs, so the calls below
    // must happen in that order.
    const abstractBlock = `${heading('Abstract')}
<div class="abstract">
${wrapBlock(b.abstract || '')}
</div>`;

    const sectionsHtml = renderSections();
    // Body means everything after the Abstract: the Content sections and the
    // Lesson. The header, contents list, Abstract and footer are not counted.
    wordCounts = `Abstract: ${wordsLabel(countWords(b.abstract))} | Body: ${wordsLabel(countWords(sectionsHtml))}`;
    inner = `${abstractBlock}

${sectionsHtml}

${metaFooter}`;
    }

    const tocLinks = toc.map(e =>
      `    <a href="#${e.id}"${e.sub ? ' class="toc-sub"' : ''}>${esc(e.title)}</a>`).join('\n');
    const tocNav = toc.length
      ? `<nav class="toc">\n    <div class="toc-title">Contents</div>\n${tocLinks}${tocMeta}\n</nav>\n`
      : '';

    // Eyebrow line above the title: "name, student_number" (whichever exist).
    const bylineEyebrow = b.byline ? `<div class="header-byline">${esc(b.byline)}</div>\n` : '';

    const headerBar = `<div class="header">
${bylineEyebrow}<h1 class="header-title">${esc(b.title)}</h1>${headerMeta ? `\n${headerMeta}` : ''}
<div class="meta word-counts">${esc(wordCounts)}</div>
</div>`;

    const doc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(b.title)}</title>
${MATHJAX_PLACEHOLDER}
${fontCss ? `<style id="report-fonts">\n${fontCss}\n</style>\n` : ''}<style>
${css}
</style>
</head>
<body>
${headerBar}
${tocNav}<div class="container">

${inner}

</div>
${HEADER_MEASURE_SCRIPT}
</body>
</html>`;
    return doc.replace(MATHJAX_PLACEHOLDER, () => (needsMathJax(doc) ? MATHJAX_TAG : ''));
  }

  // Convenience: markdown + css -> HTML in one call (used by the browser).
  function mdToHtml(md, css, opts) {
    return render(buildBrief(md, opts), css, opts);
  }

  return {
    buildBrief,
    validateBrief,
    render,
    mdToHtml,
    // lower-level helpers, exposed for reuse/testing
    renderInline,
    parseFrontmatter,
    stripFrontmatterComment,
    safeUrl,
    escStyle,
    slugify,
    escHtml,
    esc,
    needsMathJax,
    formatTime,
    formatDateTime,
  };
});

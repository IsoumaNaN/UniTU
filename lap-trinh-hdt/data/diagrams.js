/* ==========================================================================
   UniTU — CT176 (Lập trình hướng đối tượng — Java) UML SVG Diagram Library
   Pure vanilla JS, zero external dependencies, offline & Light/Dark safe.
   ========================================================================== */
(function () {
  "use strict";

  const C = {
    surface: "var(--surface)",
    surfaceAlt: "var(--surface-alt)",
    border: "var(--border)",
    borderStrong: "var(--border-strong)",
    text: "var(--text)",
    textMuted: "var(--text-muted)",
    brand: "var(--brand)",
    brandSoft: "var(--brand-soft)",
    ok: "var(--ok)",
    okSoft: "var(--ok-soft)",
    err: "var(--err)",
    warn: "var(--warn)",
    fontSans: "var(--font-sans)",
    fontMono: "var(--font-mono)"
  };

  const BOX = {
    padX: 14,
    secPadY: 8,
    rowH: 18,
    monoSize: 12,
    charW: 8.2,
    titleSize: 14,
    stereoSize: 10.5,
    radius: 6
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function svgWrap(viewBox, title, defs, body) {
    const defsBlock = defs ? `<defs>${defs}</defs>` : "";
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="oop-svg" role="img">` +
      `<title>${escapeHtml(title)}</title>` +
      defsBlock +
      body +
      `</svg>`
    );
  }

  /* ------------------------------------------------------------------------
     UML Relationship Markers (globally unique IDs per diagram key)
     ------------------------------------------------------------------------ */
  function inhMarkerDef(key) {
    return (
      `<marker id="inh-${key}" viewBox="0 0 16 14" refX="14.5" refY="7" ` +
      `markerWidth="16" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto">` +
      `<polygon points="1,1.5 14.5,7 1,12.5" fill="${C.surface}" stroke="${C.brand}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `</marker>`
    );
  }

  function compMarkerDef(key) {
    return (
      `<marker id="comp-${key}" viewBox="0 0 20 12" refX="1.5" refY="6" ` +
      `markerWidth="20" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto">` +
      `<polygon points="1.5,6 10,1.5 18.5,6 10,10.5" fill="${C.ok}" stroke="${C.ok}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `</marker>`
    );
  }

  function aggMarkerDef(key) {
    return (
      `<marker id="agg-${key}" viewBox="0 0 20 12" refX="1.5" refY="6" ` +
      `markerWidth="20" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto">` +
      `<polygon points="1.5,6 10,1.5 18.5,6 10,10.5" fill="${C.surface}" stroke="${C.ok}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `</marker>`
    );
  }

  /* ------------------------------------------------------------------------
     UML Class Box Measurement & Rendering
     ------------------------------------------------------------------------ */
  function memberText(item) {
    return typeof item === "string" ? item : item.text;
  }

  function measureClassBox(spec) {
    const attrs = spec.attrs || [];
    const methods = spec.methods || [];
    const headerH = spec.stereotype ? 44 : 34;
    const attrH = attrs.length > 0 ? attrs.length * BOX.rowH + BOX.secPadY * 2 : 24;
    const methH = methods.length > 0 ? methods.length * BOX.rowH + BOX.secPadY * 2 : 24;

    let maxChars = 0;
    attrs.forEach(function (a) {
      const len = memberText(a).length;
      if (len > maxChars) maxChars = len;
    });
    methods.forEach(function (m) {
      const len = memberText(m).length;
      if (len > maxChars) maxChars = len;
    });

    const contentW = Math.ceil(maxChars * BOX.charW) + BOX.padX * 2 + 4;
    const titleW = Math.ceil(spec.name.length * 10.2) + 40;
    const stereoW = spec.stereotype ? Math.ceil(spec.stereotype.length * 7.2) + 32 : 0;
    const rawW = Math.max(spec.minWidth || 200, contentW, titleW, stereoW);
    const w = Math.ceil(rawW / 2) * 2;

    return {
      w: w,
      h: headerH + attrH + methH,
      headerH: headerH,
      attrH: attrH,
      methH: methH
    };
  }

  function visColor(ch) {
    if (ch === "-") return C.err;
    if (ch === "#") return C.warn;
    if (ch === "~") return C.brand;
    if (ch === "+") return C.ok;
    return C.textMuted;
  }

  function renderMemberLine(item, x, y) {
    const raw = memberText(item);
    const isStatic = typeof item === "object" && Boolean(item.isStatic);
    const isNote = typeof item === "object" && Boolean(item.note);

    if (isNote) {
      return (
        `<text x="${x}" y="${y}" text-anchor="start" dominant-baseline="central" ` +
        `font-family="${C.fontSans}" font-size="11.5" font-style="italic" fill="${C.textMuted}">` +
        `${escapeHtml(raw)}</text>`
      );
    }

    const deco = isStatic ? ` text-decoration="underline"` : "";
    const match = /^([-+#~])\s+(.*)$/.exec(raw);
    if (!match) {
      return (
        `<text x="${x}" y="${y}" text-anchor="start" dominant-baseline="central" ` +
        `font-family="${C.fontMono}" font-size="${BOX.monoSize}" fill="${C.text}"${deco}>` +
        `${escapeHtml(raw)}</text>`
      );
    }

    const vis = match[1];
    const rest = match[2];
    const colonIdx = rest.indexOf(": ");
    let inner =
      `<tspan fill="${visColor(vis)}" font-weight="700">${escapeHtml(vis)} </tspan>`;

    if (colonIdx !== -1) {
      const lhs = rest.slice(0, colonIdx);
      const rhs = rest.slice(colonIdx);
      inner +=
        `<tspan fill="${C.text}">${escapeHtml(lhs)}</tspan>` +
        `<tspan fill="${C.textMuted}">${escapeHtml(rhs)}</tspan>`;
    } else {
      inner += `<tspan fill="${C.text}">${escapeHtml(rest)}</tspan>`;
    }

    return (
      `<text x="${x}" y="${y}" text-anchor="start" dominant-baseline="central" ` +
      `font-family="${C.fontMono}" font-size="${BOX.monoSize}"${deco}>${inner}</text>`
    );
  }

  function drawClassBox(spec, x, y, forcedW) {
    const m = measureClassBox(spec);
    const w = forcedW ? Math.max(forcedW, m.w) : m.w;
    const h = m.h;
    const r = BOX.radius;

    let headerFill = C.surfaceAlt;
    let borderStroke = C.borderStrong;
    let titleColor = C.text;
    let strokeW = 1.5;

    if (spec.accent === "brand") {
      headerFill = C.brandSoft;
      borderStroke = C.brand;
      titleColor = C.brand;
      strokeW = 1.75;
    } else if (spec.accent === "ok") {
      headerFill = C.okSoft;
      borderStroke = C.ok;
      titleColor = C.ok;
      strokeW = 1.75;
    }

    const headerPath =
      `M ${x + r} ${y} H ${x + w - r} ` +
      `Q ${x + w} ${y} ${x + w} ${y + r} ` +
      `V ${y + m.headerH} H ${x} V ${y + r} ` +
      `Q ${x} ${y} ${x + r} ${y} Z`;

    const yDiv1 = y + m.headerH;
    const yDiv2 = y + m.headerH + m.attrH;
    const cx = x + w / 2;

    let out =
      `<g class="uml-class">` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${C.surface}"/>` +
      `<path d="${headerPath}" fill="${headerFill}"/>` +
      `<line x1="${x}" y1="${yDiv1}" x2="${x + w}" y2="${yDiv1}" stroke="${borderStroke}" stroke-width="1.2"/>` +
      `<line x1="${x}" y1="${yDiv2}" x2="${x + w}" y2="${yDiv2}" stroke="${C.border}" stroke-width="1.1"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${borderStroke}" stroke-width="${strokeW}"/>`;

    if (spec.stereotype) {
      out +=
        `<text x="${cx}" y="${y + 13}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.fontSans}" font-size="${BOX.stereoSize}" font-weight="500" fill="${C.textMuted}">` +
        `${escapeHtml(spec.stereotype)}</text>` +
        `<text x="${cx}" y="${y + 30}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.fontSans}" font-size="${BOX.titleSize}" font-weight="700" fill="${titleColor}">` +
        `${escapeHtml(spec.name)}</text>`;
    } else {
      out +=
        `<text x="${cx}" y="${y + m.headerH / 2}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.fontSans}" font-size="${BOX.titleSize}" font-weight="700" fill="${titleColor}">` +
        `${escapeHtml(spec.name)}</text>`;
    }

    const tx = x + BOX.padX;
    (spec.attrs || []).forEach(function (attr, idx) {
      const ty = yDiv1 + BOX.secPadY + BOX.rowH / 2 + idx * BOX.rowH;
      out += renderMemberLine(attr, tx, ty);
    });

    (spec.methods || []).forEach(function (meth, idx) {
      const ty = yDiv2 + BOX.secPadY + BOX.rowH / 2 + idx * BOX.rowH;
      out += renderMemberLine(meth, tx, ty);
    });

    out += `</g>`;
    return {
      svg: out,
      x: x,
      y: y,
      w: w,
      h: h,
      cx: cx,
      cy: y + h / 2,
      right: x + w,
      bottom: y + h
    };
  }

  /* ------------------------------------------------------------------------
     UML Package Frame & Visibility Legend Helpers
     ------------------------------------------------------------------------ */
  function drawPackageFrame(x, y, w, h, label) {
    const tabH = 22;
    const tabW = Math.max(118, Math.ceil(label.length * 7.6) + 26);
    const r = 5;
    return (
      `<g class="uml-package">` +
      `<path d="M ${x + r} ${y - tabH} H ${x + tabW - r} Q ${x + tabW} ${y - tabH} ${x + tabW} ${y - tabH + r} V ${y} H ${x} V ${y - tabH + r} Q ${x} ${y - tabH} ${x + r} ${y - tabH} Z" ` +
      `fill="${C.surfaceAlt}" stroke="${C.borderStrong}" stroke-width="1.3"/>` +
      `<text x="${x + 12}" y="${y - tabH / 2}" text-anchor="start" dominant-baseline="central" ` +
      `font-family="${C.fontMono}" font-size="11.5" font-weight="600" fill="${C.textMuted}">${escapeHtml(label)}</text>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="${C.borderStrong}" stroke-width="1.3" stroke-dasharray="6 4"/>` +
      `</g>`
    );
  }

  function drawLegend(cx, y, items) {
    const tspans = items.map(function (it, idx) {
      const sep = idx > 0 ? `<tspan fill="${C.borderStrong}">   ·   </tspan>` : "";
      const deco = it.underline ? ` text-decoration="underline"` : "";
      const labelPart = it.label
        ? `<tspan font-family="${C.fontSans}" font-weight="500" fill="${C.textMuted}"> ${escapeHtml(it.label)}</tspan>`
        : "";
      return (
        sep +
        `<tspan font-family="${C.fontMono}" font-weight="700" fill="${it.color}"${deco}>${escapeHtml(it.sym)}</tspan>` +
        labelPart
      );
    }).join("");

    return (
      `<text x="${cx}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="11.5">` +
      tspans +
      `</text>`
    );
  }

  function drawConnectorLabel(x, y, text, opts) {
    const o = opts || {};
    const anchor = o.anchor || "middle";
    const font = o.mono ? C.fontMono : C.fontSans;
    const size = o.size || 11.5;
    const weight = o.weight || 600;
    const fill = o.fill || C.textMuted;
    const style = o.italic ? ` font-style="italic"` : "";
    return (
      `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central" ` +
      `font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}"${style}>` +
      `${escapeHtml(text)}</text>`
    );
  }

  /* ------------------------------------------------------------------------
     1. uml-cbcc (CBCC -> CBGD -> GiangVienHD + GiangDay ◆── CBGD)
     Verified against CT176 Bài tập lý thuyết (PDF1): same default package.
     ------------------------------------------------------------------------ */
  function buildUmlCbcc() {
    const key = "uml-cbcc";
    const cbccSpec = {
      name: "CBCC",
      stereotype: "«base»",
      accent: "brand",
      minWidth: 236,
      attrs: [
        "- masocb: String",
        "- hoten: String",
        "# hesoluong: float",
        "~ namsinh: int"
      ],
      methods: [
        "~ CBCC()",
        "~ CBCC(CBCC)",
        "+ nhap(): void",
        "+ in(): void",
        "+ tienLuong(): float"
      ]
    };

    const cbgdSpec = {
      name: "CBGD",
      stereotype: "«sub-class»",
      accent: "default",
      minWidth: 236,
      attrs: [
        "- nambdgd: int",
        "- hocvi: String"
      ],
      methods: [
        "~ CBGD()",
        "~ CBGD(CBGD)",
        "+ nhap(): void",
        "+ in(): void",
        "+ ganThongTin(): void"
      ]
    };

    const gvhdSpec = {
      name: "GiangVienHD",
      stereotype: "«sub-class · Câu 28»",
      accent: "default",
      minWidth: 208,
      attrs: [
        "- detai: String"
      ],
      methods: [
        { text: "(kế thừa từ CBGD)", note: true }
      ]
    };

    const gdSpec = {
      name: "GiangDay",
      stereotype: "«composition»",
      accent: "ok",
      minWidth: 244,
      attrs: [
        "- mon: String",
        "- lop: String",
        "- hocky: int",
        "- giaovien: CBGD"
      ],
      methods: [
        "~ GiangDay()",
        "~ GiangDay(GiangDay)",
        "+ nhap(): void",
        "+ in(): void",
        "+ in(String): void",
        "+ layGiaoVien(): CBGD"
      ]
    };

    const mCbcc = measureClassBox(cbccSpec);
    const mCbgd = measureClassBox(cbgdSpec);
    const mGvhd = measureClassBox(gvhdSpec);
    const mGd = measureClassBox(gdSpec);
    const colMidW = Math.max(mCbcc.w, mCbgd.w);

    const pkgX = 16;
    const pkgY = 30;
    const padInner = 20;
    const gapComp = 122;
    const gapInhH = 98;
    const gapInhV = 56;

    const gdX = pkgX + padInner;
    const midX = gdX + mGd.w + gapComp;
    const rightX = midX + colMidW + gapInhH;

    const cbccY = pkgY + 18;
    const cbgdY = cbccY + mCbcc.h + gapInhV;
    const row2MidY = cbgdY + mCbgd.h / 2;
    const gdY = Math.round(row2MidY - mGd.h / 2);
    const gvhdY = Math.round(row2MidY - mGvhd.h / 2);

    const bCbcc = drawClassBox(cbccSpec, midX, cbccY, colMidW);
    const bCbgd = drawClassBox(cbgdSpec, midX, cbgdY, colMidW);
    const bGd = drawClassBox(gdSpec, gdX, gdY, mGd.w);
    const bGvhd = drawClassBox(gvhdSpec, rightX, gvhdY, mGvhd.w);

    const pkgW = bGvhd.right + padInner - pkgX;
    const contentBottom = Math.max(bCbgd.bottom, bGd.bottom, bGvhd.bottom);
    const pkgH = contentBottom + 18 - pkgY;
    const totalW = pkgX * 2 + pkgW;
    const legendY = pkgY + pkgH + 22;
    const totalH = legendY + 18;

    const defs = inhMarkerDef(key) + compMarkerDef(key);
    let body = drawPackageFrame(pkgX, pkgY, pkgW, pkgH, "default package (cùng gói)");

    // Inheritance: CBGD -> CBCC (vertical up)
    body +=
      `<path d="M ${bCbgd.cx} ${bCbgd.y} V ${bCbcc.bottom + 1}" ` +
      `fill="none" stroke="${C.brand}" stroke-width="1.8" stroke-linecap="butt" marker-end="url(#inh-${key})"/>` +
      drawConnectorLabel(bCbgd.cx + 10, (bCbgd.y + bCbcc.bottom) / 2 + 4, "extends", {
        anchor: "start",
        mono: true,
        fill: C.brand
      });

    // Inheritance: GiangVienHD -> CBGD (horizontal left)
    body +=
      `<path d="M ${bGvhd.x} ${row2MidY} H ${bCbgd.right + 1}" ` +
      `fill="none" stroke="${C.brand}" stroke-width="1.8" stroke-linecap="butt" marker-end="url(#inh-${key})"/>` +
      drawConnectorLabel((bCbgd.right + bGvhd.x) / 2 + 4, row2MidY - 12, "extends", {
        mono: true,
        fill: C.brand
      });

    // Composition: GiangDay ◆── 1 CBGD (horizontal right)
    const compMidX = (bGd.right + 18 + bCbgd.x) / 2;
    body +=
      `<path d="M ${bGd.right + 1} ${row2MidY} H ${bCbgd.x}" ` +
      `fill="none" stroke="${C.ok}" stroke-width="1.8" stroke-linecap="butt" marker-start="url(#comp-${key})"/>` +
      drawConnectorLabel(compMidX - 6, row2MidY - 13, "has-a", {
        fill: C.ok,
        italic: true
      }) +
      drawConnectorLabel(bCbgd.x - 10, row2MidY - 13, "1", {
        anchor: "end",
        mono: true,
        fill: C.text
      }) +
      drawConnectorLabel(compMidX, row2MidY + 15, "-giaovien", {
        mono: true,
        fill: C.textMuted
      });

    body += bCbcc.svg + bCbgd.svg + bGd.svg + bGvhd.svg;
    body += drawLegend(totalW / 2, legendY, [
      { sym: "-", label: "private", color: C.err },
      { sym: "#", label: "protected", color: C.warn },
      { sym: "~", label: "default (package)", color: C.brand },
      { sym: "+", label: "public", color: C.ok }
    ]);

    return svgWrap(
      `0 0 ${totalW} ${totalH}`,
      "Sơ đồ lớp UML hệ thống CBCC, CBGD, GiangVienHD và GiangDay",
      defs,
      body
    );
  }

  /* ------------------------------------------------------------------------
     2. uml-ltv (package goi1: LapTrinhVien, LTVJava, LTVPython, CongTyWeb)
     Verified against CT176 Đề cương ôn tập OOP (PDF2): package goi1.
     ------------------------------------------------------------------------ */
  function buildUmlLtv() {
    const key = "uml-ltv";
    const ltvSpec = {
      name: "LapTrinhVien",
      stereotype: "«base»",
      accent: "brand",
      minWidth: 276,
      attrs: [
        "- cccd: String",
        "~ hoTen: String",
        "# heSoLuong: double",
        "+ ngonNgu: String"
      ],
      methods: [
        "+ LapTrinhVien()",
        "+ LapTrinhVien(LapTrinhVien)",
        "+ layHeSoLuong(): double",
        "+ layCCCD(): String",
        "+ nhap(): void",
        "+ in(): void"
      ]
    };

    const javaSpec = {
      name: "LTVJava",
      stereotype: "«sub-class»",
      accent: "default",
      minWidth: 272,
      attrs: [
        "- chuyenNganh: String",
        "# soNamKN: byte"
      ],
      methods: [
        "+ LTVJava()",
        "+ laySoNamKinhNghiem(): byte",
        "+ nhap(): void",
        "+ in(): void"
      ]
    };

    const pySpec = {
      name: "LTVPython",
      stereotype: "«sub-class»",
      accent: "default",
      minWidth: 380,
      attrs: [
        { text: "+ static final chuyenNganh: String = \"Back-end\"", isStatic: true },
        "# soNamKN: byte",
        { text: "+ static soLuong: int", isStatic: true }
      ],
      methods: [
        "+ LTVPython()",
        "+ LTVPython(LTVPython)",
        "+ laySoNamKinhNghiem(): byte",
        "+ nhap(): void",
        "+ in(): void"
      ]
    };

    const ctwSpec = {
      name: "CongTyWeb",
      stereotype: "«aggregation»",
      accent: "ok",
      minWidth: 244,
      attrs: [
        "- ltv: LapTrinhVien[]",
        "- soLuong: int"
      ],
      methods: [
        "+ CongTyWeb()",
        "+ nhap(): void",
        "+ in(): void",
        "+ themLTV(String): void"
      ]
    };

    const mLtv = measureClassBox(ltvSpec);
    const mJava = measureClassBox(javaSpec);
    const mPy = measureClassBox(pySpec);
    const mCtw = measureClassBox(ctwSpec);

    const pkgX = 16;
    const pkgY = 30;
    const padInner = 20;
    const gapAgg = 128;
    const gapSub = 40;
    const gapRow = 66;

    const ctwX = pkgX + padInner;
    const ltvX = ctwX + mCtw.w + gapAgg;
    const ltvY = pkgY + 18;
    const ctwY = Math.round(ltvY + (mLtv.h - mCtw.h) / 2);

    const subY = ltvY + mLtv.h + gapRow;
    const javaX = 176;
    const pyX = javaX + mJava.w + gapSub;

    const bCtw = drawClassBox(ctwSpec, ctwX, ctwY, mCtw.w);
    const bLtv = drawClassBox(ltvSpec, ltvX, ltvY, mLtv.w);
    const bJava = drawClassBox(javaSpec, javaX, subY, mJava.w);
    const bPy = drawClassBox(pySpec, pyX, subY, mPy.w);

    const pkgW = Math.max(bLtv.right, bPy.right) + padInner - pkgX;
    const pkgH = Math.max(bJava.bottom, bPy.bottom) + 18 - pkgY;
    const totalW = pkgX * 2 + pkgW;
    const legendY = pkgY + pkgH + 22;
    const totalH = legendY + 18;

    const defs = inhMarkerDef(key) + aggMarkerDef(key);
    let body = drawPackageFrame(pkgX, pkgY, pkgW, pkgH, "package goi1");

    // Aggregation: CongTyWeb ◇── 0..20 LapTrinhVien
    const aggY = bCtw.cy;
    body +=
      `<path d="M ${bCtw.right + 1} ${aggY} H ${bLtv.x}" ` +
      `fill="none" stroke="${C.ok}" stroke-width="1.8" stroke-linecap="butt" marker-start="url(#agg-${key})"/>` +
      drawConnectorLabel(bCtw.right + 52, aggY - 13, "has-a", {
        fill: C.ok,
        italic: true
      }) +
      drawConnectorLabel(bLtv.x - 8, aggY - 13, "0..20", {
        anchor: "end",
        mono: true,
        fill: C.text
      }) +
      drawConnectorLabel((bCtw.right + 18 + bLtv.x) / 2, aggY + 15, "-ltv", {
        mono: true,
        fill: C.textMuted
      });

    // Forked Inheritance: LTVJava & LTVPython -> LapTrinhVien
    const busY = bLtv.bottom + 40;
    body +=
      `<path d="M ${bJava.cx} ${bJava.y} V ${busY} H ${bPy.cx} V ${bPy.y}" ` +
      `fill="none" stroke="${C.brand}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M ${bLtv.cx} ${busY} V ${bLtv.bottom + 1}" ` +
      `fill="none" stroke="${C.brand}" stroke-width="1.8" stroke-linecap="butt" marker-end="url(#inh-${key})"/>` +
      drawConnectorLabel(bLtv.cx + 14, bLtv.bottom + 24, "extends", {
        anchor: "start",
        mono: true,
        fill: C.brand
      });

    body += bCtw.svg + bLtv.svg + bJava.svg + bPy.svg;
    body += drawLegend(totalW / 2, legendY, [
      { sym: "-", label: "private", color: C.err },
      { sym: "#", label: "protected", color: C.warn },
      { sym: "~", label: "default (goi1)", color: C.brand },
      { sym: "+", label: "public", color: C.ok },
      { sym: "static", label: "(gạch chân)", color: C.text, underline: true }
    ]);

    return svgWrap(
      `0 0 ${totalW} ${totalH}`,
      "Sơ đồ lớp UML trong package goi1: LapTrinhVien, LTVJava, LTVPython và CongTyWeb",
      defs,
      body
    );
  }

  /* ------------------------------------------------------------------------
     Helper for 2-Class Inheritance Diagrams (Đề 01, Đề 02, Đề 04)
     ------------------------------------------------------------------------ */
  function buildTwoClassInheritance(key, title, baseSpec, subSpec) {
    const mBase = measureClassBox(baseSpec);
    const mSub = measureClassBox(subSpec);
    const padX = 24;
    const padTop = 20;
    const gap = 116;

    const maxH = Math.max(mBase.h, mSub.h);
    const baseY = padTop + Math.round((maxH - mBase.h) / 2);
    const subY = padTop + Math.round((maxH - mSub.h) / 2);
    const baseX = padX;
    const subX = baseX + mBase.w + gap;

    const bBase = drawClassBox(baseSpec, baseX, baseY, mBase.w);
    const bSub = drawClassBox(subSpec, subX, subY, mSub.w);

    const midY = padTop + Math.round(maxH / 2);
    const totalW = bSub.right + padX;
    const legendY = padTop + maxH + 24;
    const totalH = legendY + 18;

    const defs = inhMarkerDef(key);
    let body =
      `<path d="M ${bSub.x} ${midY} H ${bBase.right + 1}" ` +
      `fill="none" stroke="${C.brand}" stroke-width="1.8" stroke-linecap="butt" marker-end="url(#inh-${key})"/>` +
      drawConnectorLabel((bBase.right + 14 + bSub.x) / 2, midY - 13, "extends", {
        mono: true,
        fill: C.brand
      }) +
      drawConnectorLabel((bBase.right + 14 + bSub.x) / 2, midY + 14, "(is-a)", {
        italic: true,
        fill: C.textMuted
      }) +
      bBase.svg +
      bSub.svg +
      drawLegend(totalW / 2, legendY, [
        { sym: "-", label: "private", color: C.err },
        { sym: "+", label: "public", color: C.ok },
        { sym: "◁──", label: "kế thừa (extends)", color: C.brand }
      ]);

    return svgWrap(`0 0 ${totalW} ${totalH}`, title, defs, body);
  }

  /* ------------------------------------------------------------------------
     3. uml-de1 (Đề 01 — HK2 2021–2022: BNhan <- BNCovid)
     ------------------------------------------------------------------------ */
  function buildUmlDe1() {
    return buildTwoClassInheritance(
      "uml-de1",
      "Sơ đồ lớp UML Đề 01: BNhan và BNCovid kế thừa BNhan",
      {
        name: "BNhan",
        stereotype: "«lớp cha»",
        accent: "brand",
        minWidth: 240,
        attrs: [
          "- hten: String",
          "- gtinh: boolean",
          "- nsinh: int",
          "- cnang: float"
        ],
        methods: [
          "+ BNhan()",
          "+ BNhan(BNhan)",
          "+ nhap(): void",
          "+ in(): void"
        ]
      },
      {
        name: "BNCovid",
        stereotype: "«lớp con»",
        accent: "default",
        minWidth: 240,
        attrs: [
          "- ngay: String",
          "- loai: char",
          "- odich: String",
          "- noi: String"
        ],
        methods: [
          "+ BNCovid()",
          "+ BNCovid(BNCovid)",
          "+ nhap(): void",
          "+ in(): void"
        ]
      }
    );
  }

  /* ------------------------------------------------------------------------
     4. uml-de2 (Đề 02 — HK1 2021–2022: QuocGia <- QuocGiaPT)
     ------------------------------------------------------------------------ */
  function buildUmlDe2() {
    return buildTwoClassInheritance(
      "uml-de2",
      "Sơ đồ lớp UML Đề 02: QuocGia và QuocGiaPT kế thừa QuocGia",
      {
        name: "QuocGia",
        stereotype: "«lớp cha»",
        accent: "brand",
        minWidth: 248,
        attrs: [
          "- msqg: String",
          "- tenqg: String",
          "- tenthudo: String",
          "- GDP: float"
        ],
        methods: [
          "+ QuocGia()",
          "+ QuocGia(QuocGia)",
          "+ nhap(): void",
          "+ in(): void"
        ]
      },
      {
        name: "QuocGiaPT",
        stereotype: "«lớp con»",
        accent: "default",
        minWidth: 248,
        attrs: [
          "- ttho: float",
          "- chluc: char",
          "- dtich: float"
        ],
        methods: [
          "+ QuocGiaPT()",
          "+ QuocGiaPT(QuocGiaPT)",
          "+ nhap(): void",
          "+ in(): void"
        ]
      }
    );
  }

  /* ------------------------------------------------------------------------
     5. uml-de3 (Đề 03 — HK1 2021–2022: TheMuon ◆── 1 BDoc, Composition)
     ------------------------------------------------------------------------ */
  function buildUmlDe3() {
    const key = "uml-de3";
    const ownerSpec = {
      name: "TheMuon",
      stereotype: "«composition»",
      accent: "ok",
      minWidth: 244,
      attrs: [
        "- bdoc: BDoc",
        "- mst: int",
        "- nmuon: String",
        "- ntra: String"
      ],
      methods: [
        "+ TheMuon()",
        "+ TheMuon(TheMuon)",
        "+ nhap(): void",
        "+ xuat(): void"
      ]
    };

    const partSpec = {
      name: "BDoc",
      stereotype: "«thành phần»",
      accent: "brand",
      minWidth: 244,
      attrs: [
        "- msbd: int",
        "- tenbd: String",
        "- ngsinh: String",
        "- VIP: boolean"
      ],
      methods: [
        "+ BDoc()",
        "+ BDoc(BDoc)",
        "+ nhap(): void",
        "+ xuat(): void"
      ]
    };

    const mOwner = measureClassBox(ownerSpec);
    const mPart = measureClassBox(partSpec);
    const padX = 24;
    const padTop = 20;
    const gap = 148;

    const maxH = Math.max(mOwner.h, mPart.h);
    const ownerY = padTop + Math.round((maxH - mOwner.h) / 2);
    const partY = padTop + Math.round((maxH - mPart.h) / 2);
    const ownerX = padX;
    const partX = ownerX + mOwner.w + gap;

    const bOwner = drawClassBox(ownerSpec, ownerX, ownerY, mOwner.w);
    const bPart = drawClassBox(partSpec, partX, partY, mPart.w);

    const midY = padTop + Math.round(maxH / 2);
    const totalW = bPart.right + padX;
    const legendY = padTop + maxH + 24;
    const totalH = legendY + 18;

    const defs = compMarkerDef(key);
    const labelCx = (bOwner.right + 18 + bPart.x) / 2;
    const body =
      `<path d="M ${bOwner.right + 1} ${midY} H ${bPart.x}" ` +
      `fill="none" stroke="${C.ok}" stroke-width="1.8" stroke-linecap="butt" marker-start="url(#comp-${key})"/>` +
      drawConnectorLabel(labelCx - 6, midY - 13, "has-a", {
        fill: C.ok,
        italic: true
      }) +
      drawConnectorLabel(bPart.x - 10, midY - 13, "1", {
        anchor: "end",
        mono: true,
        fill: C.text
      }) +
      drawConnectorLabel(labelCx, midY + 15, "-bdoc", {
        mono: true,
        fill: C.textMuted
      }) +
      bOwner.svg +
      bPart.svg +
      drawLegend(totalW / 2, legendY, [
        { sym: "-", label: "private", color: C.err },
        { sym: "+", label: "public", color: C.ok },
        { sym: "◆──", label: "kết tập (Composition — không kế thừa)", color: C.ok }
      ]);

    return svgWrap(
      `0 0 ${totalW} ${totalH}`,
      "Sơ đồ lớp UML Đề 03: TheMuon chứa đối tượng BDoc theo quan hệ kết tập",
      defs,
      body
    );
  }

  /* ------------------------------------------------------------------------
     6. uml-de4 (Đề 04 — HK1 2021–2022: HHoa <- TPham)
     ------------------------------------------------------------------------ */
  function buildUmlDe4() {
    return buildTwoClassInheritance(
      "uml-de4",
      "Sơ đồ lớp UML Đề 04: HHoa và TPham kế thừa HHoa",
      {
        name: "HHoa",
        stereotype: "«lớp cha»",
        accent: "brand",
        minWidth: 280,
        attrs: [
          "- mhh: int",
          "- ten: String",
          "- dgia: float",
          "- slg: int"
        ],
        methods: [
          "+ HHoa()",
          "+ HHoa(int, String, float, int)",
          "+ nhap(): void",
          "+ in(): void"
        ]
      },
      {
        name: "TPham",
        stereotype: "«lớp con»",
        accent: "default",
        minWidth: 240,
        attrs: [
          "- ngaysx: String",
          "- hansd: String",
          "- dd: char"
        ],
        methods: [
          "+ TPham()",
          "+ TPham(...)",
          "+ nhap(): void",
          "+ in(): void"
        ]
      }
    );
  }

  /* ------------------------------------------------------------------------
     Public Registry & Renderer
     ------------------------------------------------------------------------ */
  const DIAGRAMS = {
    "uml-cbcc": {
      title: "Sơ đồ lớp UML: CBCC — CBGD — GiangVienHD & GiangDay",
      caption: "Quan hệ kế thừa 2 tầng (CBCC ← CBGD ← GiangVienHD) và kết tập Composition (GiangDay ◆── CBGD) trong cùng default package.",
      svg: buildUmlCbcc()
    },
    "uml-ltv": {
      title: "Sơ đồ lớp UML: Hệ thống LapTrinhVien & CongTyWeb (package goi1)",
      caption: "Quan hệ kế thừa (LTVJava, LTVPython ← LapTrinhVien) và tập hợp Aggregation (CongTyWeb ◇── LapTrinhVien[]) trong package goi1.",
      svg: buildUmlLtv()
    },
    "uml-de1": {
      title: "Sơ đồ lớp UML Đề 01: BNhan & BNCovid",
      caption: "Đề 01 (HK2 2021–2022): Lớp BNCovid kế thừa từ lớp BNhan (quan hệ is-a).",
      svg: buildUmlDe1()
    },
    "uml-de2": {
      title: "Sơ đồ lớp UML Đề 02: QuocGia & QuocGiaPT",
      caption: "Đề 02 (HK1 2021–2022): Lớp QuocGiaPT kế thừa từ lớp QuocGia (quan hệ is-a).",
      svg: buildUmlDe2()
    },
    "uml-de3": {
      title: "Sơ đồ lớp UML Đề 03: TheMuon & BDoc (Composition)",
      caption: "Đề 03 (HK1 2021–2022): Lớp TheMuon kết tập đối tượng bdoc kiểu BDoc (quan hệ has-a, KHÔNG kế thừa).",
      svg: buildUmlDe3()
    },
    "uml-de4": {
      title: "Sơ đồ lớp UML Đề 04: HHoa & TPham",
      caption: "Đề 04 (HK1 2021–2022): Lớp TPham kế thừa từ lớp HHoa, sử dụng hàm xây dựng có đối số.",
      svg: buildUmlDe4()
    }
  };

  window.OOP_DIAGRAMS = DIAGRAMS;

  window.renderOOPDiagram = function (id) {
    if (!id || !Object.prototype.hasOwnProperty.call(DIAGRAMS, id)) {
      return "";
    }
    const item = DIAGRAMS[id];
    return (
      `<figure class="diagram-figure">` +
      `<div class="diagram-stage">${item.svg}</div>` +
      `<figcaption>${escapeHtml(item.caption)}</figcaption>` +
      `</figure>`
    );
  };
})();

// ============================================================================
// Generador de la presentación de FinanceApp — Pruebas de Software (ESPE)
// ----------------------------------------------------------------------------
// Produce presentacion/FinanceApp_Pruebas_Software.pptx con 20 diapositivas
// principales + 3 de respaldo, formato 16:9, totalmente editable: los textos y
// las formas son objetos nativos de PowerPoint y las capturas se enlazan sin
// deformar (se ajustan por proporción dentro de su marco).
//
// Uso:   node presentacion/generar_presentacion.mjs
//
// No modifica el código de la aplicación ni sobrescribe las evidencias fuente.
// ============================================================================

import PptxGenJS from "pptxgenjs";
import JSZip from "jszip";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(__dirname, "FinanceApp_Pruebas_Software.pptx");

// --- Paleta aprobada (Estilo C) --------------------------------------------
const C = {
  navy: "0F172A", navy2: "1E293B", panel: "16213A",
  violet: "6C63FF", pink: "EC4899", lav: "A5B4FC", light: "F8FAFC",
  card: "FFFFFF", ink: "0F172A", slate: "475569", slate2: "64748B",
  line: "E2E8F0", green: "16A34A", greenBg: "DCFCE7", greenLine: "86EFAC",
  amber: "B45309", amberBg: "FEF3C7", amberLine: "FCD34D",
  darkText: "E2E8F0", darkSub: "94A3B8",
};
const FONT = "Calibri";

// --- Geometría (pulgadas; 16:9 = 13.333 x 7.5) -----------------------------
const W = 13.333, H = 7.5, MX = 0.62, CONTENT_W = W - MX * 2;

// --- Lectura de dimensiones PNG (sin dependencias) -------------------------
function pngSize(file) {
  const b = fs.readFileSync(file);
  // PNG: firma 8 bytes, IHDR: width en 16..20, height en 20..24 (big-endian)
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  throw new Error("No es un PNG válido: " + file);
}

function imgPath(rel) {
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) throw new Error("Falta la imagen requerida: " + rel);
  return p;
}

// Ajuste "contain": encaja la imagen en el marco conservando proporción.
function fit(rel, box) {
  const p = imgPath(rel);
  const d = pngSize(p);
  const ar = d.width / d.height, boxAr = box.w / box.h;
  let w, h;
  if (ar > boxAr) { w = box.w; h = box.w / ar; }
  else { h = box.h; w = box.h * ar; }
  return { path: p, x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

// ============================================================================
const pptx = new PptxGenJS();
pptx.defineLayout({ name: "FA", width: W, height: H });
pptx.layout = "FA";
pptx.author = "Equipo FinanceApp — Julio Blacio, Ricardo Lainez, Ariel Llumiquinga";
pptx.company = "Universidad de las Fuerzas Armadas ESPE";
pptx.subject = "Pruebas de Software — FinanceApp";
pptx.title = "FinanceApp — Sistema de Control de Gastos e Ingresos";

// --- Componentes reutilizables ---------------------------------------------
function accentBar(s, dark = false) {
  s.addShape("rect", { x: 0, y: 0, w: 0.16, h: H, fill: { color: C.violet } });
  s.addShape("rect", { x: 0.16, y: 0, w: 0.05, h: H, fill: { color: dark ? C.pink : C.lav } });
}

function titleBlock(s, { kicker, title, dark = false, titleSize = 29, y = 0.42 }) {
  s.addText(kicker.toUpperCase(), {
    x: MX, y, w: CONTENT_W, h: 0.32, fontFace: FONT, fontSize: 13.5, bold: true,
    color: dark ? C.lav : C.violet, charSpacing: 2,
  });
  s.addText(title, {
    x: MX, y: y + 0.34, w: CONTENT_W, h: 1.0, fontFace: FONT, fontSize: titleSize,
    bold: true, color: dark ? "FFFFFF" : C.ink, lineSpacingMultiple: 0.98, valign: "top",
  });
  s.addShape("rect", { x: MX, y: y + 1.42, w: 1.0, h: 0.055, fill: { color: C.pink } });
}

function footer(s, rightText, dark = false) {
  s.addText([
    { text: "FinanceApp", options: { bold: true, color: dark ? C.lav : C.violet } },
    { text: "  ·  Pruebas de Software · ESPE", options: { color: dark ? C.darkSub : C.slate2 } },
  ], { x: MX, y: H - 0.4, w: 8, h: 0.3, fontFace: FONT, fontSize: 9 });
  if (rightText) s.addText(rightText, {
    x: W - 5 - MX, y: H - 0.4, w: 5, h: 0.3, fontFace: FONT, fontSize: 9,
    color: dark ? C.darkSub : C.slate2, align: "right",
  });
}

function card(s, { x, y, w, h, fill = C.card, line = C.line, lw = 1, radius = 0.09, shadow = true }) {
  const opts = { x, y, w, h, rectRadius: radius, fill: { color: fill },
    line: { color: line, width: lw } };
  if (shadow) opts.shadow = { type: "outer", color: "94A3B8", opacity: 0.3, blur: 9, offset: 3, angle: 90 };
  s.addShape("roundRect", opts);
}

function chip(s, { x, y, w, h = 0.34, text, fill, color, fontSize = 11 }) {
  s.addShape("roundRect", { x, y, w, h, rectRadius: h / 2, fill: { color: fill }, line: { type: "none" } });
  s.addText(text, { x, y, w, h, fontFace: FONT, fontSize, bold: true, color, align: "center", valign: "middle" });
}

// Marco oscuro que enmarca una captura de evidencia (sin deformarla).
function evidenceFrame(s, rel, box, caption, calloutFn) {
  s.addShape("roundRect", { x: box.x, y: box.y, w: box.w, h: box.h, rectRadius: 0.09,
    fill: { color: C.navy2 }, line: { color: C.violet, width: 1.25 },
    shadow: { type: "outer", color: "0F172A", opacity: 0.45, blur: 10, offset: 4, angle: 90 } });
  const pad = 0.14;
  const inner = { x: box.x + pad, y: box.y + pad, w: box.w - pad * 2, h: box.h - pad * 2 - (caption ? 0.32 : 0) };
  const im = fit(rel, inner);
  s.addImage({ path: im.path, x: im.x, y: im.y, w: im.w, h: im.h });
  if (caption) s.addText(caption, { x: box.x + pad, y: box.y + box.h - 0.4, w: box.w - pad * 2, h: 0.3,
    fontFace: FONT, fontSize: 10, italic: true, color: C.darkSub, align: "center" });
  if (calloutFn) calloutFn(im);
  return im;
}

// Llamada visual: un recuadro SIN relleno que rodea el elemento (no cubre nada)
// y una etiqueta colocada en una zona vacía de la propia captura.
// im = imagen colocada {x,y,w,h}; c = { bx,by,bw,bh (fracciones del elemento),
//   lx,ly (fracción de la esquina de la etiqueta), label }.
function callout(s, im, c) {
  const rx = im.x + im.w * c.bx, ry = im.y + im.h * c.by;
  const rw = im.w * c.bw, rh = im.h * c.bh;
  s.addShape("roundRect", { x: rx, y: ry, w: rw, h: rh, rectRadius: 0.05,
    fill: { type: "none" }, line: { color: C.pink, width: 2.5 } });
  const lw = Math.max(1.7, Math.min(3.4, c.label.length * 0.088 + 0.42));
  let lx = im.x + im.w * c.lx;
  let ly = im.y + im.h * c.ly;
  lx = Math.max(im.x + 0.05, Math.min(lx, im.x + im.w - lw - 0.05));
  ly = Math.max(im.y + 0.05, Math.min(ly, im.y + im.h - 0.39));
  s.addShape("roundRect", { x: lx, y: ly, w: lw, h: 0.34, rectRadius: 0.17,
    fill: { color: C.pink }, line: { type: "none" },
    shadow: { type: "outer", color: "0F172A", opacity: 0.5, blur: 5, offset: 2, angle: 90 } });
  s.addText(c.label, { x: lx, y: ly, w: lw, h: 0.34, fontFace: FONT, fontSize: 10.5,
    bold: true, color: "FFFFFF", align: "center", valign: "middle" });
}

// ============================================================================
//  SLIDE 1 — PORTADA
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  // Acentos geométricos sutiles
  s.addShape("rect", { x: 0, y: 0, w: W, h: 0.22, fill: { color: C.violet } });
  s.addShape("rect", { x: 0, y: H - 0.22, w: W, h: 0.22, fill: { color: C.pink } });
  s.addShape("oval", { x: W - 3.1, y: -1.7, w: 4.2, h: 4.2, fill: { color: C.violet, transparency: 78 }, line: { type: "none" } });
  s.addShape("oval", { x: -1.5, y: H - 2.6, w: 3.6, h: 3.6, fill: { color: C.pink, transparency: 82 }, line: { type: "none" } });

  s.addText("UNIVERSIDAD DE LAS FUERZAS ARMADAS ESPE", {
    x: MX, y: 0.95, w: CONTENT_W, h: 0.4, fontFace: FONT, fontSize: 15, bold: true,
    color: C.lav, charSpacing: 2 });
  s.addText("Departamento de Ciencias de la Computación   ·   Pruebas de Software", {
    x: MX, y: 1.35, w: CONTENT_W, h: 0.35, fontFace: FONT, fontSize: 14, color: C.darkSub });

  s.addText("FinanceApp", {
    x: MX, y: 2.35, w: CONTENT_W, h: 1.0, fontFace: FONT, fontSize: 60, bold: true, color: "FFFFFF" });
  s.addText("Sistema de Control de Gastos e Ingresos", {
    x: MX, y: 3.42, w: CONTENT_W, h: 0.7, fontFace: FONT, fontSize: 26, color: C.lav });

  s.addShape("rect", { x: MX, y: 4.5, w: 2.2, h: 0.05, fill: { color: C.pink } });

  const names = ["Julio Blacio", "Ricardo Lainez", "Ariel Llumiquinga"];
  names.forEach((n, i) => {
    const cw = 3.5, gap = 0.28, x = MX + i * (cw + gap);
    s.addShape("roundRect", { x, y: 4.85, w: cw, h: 0.78, rectRadius: 0.1,
      fill: { color: C.navy2 }, line: { color: C.violet, width: 1 } });
    s.addText(n, { x, y: 4.85, w: cw, h: 0.78, fontFace: FONT, fontSize: 17, bold: true,
      color: "FFFFFF", align: "center", valign: "middle" });
  });
  s.addText("Demostración de pruebas de software · 30 minutos", {
    x: MX, y: 6.5, w: CONTENT_W, h: 0.35, fontFace: FONT, fontSize: 13, italic: true, color: C.darkSub });
}

// ============================================================================
//  SLIDE 2 — QUÉ DEMOSTRAREMOS
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Qué vamos a demostrar",
    title: "Demostraremos una sola fuente de datos en tres clientes" });

  const items = [
    { t: "Móvil funcional", d: "La app Android consulta y crea operaciones sin cierres inesperados.", col: C.violet },
    { t: "Integración bidireccional", d: "Web, Android y Electron leen y escriben sobre la misma cuenta y API.", col: C.pink },
    { t: "Correcciones verificadas", d: "Nueve de diez observaciones de la práctica, con evidencia repetible.", col: C.lav },
    { t: "Robustez honesta", d: "Validaciones, mensaje de error y recuperación sin bloquear la aplicación.", col: C.green },
  ];
  const y0 = 2.25, gap = 0.3, cw = (CONTENT_W - gap * 3) / 4, h = 3.6;
  items.forEach((it, i) => {
    const x = MX + i * (cw + gap);
    card(s, { x, y: y0, w: cw, h });
    s.addShape("rect", { x, y: y0, w: cw, h: 0.14, fill: { color: it.col } });
    s.addShape("roundRect", { x: x + 0.28, y: y0 + 0.42, w: 0.6, h: 0.6, rectRadius: 0.3, fill: { color: it.col }, line: { type: "none" } });
    s.addText(String(i + 1), { x: x + 0.28, y: y0 + 0.42, w: 0.6, h: 0.6, fontFace: FONT, fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
    s.addText(it.t, { x: x + 0.26, y: y0 + 1.25, w: cw - 0.5, h: 0.75, fontFace: FONT, fontSize: 18, bold: true, color: C.ink, valign: "top" });
    s.addText(it.d, { x: x + 0.26, y: y0 + 2.0, w: cw - 0.5, h: 1.4, fontFace: FONT, fontSize: 13.5, color: C.slate, valign: "top", lineSpacingMultiple: 1.02 });
  });
  s.addText("Una cuenta · una API REST · una base de datos compartida", {
    x: MX, y: 6.25, w: CONTENT_W, h: 0.4, fontFace: FONT, fontSize: 15, bold: true, color: C.violet, align: "center" });
  footer(s, "Diapositiva 2");
}

// ============================================================================
//  SLIDE 3 — PROBLEMA Y OBJETIVO
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Problema y objetivo",
    title: "El mismo control financiero debe mantenerse en cualquier dispositivo" });

  const colW = (CONTENT_W - 0.5) / 2;
  // Problema
  card(s, { x: MX, y: 2.3, w: colW, h: 3.7, fill: "FFFFFF", line: C.line });
  s.addShape("rect", { x: MX, y: 2.3, w: 0.12, h: 3.7, fill: { color: C.pink } });
  chip(s, { x: MX + 0.35, y: 2.6, w: 1.9, text: "El problema", fill: C.amberBg, color: C.amber, fontSize: 12 });
  s.addText("Al usar distintos dispositivos, el registro financiero se fragmenta y deja de ser confiable.", {
    x: MX + 0.35, y: 3.15, w: colW - 0.7, h: 1.1, fontFace: FONT, fontSize: 19, bold: true, color: C.ink, valign: "top", lineSpacingMultiple: 1.0 });
  s.addText([
    { text: "Saldos y movimientos distintos según la plataforma.\n", options: { bullet: { code: "2022" } } },
    { text: "Datos que “viven” solo en el navegador o en el teléfono.\n", options: { bullet: { code: "2022" } } },
    { text: "Sin una fuente única de verdad para consultar y analizar.", options: { bullet: { code: "2022" } } },
  ], { x: MX + 0.35, y: 4.25, w: colW - 0.7, h: 1.6, fontFace: FONT, fontSize: 14, color: C.slate, valign: "top", lineSpacingMultiple: 1.15, paraSpaceAfter: 4 });

  // Objetivo
  const x2 = MX + colW + 0.5;
  card(s, { x: x2, y: 2.3, w: colW, h: 3.7, fill: "FFFFFF", line: C.line });
  s.addShape("rect", { x: x2, y: 2.3, w: 0.12, h: 3.7, fill: { color: C.violet } });
  chip(s, { x: x2 + 0.35, y: 2.6, w: 1.9, text: "El objetivo", fill: "EDE9FE", color: C.violet, fontSize: 12 });
  s.addText("Registrar, consultar y analizar las finanzas desde web, móvil y escritorio sobre una única fuente de datos.", {
    x: x2 + 0.35, y: 3.15, w: colW - 0.7, h: 1.1, fontFace: FONT, fontSize: 19, bold: true, color: C.ink, valign: "top", lineSpacingMultiple: 1.0 });
  s.addText([
    { text: "Ingresos, gastos, categorías, presupuestos y reportes.\n", options: { bullet: { code: "2022" } } },
    { text: "Misma cuenta e igual estado en las tres plataformas.\n", options: { bullet: { code: "2022" } } },
    { text: "Persistencia central para consistencia entre clientes.", options: { bullet: { code: "2022" } } },
  ], { x: x2 + 0.35, y: 4.25, w: colW - 0.7, h: 1.6, fontFace: FONT, fontSize: 14, color: C.slate, valign: "top", lineSpacingMultiple: 1.15, paraSpaceAfter: 4 });

  s.addText("Una sola historia financiera, coherente desde el navegador hasta el teléfono.", {
    x: MX, y: 6.25, w: CONTENT_W, h: 0.4, fontFace: FONT, fontSize: 14, italic: true, color: C.slate2, align: "center" });
  footer(s, "Diapositiva 3");
}

// ============================================================================
//  SLIDE 4 — ARQUITECTURA
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Arquitectura multiplataforma",
    title: "React se reutiliza; la API y MongoDB concentran el estado" });

  const midY = 4.15;
  const clientY = [2.55, 3.75, 4.95];
  const clients = [
    { t: "Web", d: "React 18 + Vite en el navegador" },
    { t: "Escritorio", d: "Electron reutiliza el build web" },
    { t: "Android", d: "Capacitor empaqueta el mismo React" },
  ];
  const cX = 0.75, cW = 3.05, cH = 0.98;
  clients.forEach((c, i) => {
    const y = clientY[i];
    card(s, { x: cX, y, w: cW, h: cH, fill: "FFFFFF", line: C.violet, lw: 1.25 });
    s.addShape("rect", { x: cX, y, w: 0.11, h: cH, fill: { color: C.violet } });
    s.addText(c.t, { x: cX + 0.28, y: y + 0.14, w: cW - 0.5, h: 0.4, fontFace: FONT, fontSize: 17, bold: true, color: C.ink });
    s.addText(c.d, { x: cX + 0.28, y: y + 0.54, w: cW - 0.5, h: 0.4, fontFace: FONT, fontSize: 12, color: C.slate });
    // Conector cliente -> API. La altura debe ser SIEMPRE positiva: para los
    // clientes situados por debajo de la API se usa flipV en vez de una altura
    // negativa (cy negativo es inválido en OOXML y PowerPoint lo rechaza).
    const y1 = y + cH / 2, dy = midY - y1;
    s.addShape("line", { x: cX + cW, y: Math.min(y1, midY), w: 1.35, h: Math.abs(dy),
      flipV: dy < 0, line: { color: C.slate2, width: 1.75, endArrowType: "triangle" } });
  });
  s.addText("La misma interfaz React, tres empaquetados", {
    x: cX, y: 6.05, w: cW + 0.4, h: 0.4, fontFace: FONT, fontSize: 12, italic: true, color: C.slate2 });

  // API central
  const aX = 5.55, aW = 3.35, aY = midY - 0.75, aH = 1.5;
  card(s, { x: aX, y: aY, w: aW, h: aH, fill: C.navy, line: C.violet, lw: 1.5 });
  s.addText("API REST — Express", { x: aX, y: aY + 0.22, w: aW, h: 0.45, fontFace: FONT, fontSize: 18, bold: true, color: "FFFFFF", align: "center" });
  s.addText("Node.js · JWT · validación · reglas de negocio", { x: aX, y: aY + 0.7, w: aW, h: 0.6, fontFace: FONT, fontSize: 12, color: C.lav, align: "center", lineSpacingMultiple: 1.0 });
  // API -> Mongo
  s.addShape("line", { x: aX + aW, y: midY, w: 1.0, h: 0, line: { color: C.slate2, width: 1.75, endArrowType: "triangle" } });

  // MongoDB
  const mX = 9.95, mW = 2.75, mY = midY - 0.75, mH = 1.5;
  card(s, { x: mX, y: mY, w: mW, h: mH, fill: "FFFFFF", line: C.pink, lw: 1.5 });
  s.addShape("rect", { x: mX, y: mY, w: mW, h: 0.13, fill: { color: C.pink } });
  s.addText("MongoDB", { x: mX, y: mY + 0.3, w: mW, h: 0.45, fontFace: FONT, fontSize: 18, bold: true, color: C.ink, align: "center" });
  s.addText("Persistencia compartida vía Mongoose", { x: mX, y: mY + 0.78, w: mW, h: 0.5, fontFace: FONT, fontSize: 12, color: C.slate, align: "center", lineSpacingMultiple: 1.0 });

  s.addText("Los clientes no se comunican entre sí: todos leen y escriben en la misma API y base de datos.", {
    x: 5.35, y: 5.95, w: 7.4, h: 0.6, fontFace: FONT, fontSize: 13.5, italic: true, color: C.slate2, align: "center" });
  footer(s, "Diapositiva 4");
}

// ============================================================================
//  SLIDE 5 — INTEGRACIÓN REAL (recorrido)
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  accentBar(s, true);
  titleBlock(s, { kicker: "Recorrido de integración", dark: true,
    title: "La integración se demuestra escribiendo y leyendo desde clientes distintos" });

  // Pasos (izquierda)
  const steps = [
    { c: "Web crea", d: "ingreso y gasto en la cuenta demo", col: C.violet },
    { c: "Android consulta y crea", d: "ve el estado y agrega un gasto", col: C.pink },
    { c: "Electron modifica", d: "edita el ingreso existente", col: C.lav },
    { c: "Web confirma", d: "recupera el cambio hecho en escritorio", col: C.green },
  ];
  const lx = MX, lw = 4.35, sy = 2.35, sh = 0.86, sg = 0.16;
  steps.forEach((st, i) => {
    const y = sy + i * (sh + sg);
    s.addShape("roundRect", { x: lx, y, w: lw, h: sh, rectRadius: 0.08, fill: { color: C.navy2 }, line: { color: st.col, width: 1.1 } });
    s.addShape("roundRect", { x: lx + 0.16, y: y + 0.19, w: 0.48, h: 0.48, rectRadius: 0.24, fill: { color: st.col }, line: { type: "none" } });
    s.addText(String(i + 1), { x: lx + 0.16, y: y + 0.19, w: 0.48, h: 0.48, fontFace: FONT, fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
    s.addText(st.c, { x: lx + 0.78, y: y + 0.12, w: lw - 0.95, h: 0.38, fontFace: FONT, fontSize: 15, bold: true, color: "FFFFFF" });
    s.addText(st.d, { x: lx + 0.78, y: y + 0.47, w: lw - 0.95, h: 0.34, fontFace: FONT, fontSize: 11.5, color: C.darkSub });
  });

  // Evidencia (derecha): composición real
  const box = { x: lx + lw + 0.35, y: 2.3, w: W - (lx + lw + 0.35) - MX, h: 4.0 };
  evidenceFrame(s, "evidencias/capturas-presentacion/10-integracion-real-web-android-electron.png", box,
    "El registro DEMO INTEGRACION ($14,07 · Transporte · 2026-07-15) en web, Android y Electron");

  s.addText("Mismo registro y mismo balance en los tres clientes mediante la cuenta y la API compartidas.", {
    x: lx, y: 6.55, w: lw, h: 0.7, fontFace: FONT, fontSize: 12.5, italic: true, color: C.lav, valign: "top", lineSpacingMultiple: 1.05 });
  footer(s, "Diapositiva 5", true);
}

// ============================================================================
//  SLIDE 6 — FRAMEWORK QA PROPIO
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Framework de calidad propio",
    title: "El framework propio coordina herramientas existentes sin reinventarlas" });

  const y0 = 2.3, gap = 0.35, cw = (CONTENT_W - gap * 2) / 3, h = 3.5;
  const cols = [
    { title: "Perfiles", accent: C.violet, rows: [
      ["quick", "Retroalimentación rápida: unitarias, builds básicos y smoke."],
      ["full", "Cobertura amplia, builds costosos y validación de artefactos."],
    ]},
    { title: "Estados", accent: C.pink, rows: [
      ["PASS / FAIL", "Se ejecutó y cumplió, o encontró un problema."],
      ["SKIPPED", "No se ejecutó por perfil o dependencia."],
      ["PENDING_MANUAL", "Requiere una persona; no cuenta como aprobado."],
    ]},
    { title: "Reportes", accent: C.green, rows: [
      ["Markdown", "Evidencia legible para la revisión humana."],
      ["JSON", "Base para integración continua futura."],
    ]},
  ];
  cols.forEach((col, i) => {
    const x = MX + i * (cw + gap);
    card(s, { x, y: y0, w: cw, h });
    s.addShape("rect", { x, y: y0, w: cw, h: 0.5, fill: { color: col.accent } });
    s.addText(col.title, { x, y: y0, w: cw, h: 0.5, fontFace: FONT, fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
    let ry = y0 + 0.72;
    col.rows.forEach(([k, v]) => {
      s.addText(k, { x: x + 0.26, y: ry, w: cw - 0.5, h: 0.32, fontFace: FONT, fontSize: 13.5, bold: true, color: col.accent });
      s.addText(v, { x: x + 0.26, y: ry + 0.31, w: cw - 0.5, h: 0.62, fontFace: FONT, fontSize: 12, color: C.slate, valign: "top", lineSpacingMultiple: 1.0 });
      ry += 0.98;
    });
  });
  s.addText("Un comando, una interfaz: node qa/run-tests.mjs <módulo> --profile <perfil>", {
    x: MX, y: 6.15, w: CONTENT_W, h: 0.4, fontFace: FONT, fontSize: 14, bold: true, color: C.violet, align: "center" });
  footer(s, "Diapositiva 6");
}

// ============================================================================
//  SLIDE 7 — ESTRATEGIA DE PRUEBAS POR CAPA
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Estrategia de pruebas",
    title: "Cada riesgo se verifica en la capa adecuada" });

  const layers = [
    { m: "Backend", tools: "Vitest · Supertest · MongoMemoryServer", risk: "Reglas de negocio, API y persistencia", col: C.violet },
    { m: "Web", tools: "Vitest · Cypress · cypress-axe", risk: "Lógica pura y flujos visibles E2E", col: C.pink },
    { m: "Escritorio", tools: "Node Test · Playwright + Electron", risk: "Protocolo seguro y arranque real", col: C.lav },
    { m: "Android", tools: "Vite · Capacitor · Gradle + smoke manual", risk: "Build, sincronización e integración", col: C.green },
  ];
  const y0 = 2.3, rh = 0.92, rg = 0.16;
  layers.forEach((l, i) => {
    const y = y0 + i * (rh + rg);
    card(s, { x: MX, y, w: CONTENT_W, h: rh, shadow: false });
    s.addShape("rect", { x: MX, y, w: 0.13, h: rh, fill: { color: l.col } });
    s.addText(l.m, { x: MX + 0.35, y, w: 2.4, h: rh, fontFace: FONT, fontSize: 18, bold: true, color: C.ink, valign: "middle" });
    s.addText(l.tools, { x: MX + 2.9, y, w: 5.4, h: rh, fontFace: FONT, fontSize: 14, color: C.slate, valign: "middle" });
    s.addText(l.risk, { x: MX + 8.4, y, w: CONTENT_W - 8.6, h: rh, fontFace: FONT, fontSize: 13.5, italic: true, color: C.slate2, valign: "middle" });
  });
  s.addText("Automatizado en backend, web y Electron · Android integra el mismo React y se verifica de forma manual.", {
    x: MX, y: 6.55, w: CONTENT_W, h: 0.4, fontFace: FONT, fontSize: 13, italic: true, color: C.slate2, align: "center" });
  footer(s, "Diapositiva 7");
}

// ============================================================================
//  SLIDE 8 — RESULTADOS TRAZABLES
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  accentBar(s, true);
  titleBlock(s, { kicker: "Resultados verificados", dark: true,
    title: "Los resultados son trazables y separan lo automático de lo manual" });

  const box = { x: MX, y: 2.3, w: 7.55, h: 4.05 };
  evidenceFrame(s, "evidencias/capturas-presentacion/08-resultados-pruebas.png", box,
    "Evidencia consolidada — evidencias/RESULTADOS_PRUEBAS.md (14/07/2026)");

  const px = MX + box.w + 0.35, pw = W - px - MX;
  const metrics = [
    ["28/28", "Unitarias web (incluye useDataRefresh)"],
    ["78/78", "Cypress en 10 specs · Gastos 16/16"],
    ["14 + 2", "Node del instalador y smoke Electron"],
    ["436/436", "Backend — última suite completa"],
    ["20/20", "Framework QA propio (consolidado)"],
  ];
  const my = 2.35, mh = 0.66, mg = 0.14;
  metrics.forEach((m, i) => {
    const y = my + i * (mh + mg);
    s.addShape("roundRect", { x: px, y, w: pw, h: mh, rectRadius: 0.07, fill: { color: C.navy2 }, line: { color: C.violet, width: 1 } });
    s.addText(m[0], { x: px + 0.18, y, w: 1.85, h: mh, fontFace: FONT, fontSize: 20, bold: true, color: C.lav, align: "left", valign: "middle" });
    s.addText(m[1], { x: px + 2.05, y, w: pw - 2.2, h: mh, fontFace: FONT, fontSize: 11.5, color: C.darkText, valign: "middle", lineSpacingMultiple: 0.95 });
  });
  s.addText("Backend completo y framework QA son resultados consolidados; Android no se cuenta como automatizado.", {
    x: px, y: my + 5 * (mh + mg) + 0.02, w: pw, h: 0.7, fontFace: FONT, fontSize: 10.5, italic: true, color: C.darkSub, valign: "top", lineSpacingMultiple: 1.05 });
  footer(s, "Diapositiva 8", true);
}

// ============================================================================
//  SLIDE 9 — PUNTO DE PARTIDA
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Punto de partida",
    title: "La evaluación inicial dejó diez observaciones por corregir" });

  const stats = [
    { n: "20", t: "casos ejecutados", col: C.violet },
    { n: "10", t: "aprobados", col: C.green },
    { n: "10", t: "fallidos", col: C.pink },
    { n: "50%", t: "tasa de éxito inicial", col: C.amber },
  ];
  const y0 = 2.35, gap = 0.3, cw = (CONTENT_W - gap * 3) / 4, h = 1.75;
  stats.forEach((st, i) => {
    const x = MX + i * (cw + gap);
    card(s, { x, y: y0, w: cw, h });
    s.addText(st.n, { x, y: y0 + 0.18, w: cw, h: 0.95, fontFace: FONT, fontSize: 44, bold: true, color: st.col, align: "center" });
    s.addText(st.t, { x, y: y0 + 1.12, w: cw, h: 0.5, fontFace: FONT, fontSize: 13.5, color: C.slate, align: "center" });
  });

  // Banda de estado actual
  const by = 4.65, bh = 1.35;
  s.addShape("roundRect", { x: MX, y: by, w: CONTENT_W, h: bh, rectRadius: 0.1, fill: { color: C.navy }, line: { type: "none" } });
  s.addShape("rect", { x: MX, y: by, w: 0.13, h: bh, fill: { color: C.green } });
  s.addText([
    { text: "Estado defendible hoy:  ", options: { color: C.darkText, fontSize: 18 } },
    { text: "9 de 10 corregidas = 90%", options: { color: "FFFFFF", fontSize: 22, bold: true } },
  ], { x: MX + 0.4, y: by + 0.2, w: CONTENT_W - 0.8, h: 0.5, fontFace: FONT, valign: "middle" });
  s.addText("Cada corrección siguiente corresponde a una observación concreta del informe. CP-18 «Actividad reciente» permanece pendiente y sin evidencia.", {
    x: MX + 0.4, y: by + 0.72, w: CONTENT_W - 0.8, h: 0.55, fontFace: FONT, fontSize: 13, color: C.darkSub, valign: "top", lineSpacingMultiple: 1.05 });
  footer(s, "Diapositiva 9");
}

// ============================================================================
//  SLIDES 10–18 — NUEVE CORRECCIONES
// ============================================================================
const corrections = [
  { n: 1, cp: "CP-05", pageLabel: "PracticaLab · pág. 9",
    obs: "«Permite crear nombres de usuario usando exclusivamente símbolos ($$$$%%$)». Resultado obtenido: «La cuenta se crea».",
    now: "El formulario rechaza valores sin letras y explica que el nombre debe incluir al menos una letra.",
    img: "evidencias/capturas-rubrica/01-nombre-solo-simbolos-rechazado.png",
    verif: "web/cypress/e2e/regression.cy.js",
    call: { bx: 0.505, by: 0.275, bw: 0.40, bh: 0.14, lx: 0.50, ly: 0.185, label: "Nombre rechazado" } },
  { n: 2, cp: "CP-09", pageLabel: "PracticaLab · pág. 5",
    obs: "«Todos los campos aparecen en blanco, sin recuperar la información» al editar un ingreso existente.",
    now: "Concepto, monto, fecha, categoría y notas aparecen precargados al abrir la edición.",
    img: "evidencias/capturas-rubrica/02-edicion-ingreso-datos-precargados.png",
    verif: "web/cypress/e2e/regression.cy.js",
    call: { bx: 0.435, by: 0.11, bw: 0.44, bh: 0.46, lx: 0.02, ly: 0.66, label: "Datos precargados" } },
  { n: 3, cp: "CP-10", pageLabel: "PracticaLab · págs. 3 y 5–6",
    obs: "«El sistema registra la fecha como un día anterior (09 de mayo de 2026)» respecto de la seleccionada.",
    now: "La fecha seleccionada conserva exactamente el mismo día al guardar y editar.",
    img: "evidencias/capturas-rubrica/03-fecha-ingreso-sin-desfase.png",
    verif: "web/cypress/e2e/incomes.cy.js",
    call: { bx: 0.625, by: 0.185, bw: 0.25, bh: 0.075, lx: 0.02, ly: 0.66, label: "Fecha sin desfase" } },
  { n: 4, cp: "CP-12", pageLabel: "PracticaLab · pág. 6",
    obs: "«La tabla no refleja ningún cambio en los datos mostrados» al aplicar filtros por categoría y mes.",
    now: "Los filtros conservan la selección y la tabla devuelve el registro esperado.",
    img: "evidencias/capturas-rubrica/04-filtros-categoria-y-mes-aplicados.png",
    verif: "web/cypress/e2e/expenses.cy.js",
    call: { bx: 0.155, by: 0.195, bw: 0.41, bh: 0.075, lx: 0.16, ly: 0.46, label: "Filtros aplicados" } },
  { n: 5, cp: "CP-13", pageLabel: "PracticaLab · pág. 6",
    obs: "«A pesar de tener registros de marzo, el mes no aparece en la búsqueda».",
    now: "Marzo de 2026 aparece y muestra la transacción del 2026-03-10.",
    img: "evidencias/capturas-rubrica/05-marzo-presente-en-resultados.png",
    verif: "web/cypress/e2e/expenses.cy.js",
    call: { bx: 0.485, by: 0.19, bw: 0.16, bh: 0.08, lx: 0.16, ly: 0.46, label: "Marzo presente" } },
  { n: 6, cp: "CP-14", pageLabel: "PracticaLab · págs. 9–10",
    obs: "«Hay dos seleccionadores de categorías en la sección de gastos».",
    now: "El formulario contiene exactamente un selector de categoría.",
    img: "evidencias/capturas-rubrica/06-selector-categoria-unico.png",
    verif: "web/cypress/e2e/regression.cy.js",
    call: { bx: 0.445, by: 0.465, bw: 0.42, bh: 0.065, lx: 0.02, ly: 0.66, label: "Un solo selector" } },
  { n: 7, cp: "CP-16", pageLabel: "PracticaLab · pág. 7",
    obs: "«El ingreso se guarda, pero el Dashboard no lo muestra ni lo toma en cuenta para reportes».",
    now: "El dashboard representa ingresos y gastos de gran magnitud.",
    img: "evidencias/capturas-rubrica/07-montos-altos-representados.png",
    verif: "web/cypress/e2e/dashboard.cy.js",
    call: { bx: 0.275, by: 0.135, bw: 0.43, bh: 0.175, lx: 0.30, ly: 0.52, label: "Montos altos visibles" } },
  { n: 8, cp: "CP-17", pageLabel: "PracticaLab · pág. 7",
    obs: "«Desbordamiento de valores en las cards; el valor rompe el límite visual».",
    now: "El texto permanece dentro del ancho disponible sin invadir otras tarjetas.",
    img: "evidencias/capturas-rubrica/08-montos-altos-sin-desbordamiento.png",
    verif: "Comprobación Playwright: scrollWidth ≤ clientWidth",
    call: { bx: 0.275, by: 0.135, bw: 0.43, bh: 0.175, lx: 0.30, ly: 0.52, label: "Dentro de la tarjeta" } },
  { n: 9, cp: "CP-20", pageLabel: "PracticaLab · págs. 9–10",
    obs: "«No permite cambiar el ícono con un acceso directo, solo pegándolo, y permite escribir letras en ese apartado».",
    now: "Existe un selector visual de iconos y una sola opción queda marcada.",
    img: "evidencias/capturas-rubrica/10-icono-categoria-seleccionado.png",
    verif: "web/cypress/e2e/categories.cy.js",
    call: { bx: 0.445, by: 0.50, bw: 0.45, bh: 0.11, lx: 0.60, ly: 0.40, label: "Icono seleccionado" } },
];

for (const c of corrections) {
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);

  // Encabezado
  s.addText([
    { text: `Corrección ${c.n}/9`, options: { color: C.ink, bold: true, fontSize: 26 } },
    { text: "   ·   ", options: { color: C.slate2, fontSize: 22 } },
    { text: c.cp, options: { color: C.violet, bold: true, fontSize: 26 } },
  ], { x: MX, y: 0.42, w: CONTENT_W, h: 0.6, fontFace: FONT, valign: "middle" });
  s.addShape("rect", { x: MX, y: 1.06, w: 1.0, h: 0.05, fill: { color: C.pink } });

  // Columna izquierda (~38%)
  const lw = 4.55, ly = 1.35, lh = 5.35;
  chip(s, { x: MX, y: ly, w: 2.35, h: 0.36, text: "Observación original", fill: C.amberBg, color: C.amber, fontSize: 12 });
  card(s, { x: MX, y: ly + 0.5, w: lw, h: 2.35, fill: "FFFFFF", line: C.amberLine, lw: 1.25, shadow: false });
  s.addShape("rect", { x: MX, y: ly + 0.5, w: 0.1, h: 2.35, fill: { color: C.amber } });
  s.addText(c.obs, { x: MX + 0.28, y: ly + 0.66, w: lw - 0.5, h: 1.55, fontFace: FONT, fontSize: 13, color: C.slate, italic: true, valign: "top", lineSpacingMultiple: 1.08 });
  s.addText(c.pageLabel, { x: MX + 0.28, y: ly + 2.4, w: lw - 0.5, h: 0.4, fontFace: FONT, fontSize: 11, bold: true, color: C.amber, valign: "middle" });

  const gy = ly + 3.15;
  chip(s, { x: MX, y: gy, w: 2.35, h: 0.36, text: "Qué satisface ahora", fill: C.greenBg, color: C.green, fontSize: 12 });
  card(s, { x: MX, y: gy + 0.5, w: lw, h: 1.55, fill: "FFFFFF", line: C.greenLine, lw: 1.25, shadow: false });
  s.addShape("rect", { x: MX, y: gy + 0.5, w: 0.1, h: 1.55, fill: { color: C.green } });
  s.addText(c.now, { x: MX + 0.28, y: gy + 0.62, w: lw - 0.5, h: 1.3, fontFace: FONT, fontSize: 14, bold: true, color: C.ink, valign: "top", lineSpacingMultiple: 1.05 });

  // Zona derecha (~62%): captura grande enmarcada
  const rx = MX + lw + 0.32;
  const box = { x: rx, y: ly, w: W - rx - MX, h: 5.0 };
  const im = evidenceFrame(s, c.img, box, null, (im) => callout(s, im, c.call));

  // Pie "Verificación repetible"
  s.addShape("roundRect", { x: rx, y: ly + 5.12, w: box.w, h: 0.42, rectRadius: 0.08, fill: { color: C.navy }, line: { type: "none" } });
  s.addText([
    { text: "Verificación repetible:  ", options: { color: C.lav, bold: true } },
    { text: c.verif, options: { color: C.darkText } },
  ], { x: rx + 0.2, y: ly + 5.12, w: box.w - 0.4, h: 0.42, fontFace: FONT, fontSize: 11, valign: "middle" });

  footer(s, `Diapositiva ${9 + c.n}`);
}

// ============================================================================
//  SLIDE 19 — ROBUSTEZ E INTEGRACIÓN
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  accentBar(s, true);
  titleBlock(s, { kicker: "Robustez ante errores", dark: true,
    title: "El sistema comunica el fallo y recupera los datos sin bloquearse" });

  const bw = 5.75, bh = 2.95, by = 2.35;
  const b1 = { x: MX, y: by, w: bw, h: bh };
  evidenceFrame(s, "evidencias/capturas-presentacion/04-error-comunicacion.png", b1, "Error de comunicación: mensaje comprensible");
  chip(s, { x: MX + 0.14, y: by + 0.16, w: 1.5, h: 0.32, text: "Falla", fill: C.amber, color: "FFFFFF", fontSize: 11 });

  const b2 = { x: MX + bw + 0.35, y: by, w: bw, h: bh };
  evidenceFrame(s, "evidencias/capturas-presentacion/05-comunicacion-recuperada.png", b2, "Comunicación recuperada: los datos vuelven");
  chip(s, { x: b2.x + 0.14, y: by + 0.16, w: 1.7, h: 0.32, text: "Recuperado", fill: C.green, color: "FFFFFF", fontSize: 11 });

  // Cierre inferior
  const cy = 5.6, ch = 1.15;
  s.addShape("roundRect", { x: MX, y: cy, w: CONTENT_W, h: ch, rectRadius: 0.1, fill: { color: C.navy2 }, line: { color: C.violet, width: 1.25 } });
  s.addText([
    { text: "Estado compartido en tres clientes  ·  ", options: { color: C.darkText, fontSize: 15 } },
    { text: "9/10 = 90% corregido", options: { color: C.lav, fontSize: 20, bold: true } },
  ], { x: MX + 0.4, y: cy + 0.16, w: CONTENT_W - 0.8, h: 0.5, fontFace: FONT, valign: "middle" });
  s.addText("La validación bloquea entradas inválidas y, durante esta prueba controlada, la API compartida permanece activa. CP-18 «Actividad reciente» sigue pendiente y no se presenta como corregido.", {
    x: MX + 0.4, y: cy + 0.62, w: CONTENT_W - 0.8, h: 0.5, fontFace: FONT, fontSize: 12, color: C.darkSub, valign: "top", lineSpacingMultiple: 1.02 });
  footer(s, "Diapositiva 19", true);
}

// ============================================================================
//  SLIDE 20 — CONCLUSIONES Y PREGUNTAS
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  accentBar(s, true);
  s.addShape("oval", { x: W - 3.0, y: -1.6, w: 4.0, h: 4.0, fill: { color: C.violet, transparency: 80 }, line: { type: "none" } });
  titleBlock(s, { kicker: "Conclusiones", dark: true,
    title: "FinanceApp demuestra consistencia, correcciones verificadas y límites honestos" });

  const items = [
    { t: "Consistencia real", d: "Una API y una base compartida mantienen el mismo estado en web, Android y Electron.", col: C.violet },
    { t: "Correcciones verificadas", d: "Nueve de diez observaciones, cada una con captura y prueba repetible: 90%.", col: C.pink },
    { t: "Límites honestos", d: "Validación y recuperación ante errores; CP-18 queda declarado como pendiente.", col: C.green },
  ];
  const y0 = 2.4, gap = 0.35, cw = (CONTENT_W - gap * 2) / 3, h = 2.85;
  items.forEach((it, i) => {
    const x = MX + i * (cw + gap);
    s.addShape("roundRect", { x, y: y0, w: cw, h, rectRadius: 0.1, fill: { color: C.navy2 }, line: { color: it.col, width: 1.25 } });
    s.addShape("roundRect", { x: x + 0.3, y: y0 + 0.35, w: 0.62, h: 0.62, rectRadius: 0.31, fill: { color: it.col }, line: { type: "none" } });
    s.addText(String(i + 1), { x: x + 0.3, y: y0 + 0.35, w: 0.62, h: 0.62, fontFace: FONT, fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
    s.addText(it.t, { x: x + 0.28, y: y0 + 1.12, w: cw - 0.5, h: 0.5, fontFace: FONT, fontSize: 18, bold: true, color: "FFFFFF" });
    s.addText(it.d, { x: x + 0.28, y: y0 + 1.62, w: cw - 0.5, h: 1.1, fontFace: FONT, fontSize: 13, color: C.darkText, valign: "top", lineSpacingMultiple: 1.08 });
  });

  s.addText("¿Preguntas?", { x: MX, y: 5.7, w: CONTENT_W, h: 0.7, fontFace: FONT, fontSize: 30, bold: true, color: "FFFFFF", align: "center" });
  s.addText("Responderemos según el tema; el balance final 950,00 resume la historia demostrada.", {
    x: MX, y: 6.45, w: CONTENT_W, h: 0.4, fontFace: FONT, fontSize: 13, italic: true, color: C.lav, align: "center" });
  footer(s, "Diapositiva 20", true);
}

// ============================================================================
//  SLIDE 21 (RESPALDO) — MATRIZ DE LAS DIEZ OBSERVACIONES
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Respaldo · matriz completa",
    title: "Diez observaciones: nueve corregidas y una pendiente", titleSize: 27 });

  const rows = [
    ["1", "CP-05", "Nombre solo con símbolos", "regression.cy.js", "Corregido"],
    ["2", "CP-09", "Edición de ingreso sin datos", "regression.cy.js", "Corregido"],
    ["3", "CP-10", "Desfase de fecha (un día antes)", "incomes.cy.js", "Corregido"],
    ["4", "CP-12", "Filtros de categoría y mes inertes", "expenses.cy.js", "Corregido"],
    ["5", "CP-13", "Marzo omitido en la búsqueda", "expenses.cy.js", "Corregido"],
    ["6", "CP-14", "Selector de categoría duplicado", "regression.cy.js", "Corregido"],
    ["7", "CP-16", "Monto alto ausente en dashboard", "dashboard.cy.js", "Corregido"],
    ["8", "CP-17", "Desbordamiento en las tarjetas", "scrollWidth ≤ clientWidth", "Corregido"],
    ["9", "CP-18", "Actividad reciente sin historial", "Sin evidencia suficiente", "Pendiente"],
    ["10", "CP-20", "Icono sin selector nativo", "categories.cy.js", "Corregido"],
  ];
  const head = ["#", "Caso", "Observación", "Verificación", "Estado"];
  const colW = [0.55, 1.05, 5.05, 3.35, 2.05];
  const tx = MX, ty = 2.15, rh = 0.42;
  // encabezado
  let cx = tx;
  head.forEach((htxt, i) => {
    s.addShape("rect", { x: cx, y: ty, w: colW[i], h: rh, fill: { color: C.navy }, line: { color: "FFFFFF", width: 0.5 } });
    s.addText(htxt, { x: cx + 0.08, y: ty, w: colW[i] - 0.12, h: rh, fontFace: FONT, fontSize: 12, bold: true, color: "FFFFFF", valign: "middle", align: i === 0 ? "center" : "left" });
    cx += colW[i];
  });
  rows.forEach((r, ri) => {
    const y = ty + rh + ri * rh;
    const pend = r[4] === "Pendiente";
    cx = tx;
    r.forEach((cell, ci) => {
      const base = pend ? C.amberBg : (ri % 2 ? "F1F5F9" : "FFFFFF");
      s.addShape("rect", { x: cx, y, w: colW[ci], h: rh, fill: { color: base }, line: { color: C.line, width: 0.5 } });
      let color = C.slate, bold = false;
      if (ci === 1) { color = C.violet; bold = true; }
      if (ci === 4) { color = pend ? C.amber : C.green; bold = true; }
      s.addText(cell, { x: cx + 0.08, y, w: colW[ci] - 0.12, h: rh, fontFace: FONT, fontSize: 11.5, bold, color, valign: "middle", align: ci === 0 ? "center" : "left" });
      cx += colW[ci];
    });
  });
  s.addText("Nueve correcciones con evidencia Playwright y prueba asociada · 9/10 = 90%. CP-18 se declara pendiente, sin captura.", {
    x: MX, y: 6.75, w: CONTENT_W, h: 0.4, fontFace: FONT, fontSize: 11.5, italic: true, color: C.slate2, align: "center" });
  footer(s, "Respaldo 21");
}

// ============================================================================
//  SLIDE 22 (RESPALDO) — COMANDOS Y HERRAMIENTAS POR MÓDULO
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Respaldo · comandos por módulo",
    title: "Cómo se reproduce cada resultado", titleSize: 27 });

  // El campo "cmds" es una lista: cada comando ejecutable se muestra en su propia
  // línea (no se unen con "·", que no es un separador ejecutable).
  const rows = [
    { mod: "Backend", cmds: ["npm --prefix backend run test:coverage"], res: "436/436 · cobertura ≥ 70%" },
    { mod: "Web unitario", cmds: ["npm --prefix web run test:unit"], res: "28/28 en tres archivos" },
    { mod: "Web E2E", cmds: ["npm --prefix web run test:e2e"], res: "78/78 en 10 specs" },
    { mod: "Instalador", cmds: ["node --test installer/tests/*.test.mjs"], res: "14/14 pruebas Node" },
    { mod: "Electron", cmds: ["npm --prefix installer run test:smoke", "npm --prefix installer run test:smoke:production"], res: "1/1 QA · 1/1 release" },
    { mod: "Móvil", cmds: ["npm --prefix mobile run sync:dev", "npm --prefix mobile run apk:debug"], res: "Build + smoke manual Pixel 8 Pro" },
    { mod: "Framework QA", cmds: ["node --test qa/tests/*.test.mjs"], res: "20/20 (consolidado)" },
  ];
  const tx = MX, ty = 2.02, headH = 0.42;
  const colW = [2.2, 6.85, 3.05];
  const head = ["Módulo", "Comando(s) reproducible(s)", "Resultado"];
  let cx = tx;
  head.forEach((h, i) => {
    s.addShape("rect", { x: cx, y: ty, w: colW[i], h: headH, fill: { color: C.navy }, line: { color: "FFFFFF", width: 0.5 } });
    s.addText(h, { x: cx + 0.12, y: ty, w: colW[i] - 0.2, h: headH, fontFace: FONT, fontSize: 12.5, bold: true, color: "FFFFFF", valign: "middle" });
    cx += colW[i];
  });
  let y = ty + headH;
  rows.forEach((r, ri) => {
    const rh = r.cmds.length > 1 ? 0.76 : 0.52;
    const base = ri % 2 ? "F1F5F9" : "FFFFFF";
    cx = tx;
    // Módulo
    s.addShape("rect", { x: cx, y, w: colW[0], h: rh, fill: { color: base }, line: { color: C.line, width: 0.5 } });
    s.addText(r.mod, { x: cx + 0.12, y, w: colW[0] - 0.2, h: rh, fontFace: FONT, fontSize: 12, bold: true, color: C.violet, valign: "middle" });
    cx += colW[0];
    // Comandos (una línea por comando)
    s.addShape("rect", { x: cx, y, w: colW[1], h: rh, fill: { color: base }, line: { color: C.line, width: 0.5 } });
    s.addText(r.cmds.map((cmd, k) => ({ text: cmd, options: { breakLine: k < r.cmds.length - 1 } })),
      { x: cx + 0.12, y, w: colW[1] - 0.2, h: rh, fontFace: "Consolas", fontSize: 10.5, color: C.ink, valign: "middle", lineSpacingMultiple: 1.15 });
    cx += colW[1];
    // Resultado
    s.addShape("rect", { x: cx, y, w: colW[2], h: rh, fill: { color: base }, line: { color: C.line, width: 0.5 } });
    s.addText(r.res, { x: cx + 0.12, y, w: colW[2] - 0.2, h: rh, fontFace: FONT, fontSize: 11.5, color: C.slate, valign: "middle" });
    y += rh;
  });
  s.addText("El perfil full ejecuta cada suite una vez; los controles manuales se marcan PENDING_MANUAL y no cuentan como aprobados.", {
    x: MX, y: y + 0.12, w: CONTENT_W, h: 0.4, fontFace: FONT, fontSize: 11.5, italic: true, color: C.slate2, align: "center" });
  footer(s, "Respaldo 22");
}

// ============================================================================
//  SLIDE 23 (RESPALDO) — FUENTES Y EVIDENCIAS
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: C.light };
  accentBar(s);
  titleBlock(s, { kicker: "Respaldo · fuentes y evidencias",
    title: "Documentos y rutas que sustentan la demostración", titleSize: 27 });

  const cols = [
    { title: "Referencias de la evaluación", accent: C.pink, items: [
      "evidencias/referencias/PracticaLab_Pruebas.pdf",
      "evidencias/referencias/Rubrica.pdf",
      "evidencias/INDICE_EVIDENCIAS_RUBRICA.md",
    ]},
    { title: "Resultados e integración", accent: C.violet, items: [
      "evidencias/RESULTADOS_PRUEBAS.md",
      "evidencias/INTEGRACION_TRES_CLIENTES.md",
      "evidencias/INDICE_CAPTURAS_PRESENTACION.md",
    ]},
    { title: "Evidencia visual", accent: C.green, items: [
      "evidencias/capturas-rubrica/ (Playwright)",
      "evidencias/capturas-presentacion/",
      "installer/tests/rubric-evidence.spec.mjs",
    ]},
    { title: "Documentación técnica", accent: C.lav, items: [
      "docs/ARCHITECTURE.md",
      "docs/PRUEBAS_MODULOS.md",
      "TESTING.md · README.md",
    ]},
  ];
  const y0 = 2.15, gap = 0.3, cw = (CONTENT_W - gap) / 2, ch = 2.15, rowGap = 0.3;
  cols.forEach((col, i) => {
    const x = MX + (i % 2) * (cw + gap);
    const y = y0 + Math.floor(i / 2) * (ch + rowGap);
    card(s, { x, y, w: cw, h: ch, shadow: false });
    s.addShape("rect", { x, y, w: cw, h: 0.46, fill: { color: col.accent } });
    s.addText(col.title, { x: x + 0.2, y, w: cw - 0.4, h: 0.46, fontFace: FONT, fontSize: 14, bold: true, color: "FFFFFF", valign: "middle" });
    s.addText(col.items.map((t) => ({ text: t, options: { bullet: { code: "2022" }, fontFace: "Consolas", fontSize: 11.5, color: C.slate, paraSpaceAfter: 6 } })),
      { x: x + 0.25, y: y + 0.58, w: cw - 0.45, h: ch - 0.7, valign: "top", lineSpacingMultiple: 1.0 });
  });
  footer(s, "Respaldo 23");
}

// ============================================================================
// Escritura compatible con Microsoft PowerPoint.
// pptxgenjs (via JSZip) agrega una entrada de CARPETA "ppt/media/" (nombre de
// parte terminado en "/"). Eso viola OPC: PowerPoint 16 rechaza el paquete como
// «archivo danado o ilegible» (HRESULT 0x80070570), aunque LibreOffice lo tolere.
// Reempaquetamos el .pptx eliminando toda entrada de directorio para que abra
// nativamente en PowerPoint.
const rawBuf = await pptx.write({ outputType: "nodebuffer", compression: true });
const zin = await JSZip.loadAsync(rawBuf);
const zout = new JSZip();
let dirEntries = 0;
const orderedNames = Object.keys(zin.files).sort((a, b) => {
  if (a === "[Content_Types].xml") return -1;
  if (b === "[Content_Types].xml") return 1;
  return 0;
});
let ovalFixes = 0;
for (const name of orderedNames) {
  const file = zin.files[name];
  if (file.dir || name.endsWith("/")) { dirEntries++; continue; }
  if (/ppt\/slides\/slide\d+\.xml$/.test(name)) {
    // pptxgenjs 4.0.1 emite prst="oval", que NO existe en la enumeración
    // ST_ShapeType de OOXML. PowerPoint rechaza el preset inválido como
    // «archivo dañado» (0x80070570); LibreOffice lo tolera. El preset correcto
    // para una elipse/círculo es "ellipse".
    let xml = await file.async("string");
    const before = xml.length;
    const parts = xml.split('prst="oval"');
    ovalFixes += parts.length - 1;
    xml = parts.join('prst="ellipse"');
    // Red de seguridad: convierte cualquier <a:ext ... cy="-N"> (altura negativa,
    // inválida) en altura positiva ajustando el desplazamiento y activando flipV.
    xml = xml.replace(/<a:off x="(-?\d+)" y="(-?\d+)"\/>(\s*)<a:ext cx="(-?\d+)" cy="(-?\d+)"\/>/g,
      (m, ox, oy, sp, cx, cy) => {
        let X = +ox, Y = +oy, CX = +cx, CY = +cy, fh = "", fv = "";
        if (CX < 0) { X += CX; CX = -CX; fh = ' flipH="1"'; }
        if (CY < 0) { Y += CY; CY = -CY; fv = ' flipV="1"'; }
        if (!fh && !fv) return m;
        return `<a:off x="${X}" y="${Y}"/>${sp}<a:ext cx="${CX}" cy="${CY}"/>`;
      });
    zout.file(name, Buffer.from(xml, "utf8"));
  } else {
    zout.file(name, await file.async("nodebuffer"));
  }
}
// JSZip recrea entradas de carpeta implicitas al agregar rutas con "/";
// las eliminamos del modelo interno antes de serializar para no reintroducir
// partes de directorio (que PowerPoint rechaza).
Object.keys(zout.files).forEach((n) => { if (zout.files[n].dir) delete zout.files[n]; });
const cleanBuf = await zout.generateAsync({
  type: "nodebuffer",
  compression: "DEFLATE",
  mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
});
fs.writeFileSync(OUT, cleanBuf);

const verify = await JSZip.loadAsync(fs.readFileSync(OUT));
const badParts = Object.keys(verify.files).filter((n) => verify.files[n].dir || n.endsWith("/"));
console.log("OK ->", OUT);
console.log("Diapositivas:", pptx.slides.length);
console.log("Entradas de carpeta eliminadas:", dirEntries);
console.log("prst oval->ellipse corregidos:", ovalFixes);
console.log("Partes de directorio restantes (debe ser 0):", badParts.length);
if (badParts.length) { console.error("ERROR: quedan partes de directorio:", badParts); process.exit(1); }

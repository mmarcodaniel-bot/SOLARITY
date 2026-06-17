import { useState, useEffect, useRef } from "react";

const FONT = `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');`;

// ---------- Helpers: scientific notation ----------
function toSci(num, decimals = 2) {
  if (num === 0) return "0";
  const exp = Math.floor(Math.log10(Math.abs(num)));
  const mantissa = num / Math.pow(10, exp);
  const supMap = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  const expStr = String(exp).split("").map((c) => supMap[c] || c).join("");
  return `${mantissa.toFixed(decimals)} × 10${expStr}`;
}

// ---------- Planet data (raw numeric values + sci notation + formulas) ----------
const PLANETS = [
  {
    id: "sol",
    name: "Sol",
    color: "#FDB813",
    glow: "#FF6B00",
    size: 80,
    orbitRadius: 0,
    orbitSpeed: 0,
    rotationSpeed: 25,
    tilt: 7.25,
    moons: 0,
    distanceSunKm: 0,
    distanceEarthKm: 149.6e6,
    massKg: 1.989e30,
    diameterKm: 1.3927e6,
    travelYears: 0,
    texture: "radial-gradient(ellipse at 30% 30%, #fff7aa 0%, #FDB813 30%, #FF8C00 60%, #cc4400 100%)",
    info: "Nuestra estrella central. Contiene el 99.86% de toda la masa del sistema solar. Su núcleo alcanza 15 millones de grados Celsius.",
    facts: [
      { label: "Tipo", value: "Enana amarilla (G2V)", formula: null },
      { label: "Diámetro", value: toSci(1.3927e6) + " km", formula: "d = 2 × r" },
      { label: "Masa", value: toSci(1.989e30) + " kg", formula: "F = G·m₁·m₂ / r²" },
      { label: "Temp. superficie", value: toSci(5.5e3) + " °C", formula: "—" },
      { label: "Edad", value: toSci(4.603e9) + " años", formula: "—" },
    ],
  },
  {
    id: "mercurio",
    name: "Mercurio",
    color: "#b5b5b5",
    glow: "#888",
    size: 14,
    orbitRadius: 110,
    orbitSpeed: 4.74,
    rotationSpeed: 1407,
    tilt: 0.034,
    moons: 0,
    distanceSunKm: 57.9e6,
    distanceEarthKm: 91.7e6,
    massKg: 3.285e23,
    diameterKm: 4879,
    orbitalSpeedKms: 47.4,
    travelYears: 0.097,
    texture: "radial-gradient(ellipse at 35% 30%, #ddd 0%, #aaa 40%, #777 80%, #555 100%)",
    info: "El planeta más pequeño y más cercano al Sol. Sin atmósfera real, sus temperaturas oscilan entre -180°C y 430°C.",
    facts: [
      { label: "Diámetro", value: toSci(4.879e3) + " km", formula: "d = 2 × r" },
      { label: "Lunas", value: "0", formula: "—" },
      { label: "Inclinación eje", value: "3.4 × 10⁻²°", formula: "—" },
      { label: "Vel. orbital", value: toSci(4.74e1) + " km/s", formula: "v = 2πr / T" },
      { label: "Vel. rotación", value: toSci(1.08e1) + " km/h", formula: "v = π·d / T_rot" },
    ],
  },
  {
    id: "venus",
    name: "Venus",
    color: "#e8cda0",
    glow: "#d4a855",
    size: 22,
    orbitRadius: 160,
    orbitSpeed: 3.5,
    rotationSpeed: 5832,
    tilt: 177.4,
    moons: 0,
    distanceSunKm: 108.2e6,
    distanceEarthKm: 41.4e6,
    massKg: 4.867e24,
    diameterKm: 12104,
    orbitalSpeedKms: 35,
    travelYears: 0.15,
    texture: "radial-gradient(ellipse at 35% 25%, #fff2cc 0%, #e8cda0 35%, #c9a84c 70%, #8b6914 100%)",
    info: "El planeta más caliente del sistema solar (462°C promedio) gracias a su densa atmósfera de CO₂. Rota en sentido contrario al resto.",
    facts: [
      { label: "Diámetro", value: toSci(1.2104e4) + " km", formula: "d = 2 × r" },
      { label: "Lunas", value: "0", formula: "—" },
      { label: "Inclinación eje", value: toSci(1.774e2) + "°", formula: "—" },
      { label: "Vel. orbital", value: toSci(3.5e1) + " km/s", formula: "v = 2πr / T" },
      { label: "Temperatura", value: toSci(4.62e2) + " °C", formula: "—" },
    ],
  },
  {
    id: "tierra",
    name: "Tierra",
    color: "#4fa3e0",
    glow: "#1a6bb5",
    size: 24,
    orbitRadius: 220,
    orbitSpeed: 2.98,
    rotationSpeed: 24,
    tilt: 23.5,
    moons: 1,
    distanceSunKm: 149.6e6,
    distanceEarthKm: 0,
    massKg: 5.972e24,
    diameterKm: 12742,
    orbitalSpeedKms: 29.8,
    travelYears: 0,
    texture: "radial-gradient(ellipse at 30% 25%, #a8d8ea 0%, #4fa3e0 30%, #1a6bb5 55%, #0d4a8a 75%, #2d7a3a 85%, #1a5c28 100%)",
    info: "Nuestro hogar. El único planeta conocido con vida, agua líquida en superficie y una atmósfera que protege de la radiación solar.",
    facts: [
      { label: "Diámetro", value: toSci(1.2742e4) + " km", formula: "d = 2 × r" },
      { label: "Lunas", value: "1", formula: "—" },
      { label: "Inclinación eje", value: toSci(2.35e1) + "°", formula: "—" },
      { label: "Vel. orbital", value: toSci(2.98e1) + " km/s", formula: "v = 2πr / T" },
      { label: "Vel. rotación", value: toSci(1.67e3) + " km/h", formula: "v = π·d / T_rot" },
    ],
  },
  {
    id: "marte",
    name: "Marte",
    color: "#c1440e",
    glow: "#8b2500",
    size: 18,
    orbitRadius: 285,
    orbitSpeed: 2.41,
    rotationSpeed: 24.6,
    tilt: 25.2,
    moons: 2,
    distanceSunKm: 227.9e6,
    distanceEarthKm: 78.3e6,
    massKg: 6.39e23,
    diameterKm: 6779,
    orbitalSpeedKms: 24.1,
    travelYears: 0.53,
    texture: "radial-gradient(ellipse at 35% 28%, #e86030 0%, #c1440e 40%, #8b2500 75%, #5c1700 100%)",
    info: "El Planeta Rojo. Tiene la montaña más alta del sistema solar: el Olympus Mons (21 km). Su color proviene del óxido de hierro en su superficie.",
    facts: [
      { label: "Diámetro", value: toSci(6.779e3) + " km", formula: "d = 2 × r" },
      { label: "Lunas", value: "2", formula: "—" },
      { label: "Inclinación eje", value: toSci(2.52e1) + "°", formula: "—" },
      { label: "Vel. orbital", value: toSci(2.41e1) + " km/s", formula: "v = 2πr / T" },
      { label: "Temperatura", value: "-6.0 × 10¹ °C", formula: "—" },
    ],
  },
  {
    id: "jupiter",
    name: "Júpiter",
    color: "#c88b3a",
    glow: "#8b5e1a",
    size: 60,
    orbitRadius: 375,
    orbitSpeed: 1.31,
    rotationSpeed: 9.9,
    tilt: 3.1,
    moons: 95,
    distanceSunKm: 778.5e6,
    distanceEarthKm: 628.9e6,
    massKg: 1.898e27,
    diameterKm: 139820,
    orbitalSpeedKms: 13.1,
    travelYears: 2.7,
    texture: "radial-gradient(ellipse at 35% 30%, #e8c070 0%, #c88b3a 25%, #a06820 50%, #7a4a10 75%, #5c3000 100%)",
    info: "El gigante del sistema solar. Su Gran Mancha Roja es una tormenta activa por más de 350 años. Podría contener 1,300 Tierras en su interior.",
    facts: [
      { label: "Diámetro", value: toSci(1.3982e5) + " km", formula: "d = 2 × r" },
      { label: "Lunas", value: toSci(9.5e1, 1), formula: "—" },
      { label: "Inclinación eje", value: toSci(3.1e0) + "°", formula: "—" },
      { label: "Vel. orbital", value: toSci(1.31e1) + " km/s", formula: "v = 2πr / T" },
      { label: "Vel. rotación", value: toSci(4.53e4) + " km/h", formula: "v = π·d / T_rot" },
    ],
  },
  {
    id: "saturno",
    name: "Saturno",
    color: "#e4d191",
    glow: "#b8a050",
    size: 52,
    orbitRadius: 470,
    orbitSpeed: 0.97,
    rotationSpeed: 10.7,
    tilt: 26.7,
    moons: 146,
    distanceSunKm: 1432e6,
    distanceEarthKm: 1275e6,
    massKg: 5.683e26,
    diameterKm: 116460,
    orbitalSpeedKms: 9.7,
    travelYears: 6.3,
    texture: "radial-gradient(ellipse at 35% 30%, #f5e8a0 0%, #e4d191 30%, #c8b060 60%, #9a8030 85%, #6a5818 100%)",
    rings: true,
    info: "El señor de los anillos. Sus anillos están compuestos de hielo y roca, y se extienden hasta 282,000 km. Es menos denso que el agua — ¡flotaría!",
    facts: [
      { label: "Diámetro", value: toSci(1.1646e5) + " km", formula: "d = 2 × r" },
      { label: "Lunas", value: toSci(1.46e2, 1), formula: "—" },
      { label: "Inclinación eje", value: toSci(2.67e1) + "°", formula: "—" },
      { label: "Vel. orbital", value: toSci(9.7e0) + " km/s", formula: "v = 2πr / T" },
      { label: "Densidad", value: toSci(6.9e-1) + " g/cm³", formula: "ρ = m / V" },
    ],
  },
  {
    id: "urano",
    name: "Urano",
    color: "#7de8e8",
    glow: "#40b0b0",
    size: 34,
    orbitRadius: 555,
    orbitSpeed: 0.68,
    rotationSpeed: 17.2,
    tilt: 97.8,
    moons: 28,
    distanceSunKm: 2867e6,
    distanceEarthKm: 2723e6,
    massKg: 8.681e25,
    diameterKm: 50724,
    orbitalSpeedKms: 6.8,
    travelYears: 14.2,
    texture: "radial-gradient(ellipse at 35% 30%, #aaf5f5 0%, #7de8e8 35%, #40b0b0 70%, #1a8888 100%)",
    rings: true,
    info: "El planeta volcado. Su eje está inclinado casi 98°, lo que significa que orbita de lado. Sus anillos son verticales, a diferencia de los demás.",
    facts: [
      { label: "Diámetro", value: toSci(5.0724e4) + " km", formula: "d = 2 × r" },
      { label: "Lunas", value: toSci(2.8e1, 1), formula: "—" },
      { label: "Inclinación eje", value: toSci(9.78e1) + "°", formula: "—" },
      { label: "Vel. orbital", value: toSci(6.8e0) + " km/s", formula: "v = 2πr / T" },
      { label: "Temperatura", value: "-2.24 × 10² °C", formula: "—" },
    ],
  },
  {
    id: "neptuno",
    name: "Neptuno",
    color: "#4b70dd",
    glow: "#1a3aaa",
    size: 32,
    orbitRadius: 640,
    orbitSpeed: 0.54,
    rotationSpeed: 16.1,
    tilt: 28.3,
    moons: 16,
    distanceSunKm: 4495e6,
    distanceEarthKm: 4347e6,
    massKg: 1.024e26,
    diameterKm: 49244,
    orbitalSpeedKms: 5.4,
    travelYears: 22.9,
    texture: "radial-gradient(ellipse at 35% 28%, #7090ff 0%, #4b70dd 35%, #2040bb 65%, #0a1a80 100%)",
    info: "El planeta más lejano. Sus vientos son los más rápidos del sistema solar, alcanzando 2,100 km/h. Un año en Neptuno dura 165 años terrestres.",
    facts: [
      { label: "Diámetro", value: toSci(4.9244e4) + " km", formula: "d = 2 × r" },
      { label: "Lunas", value: toSci(1.6e1, 1), formula: "—" },
      { label: "Inclinación eje", value: toSci(2.83e1) + "°", formula: "—" },
      { label: "Vel. orbital", value: toSci(5.4e0) + " km/s", formula: "v = 2πr / T" },
      { label: "Vientos", value: toSci(2.1e3) + " km/h", formula: "—" },
    ],
  },
];

// ---------- Quiz questions ----------
const QUIZ_BASE = [
  { q: "¿Cuál es la fórmula para calcular el diámetro de un planeta a partir de su radio?", options: ["d = 2 × r", "d = r²", "d = πr", "d = r / 2"], answer: 0 },
  { q: "¿Cuál planeta tiene la mayor inclinación de eje (casi 98°, orbita 'de lado')?", options: ["Saturno", "Neptuno", "Urano", "Marte"], answer: 2 },
  { q: "La masa del Sol es 1.989 × 10³⁰ kg. ¿Qué representa el exponente 30?", options: ["30 ceros antes del decimal", "Cuántas veces se multiplica 1.989 por 10", "El número de decimales", "La masa en gramos"], answer: 1 },
  { q: "¿Qué fórmula se usa para calcular la velocidad orbital de un planeta?", options: ["v = m × a", "v = 2πr / T", "v = d / t²", "v = G·m"], answer: 1 },
  { q: "¿Cuál es el planeta con más lunas confirmadas?", options: ["Júpiter", "Saturno", "Urano", "Neptuno"], answer: 1 },
  { q: "¿Aproximadamente cuántos años tomaría llegar a Marte viajando a velocidades actuales de sondas espaciales?", options: ["0.097 años", "0.53 años", "2.7 años", "6.3 años"], answer: 1 },
  { q: "¿Qué planeta es el más caliente del sistema solar, a pesar de no ser el más cercano al Sol?", options: ["Mercurio", "Marte", "Venus", "Júpiter"], answer: 2 },
  { q: "La densidad de Saturno es 6.9 × 10⁻¹ g/cm³. ¿Qué significa el exponente negativo?", options: ["El número es mayor a 10", "El número es menor a 1", "Es un número negativo", "No tiene significado"], answer: 1 },
  { q: "¿Cuál es la fórmula correcta para la densidad?", options: ["ρ = m / V", "ρ = V / m", "ρ = m × V", "ρ = m + V"], answer: 0 },
  { q: "¿Qué planeta tiene el eje de rotación más cercano a 0° (casi vertical)?", options: ["Tierra", "Mercurio", "Marte", "Saturno"], answer: 1 },
  { q: "¿Cuántos años terrestres le toma a Neptuno completar una órbita alrededor del Sol?", options: ["84 años", "165 años", "29.5 años", "248 años"], answer: 1 },
  { q: "¿Cuál es el planeta más lejano de la Tierra en distancia (mill. km)?", options: ["Saturno", "Urano", "Neptuno", "Júpiter"], answer: 2 },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// shuffle options within each question too, keeping track of correct answer
function shuffleQuestion(question) {
  const indices = question.options.map((_, i) => i);
  const shuffledIdx = shuffle(indices);
  const options = shuffledIdx.map((i) => question.options[i]);
  const answer = shuffledIdx.indexOf(question.answer);
  return { ...question, options, answer };
}

const styles = {
  root: {
    background: "#020810",
    minHeight: "100vh",
    fontFamily: "'Space Grotesk', sans-serif",
    color: "#e8f0fe",
    overflow: "hidden",
    position: "relative",
  },
  stars: { position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 },
  header: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    padding: "18px 40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "linear-gradient(180deg, rgba(2,8,16,0.97) 0%, rgba(2,8,16,0.85) 80%, transparent 100%)",
    flexWrap: "wrap",
    gap: "12px",
  },
  logo: { display: "flex", alignItems: "center", gap: "12px" },
  logoIcon: {
    width: 36, height: 36, borderRadius: "50%",
    background: "radial-gradient(circle at 35% 35%, #fff7aa, #FDB813 50%, #FF6B00)",
    boxShadow: "0 0 20px #FDB81388",
  },
  logoText: { fontSize: "19px", fontWeight: 700, letterSpacing: "0.06em", color: "#e8f0fe" },
  logoSub: { fontSize: "10px", color: "#4fc3f7", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace" },
  navGroup: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" },
  navBtn: {
    padding: "8px 16px", borderRadius: "20px", border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.05)", color: "#8899bb", fontSize: "12px", cursor: "pointer",
    letterSpacing: "0.08em", transition: "all 0.2s", fontFamily: "'Space Grotesk', sans-serif",
  },
  navBtnActive: { background: "rgba(79,195,247,0.15)", borderColor: "#4fc3f7", color: "#4fc3f7" },
  speedGroup: { display: "flex", gap: "6px", alignItems: "center", background: "rgba(255,255,255,0.03)", padding: "6px 10px", borderRadius: "20px", border: "1px solid rgba(255,255,255,0.08)" },
  speedLabel: { fontSize: "10px", color: "#5566aa", fontFamily: "'Space Mono', monospace", letterSpacing: "0.1em", marginRight: "4px" },
  speedBtn: {
    width: 30, height: 30, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.04)", color: "#8899bb", fontSize: "11px", cursor: "pointer",
    fontFamily: "'Space Mono', monospace", fontWeight: 700, transition: "all 0.15s",
  },
  speedBtnActive: { background: "rgba(255,212,102,0.18)", borderColor: "#ffd466", color: "#ffd466" },
  systemContainer: { position: "relative", width: "100%", height: "100vh", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" },
  orbitRing: { position: "absolute", borderRadius: "50%", border: "1px solid rgba(255,255,255,0.06)", top: "50%", left: "50%", transform: "translate(-50%, -50%)", pointerEvents: "none" },
  planetBody: { position: "relative", borderRadius: "50%", cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" },
  panel: {
    position: "fixed", right: 0, top: 0, bottom: 0, width: "400px",
    background: "rgba(2, 8, 20, 0.94)", backdropFilter: "blur(20px)",
    borderLeft: "1px solid rgba(79,195,247,0.15)", zIndex: 200, overflowY: "auto",
    transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
  },
  panelHidden: { transform: "translateX(100%)" },
  panelVisible: { transform: "translateX(0)" },
  panelHeader: { padding: "80px 32px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", position: "relative" },
  panelClose: {
    position: "absolute", top: "24px", right: "24px", width: 32, height: 32, borderRadius: "50%",
    border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)", color: "#fff",
    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
  },
  panelPlanetName: { fontSize: "34px", fontWeight: 700, marginBottom: "6px", letterSpacing: "-0.02em" },
  panelPlanetType: { fontSize: "11px", letterSpacing: "0.25em", color: "#4fc3f7", textTransform: "uppercase", fontFamily: "'Space Mono', monospace" },
  panelBody: { padding: "24px 32px" },
  panelInfo: { fontSize: "13px", lineHeight: "1.7", color: "#8899bb", marginBottom: "24px" },
  statGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "22px" },
  statCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "12px 14px" },
  statLabel: { fontSize: "9.5px", color: "#4fc3f7", letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", marginBottom: "5px" },
  statValue: { fontSize: "13px", fontWeight: 600, color: "#e8f0fe" },
  statFormula: { fontSize: "10.5px", color: "#5a6a8a", marginTop: "5px", fontFamily: "'Space Mono', monospace", fontStyle: "italic" },
  distanceSection: { background: "rgba(79,195,247,0.04)", border: "1px solid rgba(79,195,247,0.12)", borderRadius: "16px", padding: "18px", marginBottom: "18px" },
  distTitle: { fontSize: "10px", color: "#4fc3f7", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", marginBottom: "12px" },
  distRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" },
  distLabel: { fontSize: "12.5px", color: "#8899bb" },
  distValue: { fontSize: "13px", fontWeight: 600, color: "#e8f0fe" },
  travelSection: { background: "rgba(255,150,80,0.04)", border: "1px solid rgba(255,150,80,0.14)", borderRadius: "16px", padding: "18px", marginBottom: "18px" },
  axisSection: { background: "rgba(255,200,80,0.04)", border: "1px solid rgba(255,200,80,0.12)", borderRadius: "16px", padding: "18px", display: "flex", alignItems: "center", gap: "18px" },
  axisVisual: { flexShrink: 0, width: 56, height: 56, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" },
  axisText: { fontSize: "12.5px", color: "#8899bb", lineHeight: "1.6" },
  axisAngle: { fontSize: "20px", fontWeight: 700, color: "#ffd466", display: "block", marginBottom: "4px" },
  listContainer: { padding: "110px 40px 40px", maxWidth: "1000px", margin: "0 auto" },
  listTitle: { fontSize: "13px", letterSpacing: "0.3em", color: "#4fc3f7", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", marginBottom: "32px" },
  listGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" },
  listCard: { background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "20px", padding: "24px", cursor: "pointer", transition: "all 0.2s", display: "flex", gap: "16px", alignItems: "flex-start" },
  listCardHover: { background: "rgba(79,195,247,0.06)", transform: "translateY(-2px)" },
  listPlanetDot: { borderRadius: "50%", flexShrink: 0, marginTop: "4px" },
  listCardName: { fontSize: "20px", fontWeight: 600, marginBottom: "4px" },
  listCardSub: { fontSize: "11px", color: "#4fc3f7", letterSpacing: "0.15em", fontFamily: "'Space Mono', monospace", marginBottom: "12px", textTransform: "uppercase" },
  listCardInfo: { fontSize: "12px", color: "#5566aa", lineHeight: "1.6" },
  // Quiz styles
  quizContainer: { padding: "110px 24px 60px", maxWidth: "680px", margin: "0 auto" },
  quizCard: { background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "24px", padding: "36px", position: "relative" },
  quizProgress: { display: "flex", gap: "6px", marginBottom: "28px" },
  quizDot: { flex: 1, height: 4, borderRadius: "2px", background: "rgba(255,255,255,0.08)", transition: "background 0.3s" },
  quizDotDone: { background: "#4fc3f7" },
  quizQNum: { fontSize: "10px", color: "#4fc3f7", letterSpacing: "0.25em", fontFamily: "'Space Mono', monospace", marginBottom: "14px", textTransform: "uppercase" },
  quizQuestion: { fontSize: "20px", fontWeight: 600, marginBottom: "28px", lineHeight: "1.4" },
  quizOption: {
    display: "block", width: "100%", textAlign: "left", padding: "16px 18px", marginBottom: "10px",
    borderRadius: "14px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.02)",
    color: "#e8f0fe", fontSize: "14px", cursor: "pointer", transition: "all 0.15s", fontFamily: "'Space Grotesk', sans-serif",
  },
  quizOptionCorrect: { background: "rgba(80,220,140,0.12)", borderColor: "#50dc8c", color: "#50dc8c" },
  quizOptionWrong: { background: "rgba(255,90,90,0.12)", borderColor: "#ff5a5a", color: "#ff5a5a" },
  quizOptionDisabled: { opacity: 0.5, cursor: "default" },
  quizFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px" },
  quizScore: { fontSize: "12px", color: "#5566aa", fontFamily: "'Space Mono', monospace" },
  quizNextBtn: {
    padding: "10px 22px", borderRadius: "20px", border: "1px solid #4fc3f7", background: "rgba(79,195,247,0.12)",
    color: "#4fc3f7", fontSize: "13px", cursor: "pointer", fontWeight: 600, fontFamily: "'Space Grotesk', sans-serif",
  },
  quizResultTitle: { fontSize: "32px", fontWeight: 700, textAlign: "center", marginBottom: "10px" },
  quizResultSub: { fontSize: "14px", color: "#8899bb", textAlign: "center", marginBottom: "28px" },
  quizRestartBtn: {
    display: "block", margin: "0 auto", padding: "12px 28px", borderRadius: "24px", border: "1px solid #4fc3f7",
    background: "rgba(79,195,247,0.12)", color: "#4fc3f7", fontSize: "14px", cursor: "pointer", fontWeight: 600,
  },
};

function StarField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const stars = Array.from({ length: 300 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: Math.random() * 1.5,
      alpha: 0.2 + Math.random() * 0.8, speed: 0.0002 + Math.random() * 0.001, phase: Math.random() * Math.PI * 2,
    }));
    let frame;
    const draw = (t) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((s) => {
        const a = s.alpha * (0.6 + 0.4 * Math.sin(t * s.speed * 1000 + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,220,255,${a})`;
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={canvasRef} style={{ ...styles.stars, width: "100%", height: "100%" }} />;
}

function AxisVisual({ tilt, color, size = 56 }) {
  const rad = (tilt * Math.PI) / 180;
  const cx = size / 2, cy = size / 2, r = size * 0.38;
  const x1 = cx + r * Math.sin(rad), y1 = cy - r * Math.cos(rad);
  const x2 = cx - r * Math.sin(rad), y2 = cy + r * Math.cos(rad);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color + "33"} strokeWidth="1.5" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffd466" strokeWidth="2" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r * 0.55} fill={color + "22"} stroke={color + "44"} strokeWidth="1" />
      <circle cx={cx} cy={cy} r="3" fill={color} />
    </svg>
  );
}

function SaturnRings({ size, color }) {
  const w = size * 2.8, h = size * 0.55;
  return (
    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: w, height: h, pointerEvents: "none", zIndex: 2 }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.48} ry={h * 0.38} fill="none" stroke={color + "55"} strokeWidth="8" />
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.42} ry={h * 0.32} fill="none" stroke={color + "33"} strokeWidth="5" />
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.36} ry={h * 0.26} fill="none" stroke={color + "22"} strokeWidth="3" />
      </svg>
    </div>
  );
}

function UranusRings({ size }) {
  const w = size * 0.55, h = size * 2.4;
  return (
    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: w, height: h, pointerEvents: "none", zIndex: 2 }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.38} ry={h * 0.46} fill="none" stroke="#7de8e877" strokeWidth="4" />
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.28} ry={h * 0.38} fill="none" stroke="#7de8e844" strokeWidth="2.5" />
      </svg>
    </div>
  );
}

function JupiterBands({ size }) {
  const bands = ["#e8c07044", "#7a4a1044", "#c88b3a44", "#5c300044", "#d4a85544"];
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", pointerEvents: "none", zIndex: 1 }}>
      {bands.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, height: `${100 / bands.length}%`, top: `${(i * 100) / bands.length}%`, background: c, mixBlendMode: "overlay" }} />
      ))}
      <div style={{ position: "absolute", width: size * 0.25, height: size * 0.14, background: "radial-gradient(ellipse, #cc440088 0%, transparent 80%)", borderRadius: "50%", left: "60%", top: "55%" }} />
    </div>
  );
}

function AnimatedPlanet({ planet, onClick, isSelected, scale = 1, speedMultiplier = 1 }) {
  const angleRef = useRef(Math.random() * 360);
  const frameRef = useRef(null);
  const [angle, setAngle] = useState(angleRef.current);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (planet.orbitRadius === 0) return;
    let last = null;
    const step = (ts) => {
      if (last === null) last = ts;
      const dt = ts - last;
      last = ts;
      angleRef.current = (angleRef.current + (planet.orbitSpeed * speedMultiplier * dt) / 5000) % 360;
      setAngle(angleRef.current);
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRef.current);
  }, [planet.orbitSpeed, planet.orbitRadius, speedMultiplier]);

  const s = planet.size * scale;
  const glowSize = hovered || isSelected ? s * 0.7 : s * 0.4;
  const glowOpacity = hovered || isSelected ? 0.6 : 0.25;
  const rad = (angle * Math.PI) / 180;
  const x = planet.orbitRadius * scale * Math.cos(rad);
  const y = planet.orbitRadius * scale * Math.sin(rad) * 0.42;
  const wrapStyle = { position: planet.orbitRadius === 0 ? "relative" : "absolute", ...(planet.orbitRadius !== 0 && { left: x, top: y }) };

  return (
    <div style={wrapStyle}>
      <div
        style={{
          ...styles.planetBody, width: s, height: s, background: planet.texture,
          boxShadow: `0 0 ${glowSize}px ${glowSize / 2}px ${planet.glow}${Math.round(glowOpacity * 255).toString(16).padStart(2, "0")}, inset -${s * 0.15}px -${s * 0.1}px ${s * 0.3}px rgba(0,0,0,0.6), inset ${s * 0.08}px ${s * 0.05}px ${s * 0.15}px rgba(255,255,255,0.15)`,
          transform: hovered ? "scale(1.12)" : "scale(1)", position: "relative",
        }}
        onClick={() => onClick(planet)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {planet.id === "jupiter" && <JupiterBands size={s} />}
        {planet.id === "saturno" && <SaturnRings size={s} color={planet.color} />}
        {planet.id === "urano" && <UranusRings size={s} />}
        <svg style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 3 }} width={s} height={s}>
          {(() => {
            const trad = (planet.tilt * Math.PI) / 180;
            const cx = s / 2, cy = s / 2, r = s * 0.52;
            return <line x1={cx + r * Math.sin(trad)} y1={cy - r * Math.cos(trad)} x2={cx - r * Math.sin(trad)} y2={cy + r * Math.cos(trad)} stroke="rgba(255,210,80,0.7)" strokeWidth="1.5" strokeLinecap="round" />;
          })()}
        </svg>
        <div style={{
          position: "absolute", bottom: -(s < 20 ? 18 : 22), left: "50%", transform: "translateX(-50%)",
          fontSize: s < 20 ? "9px" : "11px", color: hovered || isSelected ? "#e8f0fe" : "#5566aa",
          whiteSpace: "nowrap", fontFamily: "'Space Mono', monospace", letterSpacing: "0.1em",
          textTransform: "uppercase", transition: "color 0.2s", pointerEvents: "none",
        }}>
          {planet.name}
        </div>
      </div>
    </div>
  );
}

function PlanetPanel({ planet, onClose }) {
  const visible = !!planet;
  if (!planet) planet = PLANETS[3];
  return (
    <div style={{ ...styles.panel, ...(visible ? styles.panelVisible : styles.panelHidden) }}>
      <div style={{ ...styles.panelHeader, borderColor: planet.color + "22" }}>
        <button style={styles.panelClose} onClick={onClose}>✕</button>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: planet.texture, boxShadow: `0 0 24px ${planet.glow}88`, flexShrink: 0 }} />
          <div>
            <div style={{ ...styles.panelPlanetName, color: planet.color }}>{planet.name}</div>
            <div style={styles.panelPlanetType}>{planet.orbitRadius === 0 ? "Estrella — Sistema Solar" : `Planeta — ${planet.moons} luna${planet.moons !== 1 ? "s" : ""}`}</div>
          </div>
        </div>
      </div>

      <div style={styles.panelBody}>
        <p style={styles.panelInfo}>{planet.info}</p>

        {planet.orbitRadius > 0 && (
          <div style={styles.distanceSection}>
            <div style={styles.distTitle}>Distancias</div>
            <div style={styles.distRow}>
              <span style={styles.distLabel}>Al Sol</span>
              <span style={styles.distValue}>{toSci(planet.distanceSunKm)} km</span>
            </div>
            <div style={{ ...styles.distRow, borderBottom: "none" }}>
              <span style={styles.distLabel}>A la Tierra</span>
              <span style={styles.distValue}>{planet.id === "tierra" ? "0 km" : `${toSci(planet.distanceEarthKm)} km`}</span>
            </div>
            <div style={{ ...styles.statFormula, marginTop: "10px" }}>d = √[(x₂-x₁)² + (y₂-y₁)²]</div>
          </div>
        )}

        {planet.travelYears > 0 && (
          <div style={styles.travelSection}>
            <div style={{ ...styles.distTitle, color: "#ff9650" }}>Tiempo de viaje desde la Tierra</div>
            <div style={{ ...styles.distRow, borderBottom: "none" }}>
              <span style={styles.distLabel}>A velocidad de sonda espacial</span>
              <span style={{ ...styles.distValue, color: "#ff9650" }}>≈ {toSci(planet.travelYears)} años</span>
            </div>
            <div style={styles.statFormula}>t = d / v (distancia ÷ velocidad de la nave)</div>
          </div>
        )}

        <div style={styles.statGrid}>
          {planet.facts.map((f, i) => (
            <div key={i} style={{ ...styles.statCard, gridColumn: i === planet.facts.length - 1 && planet.facts.length % 2 !== 0 ? "span 2" : "span 1" }}>
              <div style={styles.statLabel}>{f.label}</div>
              <div style={styles.statValue}>{f.value}</div>
              {f.formula && f.formula !== "—" && <div style={styles.statFormula}>{f.formula}</div>}
            </div>
          ))}
        </div>

        <div style={styles.axisSection}>
          <div style={styles.axisVisual}><AxisVisual tilt={planet.tilt} color={planet.color} size={56} /></div>
          <div style={styles.axisText}>
            <span style={styles.axisAngle}>{toSci(planet.tilt)}°</span>
            Inclinación del eje axial.
            {planet.tilt > 90 ? " ¡Este planeta está casi volcado!" : planet.tilt > 20 ? " Una inclinación notable que crea estaciones marcadas." : " Eje casi perfectamente vertical."}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Quiz Component ----------
function Quiz() {
  const [questions, setQuestions] = useState(() => shuffle(QUIZ_BASE).map(shuffleQuestion));
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const restart = () => {
    setQuestions(shuffle(QUIZ_BASE).map(shuffleQuestion));
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === questions[current].answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (current + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrent((c) => c + 1);
      setSelected(null);
    }
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div style={styles.quizContainer}>
        <div style={styles.quizCard}>
          <div style={styles.quizResultTitle}>{pct}%</div>
          <div style={styles.quizResultSub}>Respondiste correctamente {score} de {questions.length} preguntas</div>
          <button style={styles.quizRestartBtn} onClick={restart}>Reintentar quiz</button>
        </div>
      </div>
    );
  }

  const q = questions[current];

  return (
    <div style={styles.quizContainer}>
      <div style={styles.quizCard}>
        <div style={styles.quizProgress}>
          {questions.map((_, i) => (
            <div key={i} style={{ ...styles.quizDot, ...(i <= current ? styles.quizDotDone : {}) }} />
          ))}
        </div>
        <div style={styles.quizQNum}>Pregunta {current + 1} de {questions.length}</div>
        <div style={styles.quizQuestion}>{q.q}</div>
        {q.options.map((opt, i) => {
          let extraStyle = {};
          if (selected !== null) {
            if (i === q.answer) extraStyle = styles.quizOptionCorrect;
            else if (i === selected) extraStyle = styles.quizOptionWrong;
            else extraStyle = styles.quizOptionDisabled;
          }
          return (
            <button key={i} style={{ ...styles.quizOption, ...extraStyle }} onClick={() => handleSelect(i)}>
              {opt}
            </button>
          );
        })}
        <div style={styles.quizFooter}>
          <span style={styles.quizScore}>Puntaje: {score}/{questions.length}</span>
          {selected !== null && (
            <button style={styles.quizNextBtn} onClick={next}>
              {current + 1 >= questions.length ? "Ver resultado" : "Siguiente →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- Main App ----------
export default function Solarity() {
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("system");
  const [hoveredCard, setHoveredCard] = useState(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const scale = 0.72;
  const speeds = [0.5, 1, 3, 8];

  return (
    <>
      <style>{`
        ${FONT}
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #020810; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(79,195,247,0.3); border-radius: 2px; }
      `}</style>

      <div style={styles.root}>
        <StarField />

        <div style={styles.header}>
          <div style={styles.logo}>
            <div style={styles.logoIcon} />
            <div>
              <div style={styles.logoText}>Solarity</div>
              <div style={styles.logoSub}>Explorador Interactivo</div>
            </div>
          </div>

          <div style={styles.navGroup}>
            {view === "system" && (
              <div style={styles.speedGroup}>
                <span style={styles.speedLabel}>Velocidad</span>
                {speeds.map((s) => (
                  <button
                    key={s}
                    style={{ ...styles.speedBtn, ...(speedMultiplier === s ? styles.speedBtnActive : {}) }}
                    onClick={() => setSpeedMultiplier(s)}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            )}
            {[["system", "Vista Orbital"], ["list", "Catálogo"], ["quiz", "Quiz"]].map(([v, label]) => (
              <button key={v} style={{ ...styles.navBtn, ...(view === v ? styles.navBtnActive : {}) }} onClick={() => setView(v)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {view === "system" && (
          <div style={styles.systemContainer}>
            <div style={{ position: "relative" }}>
              {PLANETS.filter((p) => p.orbitRadius > 0).map((p) => (
                <div key={p.id + "-orbit"} style={{ ...styles.orbitRing, width: p.orbitRadius * scale * 2, height: p.orbitRadius * scale * 2 * 0.42 }} />
              ))}

              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 10 }}>
                <AnimatedPlanet planet={PLANETS[0]} onClick={setSelected} isSelected={selected?.id === PLANETS[0].id} scale={scale} speedMultiplier={speedMultiplier} />
              </div>

              {PLANETS.slice(1).map((p) => (
                <div key={p.id} style={{ position: "absolute", top: "50%", left: "50%", width: 0, height: 0, zIndex: 5 }}>
                  <AnimatedPlanet planet={p} onClick={setSelected} isSelected={selected?.id === p.id} scale={scale} speedMultiplier={speedMultiplier} />
                </div>
              ))}
            </div>

            <div style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", fontSize: "11px", color: "#334466", letterSpacing: "0.2em", fontFamily: "'Space Mono', monospace", textTransform: "uppercase" }}>
              Presiona cualquier planeta para explorar
            </div>
          </div>
        )}

        {view === "list" && (
          <div style={styles.listContainer}>
            <div style={styles.listTitle}>— {PLANETS.length} cuerpos celestes —</div>
            <div style={styles.listGrid}>
              {PLANETS.map((p) => (
                <div
                  key={p.id}
                  style={{ ...styles.listCard, ...(hoveredCard === p.id ? styles.listCardHover : {}), borderColor: hoveredCard === p.id ? p.color + "44" : "rgba(255,255,255,0.06)" }}
                  onClick={() => { setSelected(p); setView("system"); }}
                  onMouseEnter={() => setHoveredCard(p.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div style={{ ...styles.listPlanetDot, width: Math.max(20, Math.min(40, p.size * 0.7)), height: Math.max(20, Math.min(40, p.size * 0.7)), background: p.texture, boxShadow: `0 0 12px ${p.glow}66` }} />
                  <div>
                    <div style={{ ...styles.listCardName, color: hoveredCard === p.id ? p.color : "#e8f0fe" }}>{p.name}</div>
                    <div style={styles.listCardSub}>
                      {p.moons > 0 ? `${p.moons} luna${p.moons !== 1 ? "s" : ""}` : p.orbitRadius === 0 ? "Estrella" : "Sin lunas"}
                      {p.orbitRadius > 0 ? ` · ${toSci(p.tilt)}° inclinación` : ""}
                    </div>
                    <div style={styles.listCardInfo}>{p.info.substring(0, 100)}…</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "quiz" && <Quiz key="quiz-instance" />}

        <PlanetPanel planet={selected} onClose={() => setSelected(null)} />
      </div>
    </>
  );
}
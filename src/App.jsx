import React, {
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
  useMemo,
} from "react";
import { jsPDF } from "jspdf";
import {
  Sparkles,
  Database,
  Cpu,
  Layers,
  ArrowUpRight,
  ArrowDown,
  Check,
  Copy,
  Terminal,
  GraduationCap,
  Mail,
  GitBranch,
  Globe,
  ChevronDown,
  FileDown,
  Sun,
  Moon,
  X,
  Users,
  RotateCcw,
  CornerDownLeft,
  Lock,
} from "lucide-react";
import avatarLogo from "./assets/Logo.png";

const clamp01 = (val) => Math.min(Math.max(val, 0), 1);

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const SUBTLE_FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#F5F5F7"/><circle cx="32" cy="32" r="24" fill="#FFFFFF" stroke="#E4E4E7" stroke-width="2"/><text x="32" y="38.5" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif" font-size="20" font-weight="700" letter-spacing="-0.04em" fill="#0B0B0C">MR</text><circle cx="46" cy="18" r="3.2" fill="#2563EB"/></svg>`;

const BRAND_URLS = {
  provinzial: "https://www.provinzial.de/suedwest/",
  vodafone: "https://www.vodafone.de/business",
  controlexpert: "https://www.controlexpert.com",
};

const BRAND_THEME = {
  provinzial: {
    color: "#007A6E",
  },
  vodafone: {
    color: "#E60000",
  },
  controlexpert: {
    color: "#2563EB",
  },
};

const DEFAULT_CARD_ORDER = [
  "ai-products",
  "agile-team",
  "pipelines",
  "end-to-end",
];

const CARD_META = {
  "ai-products": {
    shortName: "AI Produkte",
    title: "Datenprodukte & AI-Lösungen, die im Alltag helfen",
  },
  "agile-team": {
    shortName: "Agile",
    title: "Gemeinsam im Team & agil zum Ziel",
  },
  pipelines: {
    shortName: "Automatisierung",
    title: "Klare Abläufe & saubere Automatisierung",
  },
  "end-to-end": {
    shortName: "End2End",
    title: "Vom Datenmodell bis in den produktiven Betrieb",
  },
};

/* Farbvarianten ausschließlich für die aktive Leading Card */
const CARD_GRADIENT_TINTS = {
  none: {
    id: "none",
    label: "Weiß",
    prompt: "Setze die Farbe der Leading Card auf Weiß zurück.",
    style: null,
  },
  liquid: {
    id: "liquid",
    label: "Liquid",
    prompt: "Färbe die Leading Card im Liquid-Stil ein.",
    style: {
      backgroundColor: "#EEF6FF",
      backgroundImage:
        "radial-gradient(circle at 15% 15%, rgba(255,255,255,0.96) 0%, rgba(219,234,254,0.85) 45%, rgba(147,197,253,0.58) 100%)",
      borderColor: "rgba(37, 99, 235, 0.38)",
    },
  },
  silk: {
    id: "silk",
    label: "Silk",
    prompt: "Färbe die Leading Card im Silk-Stil ein.",
    style: {
      backgroundColor: "#F4F6FA",
      backgroundImage:
        "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(226,232,240,0.86) 52%, rgba(203,213,225,0.68) 100%)",
      borderColor: "rgba(100, 116, 139, 0.36)",
    },
  },
  gradient: {
    id: "gradient",
    label: "Gradient",
    prompt: "Färbe die Leading Card mit einem leicht lila Gradient ein.",
    style: {
      backgroundColor: "#F6F3FF",
      backgroundImage:
        "linear-gradient(140deg, rgba(250,248,255,0.98) 0%, rgba(237,233,254,0.86) 52%, rgba(216,180,254,0.52) 100%)",
      borderColor: "rgba(124, 58, 237, 0.36)",
    },
  },
};

const AGENT_PRESETS = [
  {
    id: "ai-first",
    buttonLabel: "AI Produkte zuerst",
    prompt: "Setze AI Produkte als Leading Card an Position 1.",
    order: ["ai-products", "agile-team", "pipelines", "end-to-end"],
    steps: [
      "Lese Design-Graphen aus #motivation (4 Motivation-Cards)",
      "Leading Card -> AI Produkte (ohne automatischen Farbwechsel)",
      "Untere Karte über volle Breite im Grid synchronisiert",
    ],
  },
  {
    id: "team-first",
    buttonLabel: "Agile zuerst",
    prompt: "Stelle Agile als Leading Card an Position 1.",
    order: ["agile-team", "ai-products", "pipelines", "end-to-end"],
    steps: [
      "Verschiebe 'Gemeinsam im Team & agil zum Ziel' als Leading Card an Position 1",
      "Passe Grid-Reihenfolge flüssig auf den Viewport an",
      "Aktuelle Leading-Card-Farbe bleibt unverändert erhalten",
    ],
  },
  {
    id: "pipelines-first",
    buttonLabel: "Automatisierung zuerst",
    prompt: "Setze Automatisierung als Leading Card an Position 1.",
    order: ["pipelines", "ai-products", "agile-team", "end-to-end"],
    steps: [
      "Verschiebe 'Klare Abläufe & saubere Automatisierung' als Leading Card an Position 1",
      "Ordne verbleibende Karten im 12-Spalten-Grid an",
      "Aktuelle Leading-Card-Farbe bleibt unverändert erhalten",
    ],
  },
  {
    id: "end-to-end-first",
    buttonLabel: "End2End zuerst",
    prompt: "Hebe die End2End-Karte als Leading Card an Position 1 hervor.",
    order: ["end-to-end", "ai-products", "agile-team", "pipelines"],
    steps: [
      "Setze 'Vom Datenmodell bis in den produktiven Betrieb' als Leading Card",
      "Untere Karte über volle Breite ausgerichtet",
      "Aktuelle Leading-Card-Farbe bleibt unverändert erhalten",
    ],
  },
];

const COMPANY_GROUPS = [
  {
    id: "provinzial",
    brand: "provinzial",
    company: "Provinzial Versicherung AG",
    industry: "Versicherung",
    period: "01.05.2025 – heute",
    roles: [
      {
        title: "Data Engineer · IT-DWH",
        period: "Ab 01.06.2026",
        bullets: [
          "Entwicklung und Betrieb skalierbarer Datenprodukte, Pipelines und Datenarchitekturen im IT-DWH als Fundament für Analytik und AI-Anwendungen",
          "AI Engineering mit OpenCode sowie Etablierung von Agentic-Development-Workflows für beschleunigte, qualitätsgesicherte Delivery im Projekt",
          "Berufsbegleitend ab 01.09.2026 M. Sc. AI und Business Analytics an der FOM",
        ],
      },
      {
        title: "Data-Analyst Customer Data & Analytics",
        period: "01.05.2025 – 30.05.2026",
        bullets: [
          "Stark PySpark-getriebene Entwicklung von Datenprodukten auf Azure Synapse – unter anderem Aufbau eines Selektionsframeworks für Kundenselektionen",
          "Rund sechs Monate (bis zum 01.04.2026) als Interim-PO für das Data-Team zur Steuerung und Priorisierung von Anforderungen",
        ],
      },
    ],
  },
  {
    id: "vodafone",
    brand: "vodafone",
    company: "Vodafone GmbH",
    industry: "Telekommunikation",
    period: "Nov 2022 – Mär 2025",
    roles: [
      {
        title: "Backend / Data Integration Firmenkunden",
        period: "Nov 2022 – Mär 2025",
        bullets: [
          "Entwicklung und Datenintegration für das Vodafone Firmenkundenportal sowie den Blog und über 200 Business-Websites",
          "Aufbau von Node.js-Microservices für Vertragsdaten und Ausbau der CI/CD-Automatisierung in Git-Pipelines",
        ],
      },
    ],
  },
  {
    id: "controlexpert",
    brand: "controlexpert",
    company: "ControlExpert GmbH",
    industry: "InsurTech & Automotive",
    period: "Jul 2012 – Aug 2022",
    roles: [
      {
        title: "Softwareentwickler Versicherungsbranche",
        period: "Jul 2019 – Aug 2022",
        bullets: [
          "Entwicklung einer Webapplikation zur digitalen Schadenaufnahme (React.js im Frontend & .NET C# im Backend)",
          "Agile Arbeitsweise nach Kanban & Design Thinking, abgesichert durch automatisierte Tests mit Jest & Cypress",
          "Bis Februar 2021 in Teilzeit neben dem Studium, danach in Vollzeit",
        ],
      },
      {
        title: "BI-Specialist Versicherungsprozesse",
        period: "Okt 2017 – Jun 2019 · Teilzeit",
        bullets: [
          "Entwicklung eines Data Warehouse für verlässliche Auswertungen",
          "SQL-Reporting & Visualisierung in Tableau sowie Stakeholder-Abstimmung zu relevanten KPIs",
        ],
      },
      {
        title: "Business-Analyst Versicherungsprozesse",
        period: "Okt 2016 – Sep 2017",
        bullets: [
          "Digitalisierung von Versicherungsprozessen & Prozessautomatisierung mit IBM BPM",
          "Product Management für eine interne Kalkulationsanwendung im Scrum-Prozess",
        ],
      },
      {
        title: "Data-Specialist Automobil",
        period: "Jul 2012 – Sep 2016",
        bullets: [
          "Erhebung, Abfrage & Pflege von Herstellerdaten",
          "Intensive Arbeit mit MS-Office & relationalen Datenbanken",
        ],
      },
    ],
  },
];

const CORE_SKILL_PILLS = [
  {
    label: "Python",
    enLabel: "Python",
    role: "Data & ETL Scripting",
    projects:
      "Datenaufbereitung, Automatisierung & Spark-Pipelines bei Provinzial (IT-DWH & Customer Data).",
  },
  {
    label: "PySpark / Spark",
    enLabel: "PySpark / Apache Spark",
    role: "Verteilte Datenverarbeitung",
    projects:
      "Aufbau von Datenprodukten und Selektionsframework für Kundenselektionen auf großen Datenbeständen bei Provinzial.",
  },
  {
    label: "Azure & Synapse",
    enLabel: "Azure & Synapse Analytics",
    role: "Cloud Data Plattform",
    projects:
      "Datenprodukte, Pipelines und IT-DWH-Architektur im Azure-Synapse-Umfeld bei Provinzial.",
  },
  {
    label: "SQL",
    enLabel: "SQL & Data Modeling",
    role: "Abfragen & Modellierung",
    projects:
      "Data-Warehouse-Aufbau, KPI-Reporting und relationale Datenabfragen bei ControlExpert & Provinzial.",
  },
  {
    label: "React.js & Next.js",
    enLabel: "React.js & Next.js",
    role: "Web & UI Engineering",
    projects:
      "Digitale Schadenaufnahme (EasyClaim) bei ControlExpert sowie Business-Websites & Blog bei Vodafone.",
  },
  {
    label: ".NET C#",
    enLabel: ".NET / C#",
    role: "Backend-Services",
    projects:
      "Backend-Logik und Services für die digitale Schadenaufnahme bei ControlExpert.",
  },
  {
    label: "Node.js",
    enLabel: "Node.js",
    role: "API & Microservices",
    projects:
      "Microservices für Vertragsdaten und Firmenkunden-Integration bei Vodafone.",
  },
  {
    label: "Jest, Vitest & Cypress",
    enLabel: "Jest, Vitest & Cypress",
    role: "Qualitätssicherung & Tests",
    projects:
      "Unit- und End-to-End-Tests zur Absicherung der Codequalität im agilen Umfeld bei ControlExpert.",
  },
  {
    label: "Git, Docker & CI/CD",
    enLabel: "Git, Docker & CI/CD",
    role: "Delivery & Automatisierung",
    projects:
      "Containerisierung sowie Ausbau der CI/CD-Automatisierung in Git-Pipelines bei Vodafone.",
  },
  {
    label: "Tableau & Power-BI",
    enLabel: "Tableau & Power BI",
    role: "BI & Visualisierung",
    projects:
      "KPI-Visualisierung und Stakeholder-Reporting auf Basis von Data-Warehouse-Daten.",
  },
];

const CV_POSITIONS = [
  {
    id: "provinzial-data-ai",
    track: "data-ai",
    de: {
      company: "Provinzial Versicherung AG",
      period: "Ab 01.06.2026",
      role: "Data Engineer & AI Engineer · IT-DWH",
      summary:
        "Aufbau und Betrieb skalierbarer Datenprodukte, Pipelines und Datenarchitekturen im IT-DWH für Analytik und AI-Anwendungen sowie AI Engineering mit OpenCode und Agentic-Development-Workflows für beschleunigte, qualitätsgesicherte Delivery im Projekt.",
    },
    en: {
      company: "Provinzial Versicherung AG",
      period: "Since Jun 2026",
      role: "Data Engineer & AI Engineer · Enterprise DWH",
      summary:
        "Architected and operated scalable data products, pipelines, and DWH foundations supporting analytics and applied AI workloads, driving AI engineering with OpenCode and agentic development workflows for reliable delivery.",
    },
  },
  {
    id: "provinzial-customer-data",
    track: "data-ai",
    de: {
      company: "Provinzial Versicherung AG",
      period: "01.05.2025 – 30.05.2026",
      role: "Data-Analyst Customer Data & Analytics",
      summary:
        "Entwicklung PySpark-basierter Datenprodukte auf Azure Synapse inklusive eines Selektionsframeworks für Kundenselektionen sowie ca. sechs Monate (bis 01.04.2026) als Interim Product Owner für das Data-Team zur Steuerung und Priorisierung von Anforderungen.",
    },
    en: {
      company: "Provinzial Versicherung AG",
      period: "May 2025 – May 2026",
      role: "Data Analyst · Customer Data & Analytics",
      summary:
        "Built PySpark data products on Azure Synapse including a customer selection framework, while serving as Interim Product Owner for the data team for roughly six months (until Apr 2026) to align priorities and stakeholders.",
    },
  },
  {
    id: "vodafone-integration",
    track: "fullstack-data",
    de: {
      company: "Vodafone GmbH",
      period: "Nov 2022 – Mär 2025",
      role: "Backend / Data Integration Firmenkunden",
      summary:
        "Entwicklung und Datenintegration für das Firmenkundenportal, den Blog sowie über 200 Business-Websites, inklusive Microservices für Vertragsdaten in Node.js und Ausbau der CI/CD-Automatisierung in Git-Pipelines.",
    },
    en: {
      company: "Vodafone GmbH",
      period: "Nov 2022 – Mar 2025",
      role: "Backend & Data Integration Engineer · Enterprise B2B",
      summary:
        "Developed and integrated data flows for the enterprise customer portal, blog, and 200+ business web properties, implementing Node.js contract-data microservices and strengthening CI/CD automation across Git pipelines.",
    },
  },
  {
    id: "controlexpert-dev",
    track: "fullstack-data",
    de: {
      company: "ControlExpert GmbH",
      period: "Jul 2019 – Aug 2022",
      role: "Softwareentwickler Versicherungsbranche",
      summary:
        "Entwicklung einer Webapplikation zur digitalen Schadenaufnahme mit React.js im Frontend und .NET C# im Backend im agilen Kanban- und Design-Thinking-Umfeld mit automatisierten Tests in Jest und Cypress.",
    },
    en: {
      company: "ControlExpert GmbH",
      period: "Jul 2019 – Aug 2022",
      role: "Software Engineer · Insurance & Claims",
      summary:
        "Built a digital claims-intake web application with React.js on the frontend and .NET C# on the backend, collaborating in Kanban and Design Thinking workflows backed by automated Jest and Cypress tests.",
    },
  },
  {
    id: "controlexpert-bi-data",
    track: "data-ai",
    de: {
      company: "ControlExpert GmbH",
      period: "Jul 2012 – Jun 2019",
      role: "BI-Specialist · Business-Analyst · Data-Specialist",
      summary:
        "Aufbau eines Data Warehouse mit SQL-Reporting und KPI-Visualisierung in Tableau sowie Prozessautomatisierung mit IBM BPM, Product Management einer Kalkulationsanwendung in Scrum und Herstellerdatenpflege.",
    },
    en: {
      company: "ControlExpert GmbH",
      period: "Jul 2012 – Jun 2019",
      role: "BI Specialist · Business Analyst · Data Specialist",
      summary:
        "Developed a data warehouse with SQL reporting and Tableau KPI dashboards, alongside IBM BPM process automation, Scrum product management for a calculation application, and automotive data curation.",
    },
  },
];

const DARK_BLUE_SILK_BACKGROUND = `
  radial-gradient(ellipse 75% 65% at 18% 22%, rgba(49, 86, 152, 0.56) 0%, rgba(24, 43, 84, 0.24) 55%, transparent 82%),
  radial-gradient(ellipse 70% 60% at 85% 24%, rgba(116, 132, 166, 0.34) 0%, rgba(56, 78, 122, 0.14) 58%, transparent 85%),
  radial-gradient(ellipse 80% 70% at 55% 88%, rgba(29, 53, 102, 0.48) 0%, rgba(7, 10, 18, 0.92) 75%),
  linear-gradient(155deg, #101A30 0%, #080C16 48%, #15223D 100%)
`;

const MONOCHROME_CONTACT_BACKGROUND = `
  radial-gradient(ellipse 75% 60% at 50% 20%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 55%, transparent 80%),
  linear-gradient(180deg, #070708 0%, #0D0D0F 55%, #060607 100%)
`;

/* DIRECT PDF GENERATOR (JSPDF) */
const downloadCvPdfDirect = ({
  isEn,
  isDarkPdf,
  summaryText,
  displaySkills,
  filteredPositions,
  trimmedNote,
  fileName,
}) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 18;
  const contentW = pageW - marginX * 2;

  const palette = isDarkPdf
    ? {
        bg: [13, 15, 20],
        name: [248, 250, 252],
        subtitle: [226, 232, 240],
        meta: [148, 163, 184],
        heading: [203, 213, 225],
        role: [226, 232, 240],
        body: [216, 222, 233],
        muted: [148, 163, 184],
        rule: [56, 65, 92],
        accentBar: [148, 163, 184],
      }
    : {
        bg: [255, 255, 255],
        name: [24, 24, 27],
        subtitle: [39, 39, 42],
        meta: [113, 113, 122],
        heading: [82, 82, 91],
        role: [39, 39, 42],
        body: [82, 82, 91],
        muted: [113, 113, 122],
        rule: [212, 212, 216],
        accentBar: null,
      };

  const paintPageBackground = () => {
    doc.setFillColor(...palette.bg);
    doc.rect(0, 0, pageW, pageH, "F");
    if (isDarkPdf && palette.accentBar) {
      doc.setFillColor(...palette.accentBar);
      doc.rect(0, 0, pageW, 2.2, "F");
    }
  };

  paintPageBackground();

  let y = 21;

  const ensureSpace = (neededMm) => {
    if (y + neededMm > pageH - 18) {
      doc.addPage();
      paintPageBackground();
      y = 21;
    }
  };

  const drawHorizontalRule = (afterGap = 6.5) => {
    doc.setDrawColor(...palette.rule);
    doc.setLineWidth(0.35);
    doc.line(marginX, y, pageW - marginX, y);
    y += afterGap;
  };

  const drawSectionLabel = (label) => {
    ensureSpace(13);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.setCharSpace(0.4);
    doc.setTextColor(...palette.heading);
    doc.text(label.toUpperCase(), marginX, y);
    doc.setCharSpace(0);
    y += 5.2;
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(...palette.name);
  doc.text("Malte Reppke", marginX, y);
  y += 7;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...palette.subtitle);
  doc.text("Data Engineer & AI Engineer", marginX, y);
  y += 4.6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.4);
  doc.setTextColor(...palette.meta);
  doc.text(
    `malte_reppke@web.de · github.com/malte-reppke · ${
      isEn ? "Germany" : "Deutschland"
    }`,
    marginX,
    y,
  );
  y += 6.5;
  drawHorizontalRule(7);

  drawSectionLabel(isEn ? "Executive Profile" : "Profil");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(...palette.body);
  const profileLines = doc.splitTextToSize(summaryText || "", contentW);
  ensureSpace(profileLines.length * 4.4 + 9);
  doc.text(profileLines, marginX, y, { lineHeightFactor: 1.35 });
  y += profileLines.length * 4.5 + 5.5;
  drawHorizontalRule(7);

  drawSectionLabel(isEn ? "Core Competencies" : "Kernkompetenzen");
  const skillsList = displaySkills.length > 0 ? displaySkills : ["-"];
  const colCount = 3;
  const colWidth = contentW / colCount;
  const rowCount = Math.ceil(skillsList.length / colCount);
  ensureSpace(rowCount * 5.2 + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...palette.body);

  for (let r = 0; r < rowCount; r += 1) {
    for (let c = 0; c < colCount; c += 1) {
      const skill = skillsList[r * colCount + c];
      if (!skill) continue;
      const x = marginX + c * colWidth;
      const rowY = y + r * 5.2;
      doc.text(String(skill), x, rowY);
    }
  }
  y += rowCount * 5.2 + 5;
  drawHorizontalRule(7);

  drawSectionLabel(isEn ? "Professional Experience" : "Berufserfahrung");

  if (filteredPositions.length === 0) {
    ensureSpace(8);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...palette.muted);
    doc.text(
      isEn ? "No positions selected." : "Keine Stationen ausgewählt.",
      marginX,
      y,
    );
    y += 7;
  } else {
    filteredPositions.forEach((pos, idx) => {
      const descLines = doc.splitTextToSize(pos.summary || "", contentW);
      const estHeight = 11 + descLines.length * 4.4 + 4;
      ensureSpace(estHeight);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.8);
      doc.setTextColor(...palette.name);
      doc.text(pos.company || "", marginX, y);

      if (pos.period) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.4);
        doc.setTextColor(...palette.muted);
        doc.text(pos.period, pageW - marginX, y, { align: "right" });
      }
      y += 4.4;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.9);
      doc.setTextColor(...palette.role);
      doc.text(pos.role || "", marginX, y);
      y += 4.6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...palette.body);
      doc.text(descLines, marginX, y, { lineHeightFactor: 1.35 });
      y +=
        descLines.length * 4.35 +
        (idx < filteredPositions.length - 1 ? 4.5 : 2);
    });
  }

  y += 2;
  drawHorizontalRule(7.5);

  const hasNote = Boolean(trimmedNote);
  ensureSpace(hasNote ? 32 : 24);

  const eduLines = [
    {
      title: isEn
        ? "M.Sc. Artificial Intelligence & Business Analytics"
        : "M. Sc. AI und Business Analytics",
      meta: isEn
        ? "FOM University · Part-time from Sep 2026"
        : "FOM · Berufsbegleitend ab 01.09.2026",
    },
    {
      title: isEn
        ? "B.Sc. Business Information Systems (1.9)"
        : "B. Sc. Wirtschaftsinformatik (1,9)",
      meta: isEn
        ? "FOM Düsseldorf · Focus on Data & BI"
        : "FOM Düsseldorf · Fokus Daten & BI",
    },
  ];

  const drawEducationBlock = (x, topY, width) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.setCharSpace(0.4);
    doc.setTextColor(...palette.heading);
    doc.text((isEn ? "Education" : "Studium").toUpperCase(), x, topY);
    doc.setCharSpace(0);

    let cy = topY + 5.5;
    eduLines.forEach((edu, idx) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.2);
      doc.setTextColor(...palette.name);
      const tLines = doc.splitTextToSize(edu.title, width);
      doc.text(tLines, x, cy);
      cy += tLines.length * 4.1;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.3);
      doc.setTextColor(...palette.muted);
      const mLines = doc.splitTextToSize(edu.meta, width);
      doc.text(mLines, x, cy);
      cy += mLines.length * 4.1 + (idx === 0 ? 2.2 : 0);
    });
    return cy;
  };

  if (hasNote) {
    const gap = 8;
    const halfW = (contentW - gap) / 2;
    const dividerX = marginX + halfW + gap / 2;
    const rightX = marginX + halfW + gap;
    const bottomTopY = y;

    const ly = drawEducationBlock(marginX, bottomTopY, halfW);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.setCharSpace(0.4);
    doc.setTextColor(...palette.heading);
    doc.text(
      (isEn ? "Personal CV Notes" : "Persönliche Notizen zum CV").toUpperCase(),
      rightX,
      bottomTopY,
    );
    doc.setCharSpace(0);

    const ryStart = bottomTopY + 5.5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.9);
    doc.setTextColor(...palette.body);
    const noteLines = doc.splitTextToSize(trimmedNote, halfW);
    doc.text(noteLines, rightX, ryStart, { lineHeightFactor: 1.35 });
    const ry = ryStart + noteLines.length * 4.1;

    const bottomMaxY = Math.max(ly + 2, ry + 2);
    doc.setDrawColor(...palette.rule);
    doc.setLineWidth(0.35);
    doc.line(dividerX, bottomTopY - 1, dividerX, bottomMaxY);
  } else {
    drawEducationBlock(marginX, y, contentW);
  }

  doc.save(`${fileName}.pdf`);
};

/* COLLAPSIBLE SUBTEXT BLOCK */
const CollapsibleSubtext = ({ open, children, className = "" }) => (
  <div
    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
      open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
    } ${className}`}
  >
    <div className="overflow-hidden min-h-0">{children}</div>
  </div>
);

/* HERO AVATAR */
const HeroAvatarSpeechMark = ({
  size = 42,
  className = "",
  reducedMotion = false,
}) => {
  const [hovered, setHovered] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [focusPulseActive, setFocusPulseActive] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const greetingText = "Hi! Es freut mich dich kennenzulernen.";

  useEffect(() => {
    if (reducedMotion) return;

    const pulseStart = window.setTimeout(() => setFocusPulseActive(true), 160);
    const pulseEnd = window.setTimeout(() => setFocusPulseActive(false), 1200);
    const bubbleStart = window.setTimeout(() => setIntroActive(true), 320);
    const bubbleEnd = window.setTimeout(() => setIntroActive(false), 2600);

    return () => {
      window.clearTimeout(pulseStart);
      window.clearTimeout(pulseEnd);
      window.clearTimeout(bubbleStart);
      window.clearTimeout(bubbleEnd);
    };
  }, [reducedMotion]);

  const bubbleVisible = hovered || introActive;

  useEffect(() => {
    if (!bubbleVisible) {
      setTypedCount(0);
      return;
    }

    if (reducedMotion) {
      setTypedCount(greetingText.length);
      return;
    }

    setTypedCount(0);
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 1;
      setTypedCount(idx);
      if (idx >= greetingText.length) {
        window.clearInterval(interval);
      }
    }, 18);

    return () => window.clearInterval(interval);
  }, [bubbleVisible, reducedMotion]);

  return (
    <div
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => {
        setIntroActive(false);
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        setIntroActive(false);
        setHovered(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setHovered(false);
        }
      }}
    >
      <style>{`
        @keyframes mrWaveHand {
          0%, 100% { transform: rotate(0deg); }
          20% { transform: rotate(18deg); }
          40% { transform: rotate(-12deg); }
          60% { transform: rotate(16deg); }
          80% { transform: rotate(-8deg); }
        }
        @keyframes mrSpeakPulse {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-1.5px) scale(1.02); }
        }
        @keyframes mrOnceFocusPing {
          0% { transform: scale(1); opacity: 0.85; }
          100% { transform: scale(1.42); opacity: 0; }
        }
      `}</style>

      {focusPulseActive && !reducedMotion && (
        <span
          aria-hidden="true"
          style={{
            animation:
              "mrOnceFocusPing 0.85s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards",
          }}
          className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/70"
        />
      )}

      <button
        type="button"
        onClick={() => {
          setIntroActive(false);
          setHovered((prev) => !prev);
        }}
        aria-label="Malte Reppke Avatar Begrüßung"
        style={{ width: size, height: size }}
        className={`relative inline-flex items-center justify-center rounded-full bg-[#F5F5F7] border border-white/30 shadow-md overflow-hidden shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
          reducedMotion
            ? ""
            : `transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                bubbleVisible ? "scale-105" : "hover:scale-105"
              }`
        }`}
      >
        <img
          src={avatarLogo}
          alt="Malte Reppke Avatar"
          className="w-full h-full object-cover object-top"
        />
      </button>

      <div
        role="status"
        aria-live="polite"
        className={`${
          bubbleVisible ? "pointer-events-auto" : "pointer-events-none"
        } hidden xl:flex absolute left-full ml-3 top-1/2 -translate-y-1/2 z-30 items-center gap-2 px-3.5 py-2.5 rounded-2xl rounded-bl-xs bg-white text-[#0B0B0C] shadow-[0_12px_28px_-6px_rgba(0,0,0,0.38)] border border-black/10 w-[270px] ${
          reducedMotion
            ? bubbleVisible
              ? "opacity-100 translate-x-0"
              : "opacity-0 -translate-x-1 hidden"
            : `transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                bubbleVisible
                  ? "opacity-100 translate-x-0 scale-100"
                  : "opacity-0 -translate-x-2 scale-95"
              }`
        }`}
      >
        <span
          aria-hidden="true"
          style={
            !reducedMotion && bubbleVisible
              ? {
                  animation: "mrWaveHand 0.85s ease-in-out infinite",
                  transformOrigin: "75% 75%",
                }
              : undefined
          }
          className="inline-block text-sm leading-none select-none shrink-0"
        >
          👋
        </span>

        <span
          style={
            !reducedMotion && bubbleVisible && typedCount > 0
              ? { animation: "mrSpeakPulse 0.7s ease-in-out infinite" }
              : undefined
          }
          className="inline-flex flex-wrap items-center text-xs font-bold tracking-tight text-[#0B0B0C] leading-snug"
        >
          <span>{greetingText.slice(0, typedCount)}</span>
          {bubbleVisible &&
            !reducedMotion &&
            typedCount < greetingText.length && (
              <span className="ml-0.5 inline-block w-[1.5px] h-3.5 bg-[#0B0B0C] animate-pulse" />
            )}
        </span>

        <span
          aria-hidden="true"
          className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-white border-l border-b border-black/10"
        />
      </div>
    </div>
  );
};

/* MACOS CODING AGENT TERMINAL */
const OpenCodeMacAgentCard = ({
  cardOrder,
  onChangeOrder,
  leadingTint,
  onChangeLeadingTint,
  onMobileActionSelect,
  reducedMotion = false,
}) => {
  const [hasChosenCommand, setHasChosenCommand] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState(null);
  const [activePrompt, setActivePrompt] = useState("");
  const [activeSteps, setActiveSteps] = useState([
    "Warte auf Leading-Card-Befehl im Terminal…",
    "Alle 4 Karten können als Leading Card gewählt werden",
    "Farbe ändert sich nicht automatisch – nur auf Wunsch",
  ]);
  const [checkedStepsCount, setCheckedStepsCount] = useState(0);
  const [sequenceTick, setSequenceTick] = useState(0);

  const [draftPromptText, setDraftPromptText] = useState("");
  const [isTypingPrompt, setIsTypingPrompt] = useState(false);
  const [enterPulseActive, setEnterPulseActive] = useState(false);
  const [flyingPillLabel, setFlyingPillLabel] = useState(null);

  const timersRef = useRef([]);

  const clearPendingTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearPendingTimers();
  }, []);

  const executeCommandImmediately = ({
    promptText,
    nextOrder,
    nextTint,
    nextSteps,
  }) => {
    setHasChosenCommand(true);
    setActivePrompt(promptText);
    setActiveSteps(nextSteps);
    if (nextOrder) onChangeOrder(nextOrder);
    if (nextTint !== undefined) onChangeLeadingTint(nextTint);
    setCheckedStepsCount(1);
    setSequenceTick((t) => t + 1);
    onMobileActionSelect?.(nextOrder || cardOrder);
  };

  const triggerPillCommand = ({
    pillLabel,
    promptText,
    nextPresetId,
    nextOrder,
    nextTint,
    nextSteps,
  }) => {
    clearPendingTimers();
    if (nextPresetId !== undefined) setSelectedPresetId(nextPresetId);
    setFlyingPillLabel(pillLabel);

    if (reducedMotion) {
      setDraftPromptText("");
      setIsTypingPrompt(false);
      setEnterPulseActive(false);
      executeCommandImmediately({
        promptText,
        nextOrder,
        nextTint,
        nextSteps,
      });
      setCheckedStepsCount(nextSteps.length);
      return;
    }

    setIsTypingPrompt(true);
    setEnterPulseActive(false);
    setDraftPromptText("");

    const stepMs = 7;
    const totalTypingMs = Math.min(
      260,
      Math.max(120, promptText.length * stepMs),
    );
    const charInterval = totalTypingMs / Math.max(promptText.length, 1);

    for (let i = 1; i <= promptText.length; i += 1) {
      const tid = window.setTimeout(
        () => {
          setDraftPromptText(promptText.slice(0, i));
        },
        Math.round(i * charInterval),
      );
      timersRef.current.push(tid);
    }

    const pulseStartTid = window.setTimeout(() => {
      setIsTypingPrompt(false);
      setEnterPulseActive(true);
    }, totalTypingMs + 25);
    timersRef.current.push(pulseStartTid);

    const submitTid = window.setTimeout(() => {
      setEnterPulseActive(false);
      setDraftPromptText("");
      setFlyingPillLabel(null);
      executeCommandImmediately({
        promptText,
        nextOrder,
        nextTint,
        nextSteps,
      });
    }, totalTypingMs + 160);
    timersRef.current.push(submitTid);
  };

  useEffect(() => {
    if (!hasChosenCommand || reducedMotion || sequenceTick === 0) return;

    const t1 = window.setTimeout(() => setCheckedStepsCount(2), 110);
    const t2 = window.setTimeout(() => setCheckedStepsCount(3), 220);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [hasChosenCommand, sequenceTick, reducedMotion]);

  const runAgentPreset = (preset) => {
    triggerPillCommand({
      pillLabel: preset.buttonLabel,
      promptText: preset.prompt,
      nextPresetId: preset.id,
      nextOrder: preset.order,
      nextTint: undefined,
      nextSteps: preset.steps,
    });
  };

  const runTintPill = (tintObj) => {
    const leadingName = CARD_META[cardOrder[0]]?.shortName || "AI Produkte";

    triggerPillCommand({
      pillLabel: tintObj.label,
      promptText: tintObj.prompt,
      nextPresetId: undefined,
      nextOrder: null,
      nextTint: tintObj.id,
      nextSteps: [
        `Leading Card (${leadingName}) -> Farbe: ${tintObj.label}`,
        "Karten-Reihenfolge bleibt unverändert",
        tintObj.id === "none"
          ? "Leading Card auf Weiß zurückgesetzt"
          : `${tintObj.label}-Farbe manuell auf Leading Card gesetzt`,
      ],
    });
  };

  const handleResetToInitial = () => {
    clearPendingTimers();
    setHasChosenCommand(false);
    setSelectedPresetId(null);
    setActivePrompt("");
    setDraftPromptText("");
    setIsTypingPrompt(false);
    setEnterPulseActive(false);
    setFlyingPillLabel(null);
    setCheckedStepsCount(0);
    setActiveSteps([
      "Warte auf Leading-Card-Befehl im Terminal…",
      "Alle 4 Karten können als Leading Card gewählt werden",
      "Farbe ändert sich nicht automatisch – nur auf Wunsch",
    ]);
    onChangeOrder(DEFAULT_CARD_ORDER);
    onChangeLeadingTint("none");
    onMobileActionSelect?.(DEFAULT_CARD_ORDER);
  };

  return (
    <div className="h-full rounded-[28px] bg-[#14161D] border border-white/12 shadow-[0_22px_48px_-18px_rgba(6,10,22,0.45)] flex flex-col justify-between overflow-visible text-white">
      <style>{`
        @keyframes mrEnterKeyPulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.78); }
          50% { transform: scale(1.13); box-shadow: 0 0 0 9px rgba(34, 211, 238, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(34, 211, 238, 0); }
        }
        @keyframes mrPillSnapIn {
          0% { opacity: 0; transform: translate3d(0, 6px, 0) scale(0.96); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
      `}</style>

      <div className="px-5 py-3.5 bg-[#1C1F29] border-b border-white/10 rounded-t-[28px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] shrink-0" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] shrink-0" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] shrink-0" />
          <span className="ml-2 inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-white/80 truncate">
            <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">codingAgent</span>
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between space-y-5 font-mono">
        <div className="space-y-4">
          <div className="min-h-[78px] flex items-start gap-3 rounded-2xl bg-white/5 border border-white/10 p-3.5">
            <img
              src={avatarLogo}
              alt="Design Agent Avatar"
              className="w-8 h-8 rounded-full object-cover object-top border border-white/25 shrink-0 mt-0.5"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-300">
                  Design Agent
                </span>
              </div>
              {hasChosenCommand && activePrompt ? (
                <p
                  key={`${sequenceTick}-${activePrompt}`}
                  style={
                    reducedMotion
                      ? undefined
                      : {
                          animation:
                            "mrPillSnapIn 0.16s cubic-bezier(0.22,1,0.36,1) forwards",
                        }
                  }
                  className="mt-1 text-xs text-white/95 leading-snug font-sans font-medium line-clamp-2"
                >
                  {activePrompt}
                </p>
              ) : (
                <p className="mt-1 text-xs text-white/40 leading-snug font-sans">
                  Noch kein Befehl gesendet – wähle unten eine Leading Card.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="text-[10px] uppercase tracking-[0.16em] text-white/50">
              Leading Card Trace
            </div>

            {activeSteps.map((step, idx) => {
              const isChecked =
                hasChosenCommand &&
                (reducedMotion ? true : idx < checkedStepsCount);
              return (
                <div
                  key={`${idx}-${step}`}
                  className={`min-h-[20px] flex items-start gap-2.5 transition-opacity duration-150 ${
                    hasChosenCommand ? "opacity-100" : "opacity-55"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isChecked
                        ? "bg-emerald-400/20 text-emerald-300 border border-emerald-400/50 scale-100"
                        : "bg-white/5 text-white/40 border border-white/15 scale-95"
                    }`}
                  >
                    {isChecked ? "✓" : "·"}
                  </span>
                  <span
                    className={`text-[11.5px] leading-snug truncate transition-colors duration-150 ${
                      isChecked ? "text-white/90" : "text-white/65"
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative space-y-3 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-[0.14em] text-white/55">
              Leading Card wählen
            </span>
            <button
              type="button"
              onClick={handleResetToInitial}
              className="inline-flex items-center gap-1 text-[10.5px] text-white/65 hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {AGENT_PRESETS.map((preset) => {
              const isLeading = cardOrder[0] === preset.order[0];
              const active = selectedPresetId === preset.id || isLeading;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => runAgentPreset(preset)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-sans font-bold border transition-all duration-150 active:scale-95 cursor-pointer ${
                    active
                      ? "bg-white text-[#0B0B0C] border-white shadow-xs"
                      : "bg-white/5 text-white/80 border-white/12 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  {preset.buttonLabel}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-white/55 mr-0.5">
              Leading-Farbe:
            </span>
            {Object.values(CARD_GRADIENT_TINTS).map((tintObj) => {
              const active = leadingTint === tintObj.id;
              return (
                <button
                  key={tintObj.id}
                  type="button"
                  onClick={() => runTintPill(tintObj)}
                  className={`px-2 py-1 rounded-lg text-[10.5px] font-sans font-semibold border transition-all duration-150 active:scale-95 cursor-pointer ${
                    active
                      ? "bg-sky-400/20 text-sky-200 border-sky-400/50"
                      : "bg-white/5 text-white/70 border-white/10 hover:text-white"
                  }`}
                >
                  {tintObj.label}
                </button>
              );
            })}
          </div>

          <div
            aria-label="Prompt-Zeile (nur über Pillen steuerbar)"
            className={`h-11 flex items-center gap-2 rounded-2xl bg-black/50 border px-3 transition-colors duration-150 ${
              isTypingPrompt || enterPulseActive
                ? "border-cyan-400/65 bg-black/70"
                : "border-white/12"
            }`}
          >
            <Lock
              aria-hidden="true"
              className="w-3.5 h-3.5 text-white/40 shrink-0"
            />

            <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-hidden">
              {flyingPillLabel && (
                <span
                  style={
                    reducedMotion
                      ? undefined
                      : {
                          animation:
                            "mrPillSnapIn 0.14s cubic-bezier(0.22,1,0.36,1) forwards",
                        }
                  }
                  className="shrink-0 px-2 py-0.5 rounded-md bg-cyan-400/20 border border-cyan-400/40 text-[10px] font-sans font-bold text-cyan-200"
                >
                  {flyingPillLabel}
                </span>
              )}

              <span className="text-xs font-sans text-white/85 truncate">
                {draftPromptText ? (
                  <>
                    <span>{draftPromptText}</span>
                    {isTypingPrompt && (
                      <span className="ml-0.5 inline-block w-[1.5px] h-3.5 bg-cyan-300 align-middle animate-pulse" />
                    )}
                  </>
                ) : (
                  <span className="text-white/40 select-none">
                    Leading Card oben wählen – Befehl wird gesendet…
                  </span>
                )}
              </span>
            </div>

            <div
              aria-hidden="true"
              style={
                enterPulseActive && !reducedMotion
                  ? { animation: "mrEnterKeyPulse 0.24s ease-out 1" }
                  : undefined
              }
              className={`inline-flex items-center gap-1 px-2.5 h-7 rounded-xl text-[10.5px] font-mono font-bold transition-colors duration-150 shrink-0 select-none ${
                enterPulseActive
                  ? "bg-cyan-300 text-[#0B0B0C]"
                  : "bg-cyan-400/85 text-[#0B0B0C]"
              }`}
            >
              <span>Enter</span>
              <CornerDownLeft className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* CV SECTION AVATAR WITH GRADIENT FILL TRANSITION + SMOOTH SCROLL PULSE */
const CvSectionAvatarTrigger = ({ onOpen, reducedMotion = false }) => {
  const [hovered, setHovered] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [scrollPulseActive, setScrollPulseActive] = useState(false);
  const triggerRef = useRef(null);
  const hasPulsedRef = useRef(false);
  const bubbleText = "Wenn du magst, kannst du den CV exportieren?";

  useEffect(() => {
    if (reducedMotion) return;

    const node = triggerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    let endTimer = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasPulsedRef.current) {
          hasPulsedRef.current = true;
          setScrollPulseActive(true);
          endTimer = window.setTimeout(() => {
            setScrollPulseActive(false);
          }, 1800);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.35, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (endTimer) window.clearTimeout(endTimer);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!hovered) {
      setTypedCount(0);
      return;
    }

    if (reducedMotion) {
      setTypedCount(bubbleText.length);
      return;
    }

    setTypedCount(0);
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setTypedCount(idx);
      if (idx >= bubbleText.length) {
        window.clearInterval(timer);
      }
    }, 16);

    return () => window.clearInterval(timer);
  }, [hovered, reducedMotion]);

  return (
    <div
      ref={triggerRef}
      className="relative inline-flex items-center"
      onMouseEnter={() => {
        setScrollPulseActive(false);
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        setScrollPulseActive(false);
        setHovered(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setHovered(false);
        }
      }}
    >
      <style>{`
        @keyframes mrCvScrollRingPulse {
          0% { transform: scale(1); opacity: 0.78; }
          65% { transform: scale(1.22); opacity: 0.24; }
          100% { transform: scale(1.36); opacity: 0; }
        }
        @keyframes mrCvSmoothBreathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.035); }
        }
      `}</style>

      {scrollPulseActive && !reducedMotion && !hovered && (
        <span
          aria-hidden="true"
          style={{
            animation:
              "mrCvScrollRingPulse 0.9s cubic-bezier(0.22, 1, 0.36, 1) 2 forwards",
          }}
          className="pointer-events-none absolute -inset-0.5 rounded-full ring-2 ring-[#4F46E5]/65"
        />
      )}

      <button
        type="button"
        onClick={onOpen}
        aria-label="CV-Customizing und PDF-Export öffnen"
        style={
          scrollPulseActive && !reducedMotion && !hovered
            ? {
                animation:
                  "mrCvSmoothBreathe 0.9s cubic-bezier(0.22, 1, 0.36, 1) 2",
              }
            : undefined
        }
        className={`relative overflow-hidden inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-[#F2F4F9] border border-[#D4DAE8] hover:border-[#6366F1]/55 shadow-2xs cursor-pointer group ${
          reducedMotion
            ? "hover:bg-[#1E1B4B] hover:text-white"
            : "transition-[color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.38)]"
        }`}
      >
        <span
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(115deg, #0F172A 0%, #1D4ED8 52%, #4F46E5 100%)",
          }}
          className={`pointer-events-none absolute inset-0 origin-left ${
            reducedMotion
              ? "opacity-0 group-hover:opacity-100"
              : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-100 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          }`}
        />

        <span className="relative z-10 inline-flex items-center justify-center w-8 h-8 rounded-full bg-white overflow-hidden border border-[#CBD5E1] shrink-0">
          <img
            src={avatarLogo}
            alt="Malte Reppke Avatar CV"
            className="w-full h-full object-cover object-top"
          />
        </span>

        <span className="relative z-10 text-xs sm:text-[13px] font-bold tracking-[-0.01em] text-[#1E2538] group-hover:text-white transition-colors duration-150 inline-flex items-center gap-1.5">
          <FileDown className="w-3.5 h-3.5 text-[#475569] group-hover:text-white transition-colors duration-150" />
          <span>CV als PDF</span>
        </span>
      </button>

      <div
        role="tooltip"
        className={`pointer-events-none absolute left-0 sm:left-1/2 sm:-translate-x-1/2 bottom-full mb-2.5 z-30 w-[235px] sm:w-[255px] max-w-[calc(100vw-2rem)] px-3.5 py-2.5 rounded-2xl rounded-bl-xs bg-[#161922] text-white shadow-[0_12px_28px_-6px_rgba(11,11,12,0.32)] border border-white/15 ${
          reducedMotion
            ? hovered
              ? "opacity-100"
              : "opacity-0 hidden"
            : `transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                hovered
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-1.5 scale-95"
              }`
        }`}
      >
        <p className="text-xs font-semibold leading-snug text-white">
          <span>{bubbleText.slice(0, typedCount)}</span>
          {hovered && !reducedMotion && typedCount < bubbleText.length && (
            <span className="ml-0.5 inline-block w-[1.5px] h-3.5 bg-white align-middle animate-pulse" />
          )}
        </p>
        <span
          aria-hidden="true"
          className="hidden sm:block absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-2.5 h-2.5 rotate-45 bg-[#161922] border-r border-b border-white/15"
        />
      </div>
    </div>
  );
};

/* MAC PREVIEW WINDOW FOR CV CUSTOMIZER */
const CvMacPdfPreviewWindow = ({ isDarkPdf, isEn, children }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between gap-2 px-1">
      <div className="inline-flex items-center gap-2" />
      <span className="text-[11px] font-mono text-[#71717A] hidden sm:inline">
        A4 · {isDarkPdf ? "Dark PDF" : "Light PDF"}
      </span>
    </div>

    <div className="rounded-2xl bg-[#18181B] p-2 sm:p-2.5 shadow-[0_16px_38px_-14px_rgba(11,11,12,0.25)] border border-[#27272A]">
      <div className="rounded-[12px] overflow-hidden">
        <div className="h-6 px-3 bg-[#F4F4F5] border-b border-[#E4E4E7] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono text-[#3F3F46] truncate">
            <span>
              {isEn
                ? "Malte_Reppke_CV_Preview.pdf"
                : "Malte_Reppke_CV_Vorschau.pdf"}
            </span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#71717A] hidden sm:inline">
            Vorschau
          </span>
        </div>

        <div
          className={`max-h-[300px] sm:max-h-[560px] lg:max-h-[640px] overflow-y-auto p-5 sm:p-8 transition-colors duration-150 ${
            isDarkPdf
              ? "bg-[#0D0F14] text-[#F8FAFC]"
              : "bg-white text-[#18181B]"
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  </div>
);

/* CV CUSTOMIZER */
const CvCustomizerModal = ({ open, onClose, initialFocus = "all" }) => {
  const [lang, setLang] = useState("de");
  const [pdfTheme, setPdfTheme] = useState("light");
  const [focusMode, setFocusMode] = useState(initialFocus);
  const [selectedPositionIds, setSelectedPositionIds] = useState(() =>
    CV_POSITIONS.map((p) => p.id),
  );
  const [selectedSkillLabels, setSelectedSkillLabels] = useState(() =>
    CORE_SKILL_PILLS.slice(0, 9).map((s) => s.label),
  );
  const [personalNote, setPersonalNote] = useState("");
  const [downloadStatus, setDownloadStatus] = useState("");

  const [profileSubtextOpen, setProfileSubtextOpen] = useState(false);
  const [expandedRoleIds, setExpandedRoleIds] = useState(() => ({}));

  useEffect(() => {
    setFocusMode(initialFocus);
  }, [initialFocus]);

  const isEn = lang === "en";
  const isDarkPdf = pdfTheme === "dark";

  const togglePosition = (id) => {
    setSelectedPositionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    setDownloadStatus("");
  };

  const toggleRoleSubtext = (id) => {
    setExpandedRoleIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allRolesExpanded =
    CV_POSITIONS.length > 0 &&
    CV_POSITIONS.every((p) => Boolean(expandedRoleIds[p.id]));

  const toggleAllRolesSubtext = () => {
    if (allRolesExpanded) {
      setExpandedRoleIds({});
    } else {
      const next = {};
      CV_POSITIONS.forEach((p) => {
        next[p.id] = true;
      });
      setExpandedRoleIds(next);
    }
  };

  const toggleSkill = (label) => {
    setSelectedSkillLabels((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label],
    );
    setDownloadStatus("");
  };

  const displaySkills = useMemo(() => {
    return selectedSkillLabels.map((label) => {
      const found = CORE_SKILL_PILLS.find((s) => s.label === label);
      if (!found) return label;
      return isEn ? found.enLabel : found.label;
    });
  }, [selectedSkillLabels, isEn]);

  const filteredPositions = useMemo(() => {
    return CV_POSITIONS.filter((pos) => {
      if (!selectedPositionIds.includes(pos.id)) return false;
      if (focusMode === "data-ai")
        return pos.track === "data-ai" || pos.id.startsWith("provinzial");
      if (focusMode === "fullstack-data") {
        return (
          pos.track === "fullstack-data" || pos.id === "provinzial-data-ai"
        );
      }
      return true;
    }).map((pos) => {
      const localized = isEn ? pos.en : pos.de;
      return {
        id: pos.id,
        company: localized.company,
        period: localized.period,
        role: localized.role,
        summary: localized.summary,
      };
    });
  }, [selectedPositionIds, focusMode, isEn]);

  const summaryText = useMemo(() => {
    if (isEn) {
      if (focusMode === "data-ai") {
        return "Data and AI Engineer focused on scalable data platforms, PySpark and Azure Synapse pipelines, enterprise DWH architectures, and agentic engineering workflows, backed by strong BI and analytical foundations.";
      }
      if (focusMode === "fullstack-data") {
        return "Software and Data Engineer bridging data integration, distributed microservices (Node.js, .NET / C#), and web applications (React.js, Next.js) with disciplined testing and CI/CD automation.";
      }
      return "Data and AI Engineer with a background across software engineering, business intelligence, and enterprise data integration. Focused on reliable data products, maintainable pipelines, and practical AI systems.";
    }

    if (focusMode === "data-ai") {
      return "Data & AI Engineer mit Schwerpunkt auf skalierbaren Datenprodukten, PySpark- und Azure-Synapse-Pipelines, IT-DWH-Architekturen sowie agentischen Entwicklungs-Workflows, ergänzt durch fundierte BI- und Analytik-Erfahrung.";
    }
    if (focusMode === "fullstack-data") {
      return "Engineer an der Schnittstelle von Datenintegration, Microservices (Node.js, .NET C#) und Webanwendungen (React.js, Next.js) mit klarem Fokus auf Testabdeckung und CI/CD-Automatisierung.";
    }
    return "Data & AI Engineer mit Hintergrund in Softwareentwicklung, Business Intelligence und Datenintegration. Fokus auf verlässliche Datenprodukte, belastbare Pipelines und praxistaugliche AI-Systeme.";
  }, [focusMode, isEn]);

  const trimmedNote = personalNote.trim();
  const hasNote = Boolean(trimmedNote);
  const suggestedFileName = `Malte_Reppke_CV_${isEn ? "EN" : "DE"}_${isDarkPdf ? "Dark" : "Light"}`;

  const handleDirectPdfDownload = () => {
    downloadCvPdfDirect({
      isEn,
      isDarkPdf,
      summaryText,
      displaySkills,
      filteredPositions,
      trimmedNote,
      fileName: suggestedFileName,
    });
    setDownloadStatus(
      isEn
        ? `Downloaded ${suggestedFileName}.pdf`
        : `${suggestedFileName}.pdf heruntergeladen`,
    );
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CV anpassen und als PDF herunterladen"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-6xl rounded-[28px] bg-[#FBFBFD] border border-[#E4E4E7] shadow-2xl overflow-hidden my-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-4 bg-white border-b border-[#E4E4E7]">
          <div className="flex items-center gap-3">
            <img
              src={avatarLogo}
              alt="Avatar"
              className="w-9 h-9 rounded-full object-cover object-top border border-[#E4E4E7]"
            />
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#71717A]">
                {isEn
                  ? "CV Customizing & PDF Export"
                  : "CV-Customizing & PDF-Export"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {downloadStatus && (
              <span
                role="status"
                aria-label={downloadStatus}
                title={downloadStatus}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 shrink-0"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
              </span>
            )}

            <button
              type="button"
              onClick={handleDirectPdfDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B0B0C] hover:bg-[#27272A] text-white text-xs font-bold transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>
                {isEn ? "Download PDF" : "PDF downloaden"} ({isEn ? "EN" : "DE"}{" "}
                · {isDarkPdf ? "Dark" : "Light"})
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="CV-Ansicht schließen"
              className="w-9 h-9 rounded-full border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] flex items-center justify-center text-[#0B0B0C] transition-colors duration-150 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-white border border-[#E4E4E7] p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#71717A] mb-2">
                    {isEn ? "Language" : "Sprache"}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setLang("de");
                        setDownloadStatus("");
                      }}
                      className={`py-2 px-2.5 rounded-xl border text-xs sm:text-[13px] font-bold transition-colors duration-150 cursor-pointer ${
                        !isEn
                          ? "bg-[#0B0B0C] text-white border-[#0B0B0C]"
                          : "bg-[#FAFAFA] text-[#0B0B0C] border-[#E4E4E7] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      Deutsch
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLang("en");
                        setDownloadStatus("");
                      }}
                      className={`py-2 px-2.5 rounded-xl border text-xs sm:text-[13px] font-bold transition-colors duration-150 cursor-pointer ${
                        isEn
                          ? "bg-[#0B0B0C] text-white border-[#0B0B0C]"
                          : "bg-[#FAFAFA] text-[#0B0B0C] border-[#E4E4E7] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#71717A] mb-2">
                    {isEn ? "PDF Theme" : "PDF-Modus"}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPdfTheme("light");
                        setDownloadStatus("");
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs sm:text-[13px] font-bold transition-colors duration-150 cursor-pointer ${
                        !isDarkPdf
                          ? "bg-[#0B0B0C] text-white border-[#0B0B0C]"
                          : "bg-[#FAFAFA] text-[#0B0B0C] border-[#E4E4E7] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>Light</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPdfTheme("dark");
                        setDownloadStatus("");
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs sm:text-[13px] font-bold transition-colors duration-150 cursor-pointer ${
                        isDarkPdf
                          ? "bg-[#0B0B0C] text-white border-[#0B0B0C]"
                          : "bg-[#FAFAFA] text-[#0B0B0C] border-[#E4E4E7] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Dark</span>
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#71717A] mb-1.5">
                  {isEn ? "Focus" : "Fokus"}
                </label>
                <select
                  value={focusMode}
                  onChange={(e) => {
                    setFocusMode(e.target.value);
                    setDownloadStatus("");
                  }}
                  className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs sm:text-[13px] font-bold text-[#0B0B0C]"
                >
                  <option value="all">
                    {isEn ? "All (Full Profile)" : "Alles (Gesamtprofil)"}
                  </option>
                  <option value="data-ai">
                    {isEn ? "Data & AI Engineering" : "Data & AI Engineering"}
                  </option>
                  <option value="fullstack-data">
                    {isEn
                      ? "Integration & Fullstack"
                      : "Integration & Fullstack"}
                  </option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="mr-personal-note"
                    className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#71717A]"
                  >
                    {isEn
                      ? "Personal CV Notes (optional)"
                      : "Persönliche Notizen zum CV (optional)"}
                  </label>
                  {personalNote && (
                    <button
                      type="button"
                      onClick={() => {
                        setPersonalNote("");
                        setDownloadStatus("");
                      }}
                      className="text-xs font-semibold text-[#71717A] hover:text-[#0B0B0C] cursor-pointer"
                    >
                      {isEn ? "Clear" : "Leeren"}
                    </button>
                  )}
                </div>
                <textarea
                  id="mr-personal-note"
                  rows={2}
                  value={personalNote}
                  onChange={(e) => {
                    setPersonalNote(e.target.value);
                    setDownloadStatus("");
                  }}
                  placeholder={
                    isEn
                      ? "e.g. Recruiting: Focus on Data & AI Engineering, open for conversation…"
                      : "z. B. Recruiting: Fokus auf Data & AI Engineering, offen für Austausch…"
                  }
                  className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs sm:text-[13px] text-[#0B0B0C] placeholder:text-[#71717A] resize-y"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E4E4E7] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#71717A]">
                  {isEn
                    ? "Include / Exclude Experience"
                    : "Stationen ein- / ausschließen"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPositionIds((prev) =>
                      prev.length === CV_POSITIONS.length
                        ? []
                        : CV_POSITIONS.map((p) => p.id),
                    );
                    setDownloadStatus("");
                  }}
                  className="text-xs font-bold text-[#52525B] hover:text-[#0B0B0C] hover:underline cursor-pointer"
                >
                  {selectedPositionIds.length === CV_POSITIONS.length
                    ? isEn
                      ? "None"
                      : "Keine"
                    : isEn
                      ? "All"
                      : "Alle"}
                </button>
              </div>

              <div className="space-y-1.5">
                {CV_POSITIONS.map((pos) => {
                  const checked = selectedPositionIds.includes(pos.id);
                  const loc = isEn ? pos.en : pos.de;
                  return (
                    <label
                      key={pos.id}
                      className={`flex items-start justify-between gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-colors duration-150 ${
                        checked
                          ? "bg-[#FAFAFA] border-[#E4E4E7] text-[#0B0B0C]"
                          : "bg-white border-[#F4F4F5] text-[#71717A] opacity-70"
                      }`}
                    >
                      <div>
                        <p className="text-xs sm:text-[13px] font-bold leading-snug">
                          {loc.role}
                        </p>
                        <p className="text-xs text-[#71717A] mt-0.5">
                          {loc.company} · {loc.period}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePosition(pos.id)}
                        className="mt-1 w-4 h-4 accent-[#0B0B0C] cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E4E4E7] p-4 space-y-2.5">
              <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#71717A]">
                {isEn ? "Core Competencies in CV" : "Kernkompetenzen im CV"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CORE_SKILL_PILLS.map((skill) => {
                  const active = selectedSkillLabels.includes(skill.label);
                  const pillLabel = isEn ? skill.enLabel : skill.label;
                  return (
                    <button
                      key={skill.label}
                      type="button"
                      onClick={() => toggleSkill(skill.label)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-[#0B0B0C] text-white border-[#0B0B0C]"
                          : "bg-[#FAFAFA] text-[#71717A] border-[#E4E4E7] hover:text-[#0B0B0C]"
                      }`}
                    >
                      {pillLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <CvMacPdfPreviewWindow isDarkPdf={isDarkPdf} isEn={isEn}>
              <div
                className={`pb-4 border-b ${
                  isDarkPdf ? "border-slate-700/80" : "border-[#D4D4D8]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
                      isDarkPdf ? "text-slate-400" : "text-[#71717A]"
                    }`}
                  >
                    {isEn ? "PDF Document Preview" : "PDF-Dokumentvorschau"}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-[34px] font-bold tracking-[-0.035em] leading-tight">
                  Malte Reppke
                </h2>
                <p
                  className={`mt-1 text-xs sm:text-sm font-bold ${
                    isDarkPdf ? "text-slate-200" : "text-[#3F3F46]"
                  }`}
                >
                  Data Engineer &amp; AI Engineer
                </p>
                <p
                  className={`mt-1 text-xs ${
                    isDarkPdf ? "text-slate-400" : "text-[#71717A]"
                  }`}
                >
                  malte_reppke@web.de · github.com/malte-reppke ·{" "}
                  {isEn ? "Germany" : "Deutschland"}
                </p>
              </div>

              <div
                className={`py-4 border-b ${
                  isDarkPdf ? "border-slate-700/80" : "border-[#D4D4D8]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setProfileSubtextOpen((prev) => !prev)}
                  aria-expanded={profileSubtextOpen}
                  className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
                >
                  <h3
                    className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
                      isDarkPdf ? "text-slate-300" : "text-[#71717A]"
                    }`}
                  >
                    {isEn ? "Executive Profile" : "Profil"}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold opacity-75 group-hover:opacity-100">
                    <span>
                      {profileSubtextOpen
                        ? isEn
                          ? "Hide"
                          : "Einklappen"
                        : isEn
                          ? "Expand"
                          : "Ausklappen"}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        profileSubtextOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>

                <CollapsibleSubtext open={profileSubtextOpen}>
                  <p
                    className={`pt-2 text-xs sm:text-sm leading-relaxed ${
                      isDarkPdf ? "text-slate-200" : "text-[#52525B]"
                    }`}
                  >
                    {summaryText}
                  </p>
                </CollapsibleSubtext>
              </div>

              <div
                className={`py-4 border-b ${
                  isDarkPdf ? "border-slate-700/80" : "border-[#D4D4D8]"
                }`}
              >
                <h3
                  className={`text-[11px] font-bold uppercase tracking-[0.16em] mb-2.5 ${
                    isDarkPdf ? "text-slate-300" : "text-[#71717A]"
                  }`}
                >
                  {isEn ? "Core Competencies" : "Kernkompetenzen"}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-xs">
                  {displaySkills.map((item) => (
                    <span
                      key={item}
                      className={`truncate ${
                        isDarkPdf ? "text-slate-200" : "text-[#52525B]"
                      }`}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className={`py-4 border-b ${
                  isDarkPdf ? "border-slate-700/80" : "border-[#D4D4D8]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3
                    className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
                      isDarkPdf ? "text-slate-300" : "text-[#71717A]"
                    }`}
                  >
                    {isEn ? "Professional Experience" : "Berufserfahrung"}
                  </h3>
                  <button
                    type="button"
                    onClick={toggleAllRolesSubtext}
                    className="text-xs font-semibold opacity-75 hover:opacity-100 cursor-pointer"
                  >
                    {allRolesExpanded
                      ? isEn
                        ? "Collapse all"
                        : "Alle einklappen"
                      : isEn
                        ? "Expand all"
                        : "Alle ausklappen"}
                  </button>
                </div>

                {filteredPositions.length === 0 ? (
                  <p
                    className={`text-xs italic ${
                      isDarkPdf ? "text-slate-400" : "text-[#71717A]"
                    }`}
                  >
                    {isEn
                      ? "No positions selected – enable entries on the left."
                      : "Keine Station ausgewählt – bitte links Stationen aktivieren."}
                  </p>
                ) : (
                  <div className="divide-y divide-current/10">
                    {filteredPositions.map((pos) => {
                      const isSubOpen = Boolean(expandedRoleIds[pos.id]);
                      return (
                        <div
                          key={pos.id}
                          className="py-2.5 first:pt-0 last:pb-0"
                        >
                          <button
                            type="button"
                            onClick={() => toggleRoleSubtext(pos.id)}
                            aria-expanded={isSubOpen}
                            className="w-full text-left flex items-start justify-between gap-2 cursor-pointer group"
                          >
                            <div>
                              <p className="text-xs sm:text-sm font-bold">
                                {pos.company}
                              </p>
                              <p
                                className={`text-xs font-bold mt-0.5 ${
                                  isDarkPdf
                                    ? "text-slate-300"
                                    : "text-[#3F3F46]"
                                }`}
                              >
                                {pos.role}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`text-xs font-bold ${
                                  isDarkPdf
                                    ? "text-slate-400"
                                    : "text-[#71717A]"
                                }`}
                              >
                                {pos.period}
                              </span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                                  isSubOpen ? "rotate-180" : ""
                                }`}
                              />
                            </div>
                          </button>

                          <CollapsibleSubtext open={isSubOpen}>
                            <p
                              className={`pt-1.5 text-xs leading-relaxed ${
                                isDarkPdf ? "text-slate-200" : "text-[#52525B]"
                              }`}
                            >
                              {pos.summary}
                            </p>
                          </CollapsibleSubtext>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                className={`pt-4 ${
                  hasNote ? "grid grid-cols-1 sm:grid-cols-2 gap-5" : ""
                }`}
              >
                <div>
                  <h3
                    className={`text-[11px] font-bold uppercase tracking-[0.16em] mb-2 ${
                      isDarkPdf ? "text-slate-300" : "text-[#71717A]"
                    }`}
                  >
                    {isEn ? "Education" : "Studium"}
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div>
                      <p className="font-bold">
                        {isEn
                          ? "M.Sc. Artificial Intelligence & Business Analytics"
                          : "M. Sc. AI und Business Analytics"}
                      </p>
                      <p
                        className={`text-[11px] ${
                          isDarkPdf ? "text-slate-400" : "text-[#71717A]"
                        }`}
                      >
                        {isEn
                          ? "FOM University · Part-time from Sep 2026"
                          : "FOM · Berufsbegleitend seit 01.09.2026"}
                      </p>
                    </div>
                    <div>
                      <p className="font-bold">
                        {isEn
                          ? "B.Sc. Business Information Systems (1.9)"
                          : "B. Sc. Wirtschaftsinformatik (1,9)"}
                      </p>
                      <p
                        className={`text-[11px] ${
                          isDarkPdf ? "text-slate-400" : "text-[#71717A]"
                        }`}
                      >
                        {isEn
                          ? "FOM Düsseldorf · Focus on Data & BI"
                          : "FOM Düsseldorf · Fokus Daten & BI"}
                      </p>
                    </div>
                  </div>
                </div>

                {hasNote && (
                  <div>
                    <h3
                      className={`text-[11px] font-bold uppercase tracking-[0.16em] mb-2 ${
                        isDarkPdf ? "text-slate-300" : "text-[#71717A]"
                      }`}
                    >
                      {isEn
                        ? "Personal CV Notes"
                        : "Persönliche Notizen zum CV"}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed ${
                        isDarkPdf ? "text-slate-200" : "text-[#52525B]"
                      }`}
                    >
                      {trimmedNote}
                    </p>
                  </div>
                )}
              </div>
            </CvMacPdfPreviewWindow>
          </div>
        </div>
      </div>
    </div>
  );
};

/* BRAND WORDMARK */
const BrandWordmark = ({
  brand,
  inverted = false,
  href = null,
  stopPropagation = false,
}) => {
  const linkHref = href === false ? null : (href ?? BRAND_URLS[brand] ?? null);
  const colorClass = inverted ? "text-white" : "text-[#0B0B0C]";
  const hoverClass = linkHref
    ? inverted
      ? "hover:opacity-80 transition-opacity duration-150"
      : "hover:opacity-70 transition-opacity duration-150"
    : "";

  let content = null;

  if (brand === "provinzial") {
    content = (
      <span
        className={`inline-flex items-center gap-2 font-extrabold uppercase tracking-[0.06em] text-sm sm:text-base ${colorClass} ${hoverClass}`}
      >
        <span
          style={{ backgroundColor: BRAND_THEME.provinzial.color }}
          className="w-2.5 h-2.5 rounded-[2px] inline-block shrink-0"
        />
        <span>PROVINZIAL</span>
      </span>
    );
  } else if (brand === "vodafone") {
    content = (
      <span
        className={`inline-flex items-center gap-2 font-extrabold tracking-[-0.035em] text-base sm:text-lg ${colorClass} ${hoverClass}`}
      >
        <span
          style={{ borderColor: BRAND_THEME.vodafone.color }}
          className="w-4 h-4 rounded-full border-[2.5px] inline-flex items-center justify-center shrink-0"
        >
          <span
            style={{ backgroundColor: BRAND_THEME.vodafone.color }}
            className="w-1.5 h-1.5 rounded-full"
          />
        </span>
        <span>vodafone</span>
      </span>
    );
  } else {
    content = (
      <span
        className={`inline-flex items-center gap-2 font-extrabold uppercase tracking-[0.04em] text-sm sm:text-base ${colorClass} ${hoverClass}`}
      >
        <span
          style={{ backgroundColor: BRAND_THEME.controlexpert.color }}
          className="w-2.5 h-2.5 rotate-45 inline-block shrink-0"
        />
        <span>
          CONTROL
          <span
            style={{
              color: inverted ? "#E2E8F0" : BRAND_THEME.controlexpert.color,
            }}
          >
            EXPERT
          </span>
        </span>
      </span>
    );
  }

  if (!linkHref) return content;

  return (
    <a
      href={linkHref}
      target="_blank"
      rel="noreferrer"
      onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
      className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0C] rounded-md"
    >
      {content}
    </a>
  );
};

/* REALISTIC WEB & PRODUCT SCREENS IN MAC MONITOR */
const MacProjectMonitor = ({
  brand,
  previewImage,
  previewAlt,
  previewUrl,
  large = false,
  variant = "primary",
}) => {
  const brandStyle = BRAND_THEME[brand] || BRAND_THEME.provinzial;

  const renderScreenPreview = () => {
    if (previewImage) {
      return (
        <img
          src={previewImage}
          alt={previewAlt}
          className="w-full h-full object-cover object-top block"
        />
      );
    }

    if (brand === "provinzial") {
      if (variant === "secondary-a") {
        return (
          <div className="w-full h-full bg-[#F7FAFA] flex flex-col justify-between text-[#0F172A] text-left select-none overflow-hidden">
            <div className="px-3.5 py-2 bg-white border-b border-[#E2ECEB] flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[8.5px] font-extrabold tracking-wider text-[#007A6E]">
                <span className="w-2 h-2 rounded-[2px] bg-[#007A6E]" />
                PROVINZIAL · SÜDWEST
              </span>
              <span className="text-[7px] font-semibold text-[#64748B]">
                Privatkunden · Service
              </span>
            </div>

            <div className="p-3.5 grid grid-cols-12 gap-2.5 items-center my-auto">
              <div className="col-span-7 space-y-1.5">
                <span className="inline-block px-2 py-0.5 rounded bg-[#007A6E] text-white text-[7px] font-bold uppercase tracking-wider">
                  Schutz &amp; Vorsorge
                </span>
                <p className="text-[11px] font-bold text-[#0F172A] leading-tight">
                  Immer da, immer nah – digital &amp; persönlich.
                </p>
                <p className="text-[7.5px] text-[#475569]">
                  Kundenkampagnen &amp; Qualtrics-Feedback im Südwest-Portal.
                </p>
              </div>
              <div className="col-span-5 rounded-xl bg-gradient-to-br from-[#007A6E] to-[#00574E] text-white p-2.5 space-y-1.5 shadow-xs">
                <p className="text-[7px] uppercase tracking-wider text-white/75 font-bold">
                  Qualtrics NPS
                </p>
                <p className="text-sm font-extrabold">78 %</p>
                <div className="h-1 rounded-full bg-white/25 overflow-hidden">
                  <div className="h-full w-[78%] bg-white rounded-full" />
                </div>
              </div>
            </div>

            <div className="px-3.5 py-1.5 bg-[#007A6E]/10 text-[7px] font-semibold text-[#007A6E] flex justify-between">
              <span>provinzial.de/suedwest</span>
              <span>Kundenportal</span>
            </div>
          </div>
        );
      }

      if (variant === "secondary-b") {
        return (
          <div className="w-full h-full bg-[#091514] text-white flex flex-col justify-between text-left select-none overflow-hidden">
            <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between">
              <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-emerald-300">
                IT-DWH · Azure Synapse &amp; OpenCode
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[7px] font-mono">
                PROD
              </span>
            </div>

            <div className="p-3.5 my-auto space-y-2">
              <div className="rounded-lg bg-black/50 border border-white/10 p-2.5 font-mono text-[7.5px] leading-relaxed">
                <p className="text-emerald-400">
                  $ opencode pipeline --verify selection-hub
                </p>
                <p className="text-white/85 mt-0.5">
                  ✓ PySpark partitions &amp; schema checks passed
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[7.5px]">
                <div className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5">
                  <span className="text-white/60 block">Engine</span>
                  <span className="font-bold text-white">
                    PySpark / Synapse
                  </span>
                </div>
                <div className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5">
                  <span className="text-white/60 block">Workflow</span>
                  <span className="font-bold text-emerald-300">Agentic CI</span>
                </div>
              </div>
            </div>

            <div className="px-3.5 py-1.5 bg-white/5 text-[7px] text-white/60 flex justify-between">
              <span>Provinzial IT-DWH</span>
              <span>Data &amp; AI Engineering</span>
            </div>
          </div>
        );
      }

      return (
        <div className="w-full h-full bg-[#F5F9F8] flex flex-col justify-between text-left select-none overflow-hidden">
          <div className="px-3.5 sm:px-4 py-2 bg-white border-b border-[#DCEAE8] flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#007A6E]">
              <span className="w-2 h-2 rounded-[2px] bg-[#007A6E]" />
              PROVINZIAL{" "}
              <span className="font-semibold text-[#64748B]">SÜDWEST</span>
            </span>
            <div className="flex items-center gap-2 text-[7.5px] font-semibold text-[#475569]">
              <span className="hidden sm:inline">Versicherungen</span>
              <span className="px-2 py-0.5 rounded-full bg-[#007A6E] text-white font-bold">
                Mein Portal
              </span>
            </div>
          </div>

          <div className="p-3.5 sm:p-4 grid grid-cols-12 gap-3 items-center my-auto">
            <div className="col-span-7 space-y-1.5">
              <span className="inline-block px-2 py-0.5 rounded bg-[#007A6E]/12 text-[#007A6E] text-[7.5px] font-bold uppercase tracking-wider">
                Customer Data Hub · IT-DWH
              </span>
              <p className="text-xs sm:text-[15px] font-extrabold text-[#0F172A] leading-[1.18] tracking-tight">
                Datenprodukte &amp; Kundenselektion auf Azure Synapse.
              </p>
              <p className="text-[8px] sm:text-[9px] text-[#475569] leading-snug">
                PySpark-Pipelines, Qualtrics-Kampagnen &amp; OpenCode
                AI-Workflows.
              </p>
              <div className="pt-1 flex items-center gap-1.5">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#007A6E] text-white text-[7.5px] font-bold">
                  Selektionsframework
                </span>
                <span className="inline-block px-2 py-1 rounded-full bg-white border border-[#CBD5E1] text-[#0F172A] text-[7.5px] font-bold">
                  PySpark
                </span>
              </div>
            </div>

            <div className="col-span-5 rounded-2xl bg-gradient-to-br from-[#007A6E] via-[#00665C] to-[#004D45] text-white p-3 space-y-2 shadow-sm">
              <div className="rounded-lg bg-white/12 backdrop-blur-xs px-2.5 py-1.5">
                <p className="text-[6.5px] uppercase tracking-wider text-white/75 font-bold">
                  Plattform
                </p>
                <p className="text-[10px] font-extrabold text-white">
                  Azure Synapse
                </p>
              </div>
              <div className="rounded-lg bg-white text-[#0F172A] px-2.5 py-1.5">
                <p className="text-[6.5px] uppercase tracking-wider text-[#007A6E] font-bold">
                  AI Engineering
                </p>
                <p className="text-[9.5px] font-extrabold">OpenCode · IT-DWH</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (brand === "vodafone") {
      if (variant === "secondary-a") {
        return (
          <div className="w-full h-full bg-[#1C0404] text-white flex flex-col justify-between text-left select-none overflow-hidden">
            <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between text-[7.5px] font-bold">
              <span className="text-[#FF3B30] uppercase tracking-[0.14em]">
                Vertragsdaten · Node.js
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#E60000] text-white font-mono">
                99.98%
              </span>
            </div>
            <div className="p-3.5 my-auto space-y-2">
              <p className="text-[10.5px] font-bold text-white leading-snug">
                Echtzeit-API für Firmenkunden-Verträge
              </p>
              <div className="rounded-xl bg-white/8 border border-white/12 p-2.5 space-y-1 text-[7.5px]">
                <div className="flex justify-between">
                  <span className="text-white/75">Contract Microservice</span>
                  <span className="font-bold text-emerald-400">200 OK</span>
                </div>
                <div className="flex justify-between text-white/65">
                  <span>Git CI/CD Release</span>
                  <span>Automatisiert</span>
                </div>
              </div>
            </div>
            <div className="px-3.5 py-1.5 bg-black/40 text-[7px] text-white/60 flex justify-between">
              <span>vodafone.de/business</span>
              <span>API Gateway</span>
            </div>
          </div>
        );
      }

      if (variant === "secondary-b") {
        return (
          <div className="w-full h-full bg-[#240606] text-white flex flex-col justify-between text-left select-none overflow-hidden">
            <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between">
              <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-white/85">
                PageForge · B2B CMS
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#E60000] text-white text-[7px] font-bold">
                200+ Sites
              </span>
            </div>
            <div className="p-3.5 my-auto space-y-2">
              <div className="rounded-xl bg-white text-[#0F172A] p-2.5 shadow-xs">
                <p className="text-[9.5px] font-extrabold text-[#0F172A]">
                  Business-Websites &amp; Tech-Blog
                </p>
                <p className="text-[7.5px] text-[#475569] mt-0.5">
                  Skalierbare Landingpages &amp; Datenanbindung für
                  Geschäftskunden
                </p>
              </div>
            </div>
            <div className="px-3.5 py-1.5 bg-black/40 text-[7px] text-white/70 flex justify-between">
              <span>Firmenkundenportal</span>
              <span>Vodafone Business</span>
            </div>
          </div>
        );
      }

      return (
        <div
          style={{
            background:
              "radial-gradient(circle at 80% 35%, #5C0A0A 0%, #260404 55%, #140202 100%)",
          }}
          className="w-full h-full p-3.5 sm:p-4 flex flex-col justify-between text-left select-none text-white"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[9.5px] sm:text-[11px] font-extrabold tracking-tight text-white">
              <span className="w-3 h-3 rounded-full border-[2px] border-[#E60000] inline-flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-[#E60000]" />
              </span>
              vodafone{" "}
              <span className="text-white/65 font-medium">business</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/90 text-[7.5px] font-bold">
              200+ Sites
            </span>
          </div>

          <div className="grid grid-cols-12 gap-2.5 items-center my-auto">
            <div className="col-span-7 space-y-1.5">
              <span className="inline-block px-2 py-0.5 rounded bg-[#E60000] text-white text-[7px] font-extrabold uppercase tracking-wider">
                Firmenkunden-Tarife
              </span>
              <p className="text-xs sm:text-[15px] font-extrabold text-white leading-[1.16] tracking-tight">
                Red Business Prime &amp; Glasfaser für Unternehmen.
              </p>
              <p className="text-[7.5px] sm:text-[8.5px] text-white/75 leading-snug">
                Echtzeit-Vertragsdaten &amp; PageForge Landingpages.
              </p>
              <div className="pt-1">
                <span className="inline-block px-2.5 py-1 rounded-full bg-white text-[#0B0B0C] text-[7.5px] font-extrabold">
                  Tarife vergleichen
                </span>
              </div>
            </div>

            <div className="col-span-5 rounded-2xl bg-white/8 border border-white/12 p-2 space-y-1.5">
              <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
                <p className="text-[6.5px] uppercase text-white/65 font-bold">
                  5G &amp; Daten
                </p>
                <p className="text-[10px] font-extrabold text-white">
                  Unlimited
                </p>
              </div>
              <div className="rounded-xl bg-[#E60000] px-2.5 py-1.5">
                <p className="text-[6.5px] uppercase text-white/85 font-bold">
                  API Status
                </p>
                <p className="text-[9.5px] font-extrabold text-white">
                  Node.js · 99.98%
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (variant === "secondary-a") {
      return (
        <div className="w-full h-full bg-[#4B96A3] text-white flex flex-col justify-between text-left select-none overflow-hidden">
          <div className="px-3.5 py-2 flex items-center justify-between">
            <span className="text-[8.5px] font-bold tracking-tight">
              Control<span className="font-extrabold">Expert</span>
            </span>
            <span className="text-[6.5px] font-extrabold uppercase tracking-wider text-[#0B0B0C]">
              HIGHLIGHTS · PRODUKTE
            </span>
          </div>
          <div className="px-3.5 my-auto text-center space-y-1">
            <p className="text-base sm:text-lg font-black tracking-tight uppercase leading-none">
              EASYCLAIM
            </p>
            <p className="text-[7px] font-extrabold uppercase tracking-wider text-white/95">
              Die smarte Art der Schadenabwicklung
            </p>
          </div>
          <div className="px-3.5 py-1.5 bg-black/15 text-[7px] font-semibold flex justify-between">
            <span>React.js · .NET C#</span>
            <span>Jest &amp; Cypress</span>
          </div>
        </div>
      );
    }

    if (variant === "secondary-b") {
      return (
        <div className="w-full h-full bg-[#F3F8F9] p-3.5 flex flex-col justify-between text-[#0F172A] text-left select-none">
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-extrabold uppercase tracking-[0.12em] text-[#3B8A98]">
              Data Warehouse &amp; Tableau BI
            </span>
            <span className="text-[7px] font-mono text-[#3B8A98] font-bold">
              SQL · KPI
            </span>
          </div>
          <div className="my-auto flex items-end gap-1.5 h-12 px-1 pt-2">
            <div className="flex-1 bg-[#3B8A98]/35 h-[48%] rounded-t" />
            <div className="flex-1 bg-[#3B8A98]/60 h-[72%] rounded-t" />
            <div className="flex-1 bg-[#3B8A98]/85 h-[88%] rounded-t" />
            <div className="flex-1 bg-[#3B8A98] h-[100%] rounded-t" />
          </div>
          <p className="text-[7.5px] font-semibold text-[#334155]">
            Schaden-KPIs, SQL Reporting &amp; IBM BPM Prozessautomatisierung
          </p>
        </div>
      );
    }

    return (
      <div
        style={{
          background:
            "radial-gradient(circle at 65% 55%, #58A2AF 0%, #448D9A 60%, #397D8A 100%)",
        }}
        className="w-full h-full p-3.5 sm:p-4 flex flex-col justify-between text-left select-none text-white relative overflow-hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 320 160"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
        >
          <g stroke="#0F2930" strokeWidth="0.8" fill="none">
            <line x1="20" y1="25" x2="115" y2="75" />
            <line x1="115" y1="75" x2="215" y2="45" />
            <line x1="215" y1="45" x2="295" y2="110" />
            <line x1="115" y1="75" x2="155" y2="145" />
            <line x1="155" y1="145" x2="295" y2="110" />
            <line x1="40" y1="130" x2="115" y2="75" />
          </g>
          <g fill="#0F2930">
            <circle cx="20" cy="25" r="2" />
            <circle cx="115" cy="75" r="2.5" />
            <circle cx="215" cy="45" r="2" />
            <circle cx="295" cy="110" r="2.5" />
            <circle cx="155" cy="145" r="2" />
            <circle cx="40" cy="130" r="2" />
          </g>
        </svg>

        <div className="relative z-10 flex items-start justify-between">
          <div>
            <p className="text-[11px] sm:text-[13px] font-semibold tracking-tight text-white leading-none">
              Control<span className="font-extrabold">Expert</span>
            </p>
            <p className="text-[6px] text-white/85 font-medium mt-0.5">
              a solvd group company
            </p>
          </div>

          <div className="flex items-center gap-2 text-[6.5px] sm:text-[7px] font-extrabold uppercase tracking-wider text-[#0B0B0C]">
            <span>HIGHLIGHTS</span>
            <span>PRODUKTE</span>
            <span className="hidden sm:inline">KARRIERE</span>
          </div>
        </div>

        <div className="relative z-10 my-auto text-center px-2 pt-2">
          <p className="text-xl sm:text-[26px] font-black tracking-[-0.02em] text-white uppercase leading-none drop-shadow-2xs">
            EASYCLAIM
          </p>
          <p className="mt-1.5 text-[7.5px] sm:text-[9px] font-extrabold uppercase tracking-[0.06em] text-white">
            Die smarte Art der Schadenabwicklung
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[7px] font-bold text-white/90">
          <span>React.js · .NET C#</span>
          <span>DWH · Tableau BI</span>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      <div
        style={{ borderColor: `${brandStyle.color}40` }}
        className={`rounded-2xl bg-[#18181B] ${
          large ? "p-2 sm:p-2.5" : "p-[5px]"
        } shadow-[0_14px_30px_-12px_rgba(11,11,12,0.22)] border`}
      >
        <div className="rounded-[10px] overflow-hidden bg-white">
          <div
            className={`${
              large ? "h-5 px-3" : "h-4 px-2"
            } bg-[#F4F4F5] border-b border-[#E4E4E7] flex items-center justify-between gap-1.5`}
          >
            <div className="flex items-center gap-1 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            </div>
            <span
              className={`px-2 py-[1px] rounded bg-white border border-[#E4E4E7] ${
                large
                  ? "text-[7.5px] max-w-[235px]"
                  : "text-[6.5px] max-w-[165px]"
              } font-mono text-[#52525B] truncate`}
            >
              {previewUrl}
            </span>
            <span className="w-4 shrink-0" />
          </div>

          <div
            className={`${
              large ? "aspect-[16/8.6]" : "aspect-[16/9.4]"
            } w-full overflow-hidden`}
          >
            {renderScreenPreview()}
          </div>
        </div>
      </div>

      <div
        className={`mx-auto ${
          large ? "w-14 h-2" : "w-10 h-1.5"
        } bg-gradient-to-b from-[#D4D4D8] to-[#E4E4E7] rounded-b-xs`}
      />
      <div
        className={`mx-auto ${
          large ? "w-24 h-1" : "w-16 h-[3px]"
        } bg-[#D4D4D8] rounded-full`}
      />
    </div>
  );
};

/* SKILL PILL / TILE ITEM */
const SkillPillItem = ({
  item,
  idx,
  chained,
  projectWaveActive = false,
  isOpen,
  onToggle,
  onOpen,
  onClose,
  reducedMotion,
  tileGrid = false,
  accentColor = null,
}) => {
  const label = typeof item === "string" ? item : item.label;
  const role = typeof item === "string" ? "Tech Stack" : item.role;
  const projects = typeof item === "string" ? "" : item.projects;
  const delayMs = reducedMotion ? 0 : idx * 20;
  const waveDelayMs = reducedMotion ? 0 : idx * 18;

  const pillRef = useRef(null);
  const bubbleRef = useRef(null);
  const [shiftX, setShiftX] = useState(0);
  const [arrowPercent, setArrowPercent] = useState(50);

  useLayoutEffect(() => {
    if (!isOpen || typeof window === "undefined") {
      setShiftX(0);
      setArrowPercent(50);
      return;
    }

    const updatePlacement = () => {
      const pillEl = pillRef.current;
      const bubbleEl = bubbleRef.current;
      if (!pillEl || !bubbleEl) return;

      const margin = 12;
      const viewportW = window.innerWidth;
      const pillRect = pillEl.getBoundingClientRect();
      const bubbleW = bubbleEl.offsetWidth || 260;
      const pillCenterX = pillRect.left + pillRect.width / 2;

      const idealLeft = pillCenterX - bubbleW / 2;
      const clampedLeft = Math.min(
        Math.max(idealLeft, margin),
        Math.max(margin, viewportW - bubbleW - margin),
      );

      const dx = clampedLeft - idealLeft;
      setShiftX(dx);

      const arrowPx = Math.min(
        Math.max(pillCenterX - clampedLeft, 18),
        Math.max(18, bubbleW - 18),
      );
      setArrowPercent((arrowPx / bubbleW) * 100);
    };

    updatePlacement();
    window.addEventListener("resize", updatePlacement);
    return () => window.removeEventListener("resize", updatePlacement);
  }, [isOpen]);

  const baseTransform =
    reducedMotion || chained
      ? projectWaveActive && !isOpen
        ? "translate3d(0, -3px, 0) scale(1.02)"
        : "translate3d(0, 0, 0)"
      : "translate3d(-10px, 6px, 0)";

  const hasCustomAccent = Boolean(accentColor);

  return (
    <div
      ref={pillRef}
      style={{
        transitionDelay: `${projectWaveActive ? waveDelayMs : delayMs}ms`,
        transform: baseTransform,
      }}
      onMouseEnter={onOpen}
      onMouseLeave={onClose}
      onFocus={onOpen}
      onBlur={onClose}
      className={`relative ${tileGrid ? "flex" : "inline-flex"} ${
        isOpen ? "z-30" : "z-10"
      } ${
        reducedMotion
          ? "opacity-100"
          : `transition-[transform,opacity] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
              chained ? "opacity-100" : "opacity-0"
            }`
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        style={
          hasCustomAccent
            ? isOpen
              ? { backgroundColor: accentColor, borderColor: accentColor }
              : projectWaveActive
                ? { borderColor: accentColor }
                : undefined
            : isOpen && tileGrid
              ? {
                  backgroundImage:
                    "linear-gradient(135deg, #0B0B0C 0%, #1E1638 62%, #4C2A85 100%)",
                  borderColor: "#7C3AED",
                }
              : undefined
        }
        className={`${
          tileGrid
            ? "w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl flex flex-col items-start justify-center text-left"
            : "px-3.5 py-1.5 rounded-full inline-flex items-center"
        } border text-xs sm:text-[13px] font-bold tracking-tight select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
          isOpen
            ? "bg-[#0B0B0C] text-white border-[#7C3AED] -translate-y-0.5 shadow-[0_12px_26px_-10px_rgba(124,58,237,0.38)]"
            : projectWaveActive
              ? "text-[#0B0B0C] bg-white shadow-xs"
              : tileGrid
                ? "text-[#0B0B0C] border-[#E4E4E7] bg-white hover:border-[#8B5CF6]/55 hover:bg-[#FAF7FF] hover:-translate-y-0.5 shadow-2xs"
                : "text-[#0B0B0C] border-[#E4E4E7] bg-white hover:border-[#8B5CF6]/55 hover:bg-[#FAF7FF] hover:-translate-y-0.5 shadow-2xs"
        } ${
          reducedMotion
            ? ""
            : "transition-[color,background-color,border-color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
        }`}
      >
        <span className="leading-snug">{label}</span>
        {tileGrid && (
          <span
            className={`mt-0.5 text-[10px] font-semibold tracking-wide ${
              isOpen ? "text-[#E9D5FF]" : "text-[#71717A]"
            }`}
          >
            {role}
          </span>
        )}
      </button>

      <div
        ref={bubbleRef}
        role="tooltip"
        style={{
          transform: reducedMotion
            ? `translate3d(calc(-50% + ${shiftX}px), 0, 0)`
            : isOpen
              ? `translate3d(calc(-50% + ${shiftX}px), 0, 0) scale(1)`
              : `translate3d(calc(-50% + ${shiftX}px), 6px, 0) scale(0.95)`,
        }}
        className={`pointer-events-none absolute left-1/2 bottom-full mb-2.5 w-[min(17rem,calc(100vw-2.5rem))] sm:w-72 rounded-2xl rounded-bl-xs bg-white text-[#0B0B0C] border ${
          hasCustomAccent ? "border-[#E4E4E7]" : "border-[#DDD6FE]"
        } shadow-[0_16px_34px_-10px_rgba(91,44,130,0.22)] p-3.5 text-left ${
          reducedMotion
            ? isOpen
              ? "opacity-100"
              : "opacity-0 hidden"
            : `transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
              }`
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            style={accentColor ? { color: accentColor } : undefined}
            className={`text-[11px] font-bold uppercase tracking-[0.12em] ${
              accentColor ? "" : "text-[#6D28D9]"
            }`}
          >
            {role}
          </span>
          <span className="text-[10px] font-mono font-semibold text-[#71717A] shrink-0">
            {label}
          </span>
        </div>

        {projects && (
          <p className="mt-1.5 text-xs sm:text-[13px] text-[#27272A] leading-relaxed font-medium">
            {projects}
          </p>
        )}

        <span
          aria-hidden="true"
          style={{ left: `${arrowPercent}%` }}
          className={`absolute -translate-x-1/2 -bottom-1.5 w-2.5 h-2.5 rotate-45 bg-white border-r border-b ${
            hasCustomAccent ? "border-[#E4E4E7]" : "border-[#DDD6FE]"
          }`}
        />
      </div>
    </div>
  );
};

const SkillChainList = ({
  skills,
  projectWaveActive = false,
  reducedMotion = false,
  centered = false,
  tileGrid = false,
  accentColor = null,
}) => {
  const [chained, setChained] = useState(Boolean(reducedMotion));
  const [activeSkillLabel, setActiveSkillLabel] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) {
      setChained(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setChained(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setChained(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -16px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={
        tileGrid
          ? "grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          : `flex flex-wrap gap-2 ${centered ? "justify-center" : ""}`
      }
    >
      {skills.map((item, idx) => {
        const label = typeof item === "string" ? item : item.label;
        return (
          <SkillPillItem
            key={label}
            item={item}
            idx={idx}
            chained={chained}
            projectWaveActive={projectWaveActive}
            isOpen={activeSkillLabel === label}
            onOpen={() => setActiveSkillLabel(label)}
            onClose={() =>
              setActiveSkillLabel((prev) => (prev === label ? null : prev))
            }
            onToggle={() =>
              setActiveSkillLabel((prev) => (prev === label ? null : label))
            }
            reducedMotion={reducedMotion}
            tileGrid={tileGrid}
            accentColor={accentColor}
          />
        );
      })}
    </div>
  );
};

/* MODERN COLLAPSIBLE COMPANY CARD FOR CV SECTION */
const CollapsibleCompanyCard = ({
  group,
  isOpen,
  onToggle,
  reducedMotion = false,
  isMobileView = false,
}) => {
  const theme = BRAND_THEME[group.brand] || BRAND_THEME.provinzial;
  const animateCollapse = !reducedMotion && !isMobileView;

  return (
    <div
      className={`rounded-3xl border ${
        animateCollapse ? "transition-all duration-150 " : ""
      }${
        isOpen
          ? "bg-white border-[#C7CCD4] shadow-sm"
          : "bg-[#FAFAFA] border-[#E4E4E7] hover:border-[#C7CCD4] hover:bg-white"
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="w-full px-5 sm:px-7 py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
      >
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <BrandWordmark brand={group.brand} href={false} />
            <span
              style={{
                color: theme.color,
                backgroundColor: `${theme.color}12`,
                borderColor: `${theme.color}28`,
              }}
              className="px-2.5 py-0.5 rounded-full border text-xs font-bold"
            >
              {group.industry}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#71717A] font-medium">
            <span className="font-mono font-semibold text-[#52525B]">
              {group.period}
            </span>
            <span>·</span>
            <span>
              {group.roles.length}{" "}
              {group.roles.length === 1 ? "Position" : "Positionen"}
            </span>
          </div>
        </div>

        <span
          className={`w-9 h-9 rounded-full border border-[#E4E4E7] bg-white group-hover:border-[#0B0B0C] flex items-center justify-center text-[#0B0B0C] shrink-0 ${
            animateCollapse ? "transition-transform duration-150 " : ""
          }${isOpen ? "rotate-180" : ""}`}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      {isMobileView || reducedMotion ? (
        isOpen ? (
          <div className="px-5 sm:px-7 pb-6 sm:pb-7 pt-2 border-t border-[#ECEEF2] space-y-4">
            {group.roles.map((roleItem) => (
              <div
                key={roleItem.title}
                className="rounded-2xl bg-[#FBFBFD] border border-[#ECEEF2] p-4 sm:p-5 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
                  <h3 className="text-sm sm:text-base font-bold tracking-[-0.02em] text-[#0B0B0C]">
                    {roleItem.title}
                  </h3>
                  <span className="text-xs font-mono font-semibold text-[#71717A] shrink-0">
                    {roleItem.period}
                  </span>
                </div>

                <ul className="space-y-2 text-xs sm:text-[13.5px] text-[#52525B] leading-relaxed">
                  {roleItem.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: theme.color }}
                        className="mt-[0.42em] w-1.5 h-1.5 rounded-[1.5px] shrink-0"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null
      ) : (
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden min-h-0">
            <div className="px-5 sm:px-7 pb-6 sm:pb-7 pt-2 border-t border-[#ECEEF2] space-y-4">
              {group.roles.map((roleItem) => (
                <div
                  key={roleItem.title}
                  className="rounded-2xl bg-[#FBFBFD] border border-[#ECEEF2] p-4 sm:p-5 space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
                    <h3 className="text-sm sm:text-base font-bold tracking-[-0.02em] text-[#0B0B0C]">
                      {roleItem.title}
                    </h3>
                    <span className="text-xs font-mono font-semibold text-[#71717A] shrink-0">
                      {roleItem.period}
                    </span>
                  </div>

                  <ul className="space-y-2 text-xs sm:text-[13.5px] text-[#52525B] leading-relaxed">
                    {roleItem.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: theme.color }}
                          className="mt-[0.42em] w-1.5 h-1.5 rounded-[1.5px] shrink-0"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const WebGLSilkMarble = ({ className = "", paused = false }) => {
  const canvasRef = useRef(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let frameId = null;
    let gl = null;

    try {
      gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    } catch {
      gl = null;
    }

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    if (!gl) {
      setUseFallback(true);
      return () => window.removeEventListener("resize", handleResize);
    }

    const vertexShaderSrc = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fragmentShaderSrc = `
      precision highp float;
      uniform vec2 u_resolution;
      uniform float u_time;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float value = 0.0;
        float amp = 0.5;
        mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
        for (int i = 0; i < 5; i++) {
          value += amp * noise(p);
          p = rot * p * 2.02 + vec2(1.7, 9.2);
          amp *= 0.5;
        }
        return value;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / max(u_resolution.xy, vec2(1.0));
        float aspect = u_resolution.x / max(u_resolution.y, 1.0);
        vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.65;

        float t = u_time * 0.22;

        vec2 q = vec2(
          fbm(p + 0.35 * vec2(cos(t * 0.8), sin(t * 0.6))),
          fbm(p + 0.35 * vec2(sin(t * 0.7), -cos(t * 0.9)) + vec2(5.2, 1.3))
        );

        vec2 r = vec2(
          fbm(p + 3.4 * q + vec2(1.7, 9.2) + 0.28 * t),
          fbm(p + 3.4 * q + vec2(8.3, 2.8) - 0.24 * t)
        );

        float f = fbm(p + 2.8 * r);

        vec3 colObsidian = vec3(0.024, 0.032, 0.072);
        vec3 colCobalt   = vec3(0.095, 0.245, 0.760);
        vec3 colSkyBlue  = vec3(0.365, 0.660, 0.990);
        vec3 colPlum     = vec3(0.320, 0.145, 0.490);
        vec3 colViolet   = vec3(0.580, 0.360, 0.760);
        vec3 colRose     = vec3(0.910, 0.730, 0.835);

        float sideBias = smoothstep(0.15, 0.85, uv.x + (r.x - 0.5) * 0.35);
        vec3 coolSide = mix(colCobalt, colSkyBlue, smoothstep(0.25, 0.82, f * 1.15 + q.y * 0.35));
        vec3 warmSide = mix(colPlum, colViolet, smoothstep(0.28, 0.85, f * 1.1 + r.y * 0.35));
        vec3 silkBase = mix(coolSide, warmSide, sideBias);

        float ridge = sin((f * 3.6 + r.x * 1.8) * 3.14159);
        float valley = smoothstep(-0.35, 0.65, ridge);
        vec3 color = mix(colObsidian, silkBase, valley);

        float crest = smoothstep(0.76, 0.98, ridge);
        color = mix(color, colRose, crest * 0.52);

        gl_FragColor = vec4(pow(max(color, 0.0), vec3(0.96)), 1.0);
      }
    `;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, vertexShaderSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragmentShaderSrc);
    if (!vs || !fs) {
      setUseFallback(true);
      return () => window.removeEventListener("resize", handleResize);
    }

    const program = gl.createProgram();
    if (!program) {
      setUseFallback(true);
      return () => window.removeEventListener("resize", handleResize);
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setUseFallback(true);
      return () => window.removeEventListener("resize", handleResize);
    }

    gl.useProgram(program);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posAttrib = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posAttrib);
    gl.vertexAttribPointer(posAttrib, 2, gl.FLOAT, false, 0, 0);

    const resUniform = gl.getUniformLocation(program, "u_resolution");
    const timeUniform = gl.getUniformLocation(program, "u_time");
    const t0 = performance.now();

    const drawOnce = (seconds) => {
      gl.uniform2f(resUniform, canvas.width, canvas.height);
      gl.uniform1f(timeUniform, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    if (paused) {
      drawOnce(1.35);
      return () => window.removeEventListener("resize", handleResize);
    }

    const renderLoop = (now) => {
      drawOnce((now - t0) * 0.001);
      frameId = window.requestAnimationFrame(renderLoop);
    };

    frameId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [paused]);

  return (
    <div
      className={`relative w-full h-full overflow-hidden pointer-events-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full object-cover ${useFallback ? "hidden" : "block"}`}
        aria-hidden="true"
      />
      {useFallback && (
        <div
          className="w-full h-full"
          style={{
            background:
              "radial-gradient(circle at 18% 45%, #5DA8FF 0%, #1D3FD1 32%, #060811 62%, #5B2C82 86%, #8C52B8 100%)",
          }}
        />
      )}
    </div>
  );
};

/* BLUE-MARBLE NODE-MESH */
const HeroAlignedMeshParallax = ({
  sectionRef,
  reducedMotion = false,
  isMobileView = false,
}) => {
  const canvasRef = useRef(null);
  const scrollProgressRef = useRef(0.5);

  useEffect(() => {
    if (reducedMotion) {
      scrollProgressRef.current = 0.5;
      return;
    }

    let rafId = null;

    const updateScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const sec = sectionRef?.current;
        if (sec) {
          const rect = sec.getBoundingClientRect();
          const vh = window.innerHeight || 1;
          const total = rect.height + vh;
          scrollProgressRef.current = clamp01(
            (vh - rect.top) / Math.max(total, 1),
          );
        }
        rafId = null;
      });
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    updateScroll();

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sectionRef, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameId = null;
    let width = 0;
    let height = 0;

    const nodes = [
      {
        nx: -0.02,
        ny: 0.04,
        depth: 0.85,
        phase: 0.3,
        r: 5.0,
        tint: "ice",
        alphaSpeed: 0.9,
      },
      {
        nx: 0.16,
        ny: 0.14,
        depth: 1.15,
        phase: 1.2,
        r: 6.0,
        tint: "cobalt",
        alphaSpeed: 1.2,
      },
      {
        nx: 0.33,
        ny: 0.05,
        depth: 0.75,
        phase: 2.1,
        r: 4.5,
        tint: "slateBlue",
        alphaSpeed: 0.8,
      },
      {
        nx: 0.5,
        ny: 0.13,
        depth: 1.1,
        phase: 2.9,
        r: 5.8,
        tint: "periwinkle",
        alphaSpeed: 1.1,
      },
      {
        nx: 0.68,
        ny: 0.06,
        depth: 0.9,
        phase: 3.7,
        r: 4.8,
        tint: "ice",
        alphaSpeed: 0.95,
      },
      {
        nx: 0.85,
        ny: 0.14,
        depth: 1.2,
        phase: 4.4,
        r: 6.2,
        tint: "midnight",
        alphaSpeed: 1.2,
      },
      {
        nx: 1.02,
        ny: 0.05,
        depth: 0.8,
        phase: 5.1,
        r: 5.0,
        tint: "cobalt",
        alphaSpeed: 0.85,
      },
      {
        nx: -0.03,
        ny: 0.34,
        depth: 1.15,
        phase: 0.8,
        r: 5.6,
        tint: "cobalt",
        alphaSpeed: 1.15,
      },
      {
        nx: 0.18,
        ny: 0.44,
        depth: 0.82,
        phase: 1.6,
        r: 4.7,
        tint: "periwinkle",
        alphaSpeed: 0.8,
      },
      {
        nx: 0.38,
        ny: 0.33,
        depth: 1.12,
        phase: 2.4,
        r: 6.0,
        tint: "ice",
        alphaSpeed: 1.3,
      },
      {
        nx: 0.58,
        ny: 0.46,
        depth: 0.92,
        phase: 3.2,
        r: 5.0,
        tint: "slateBlue",
        alphaSpeed: 0.9,
      },
      {
        nx: 0.78,
        ny: 0.35,
        depth: 1.18,
        phase: 4.0,
        r: 6.0,
        tint: "cobalt",
        alphaSpeed: 1.1,
      },
      {
        nx: 1.03,
        ny: 0.43,
        depth: 1.08,
        phase: 5.4,
        r: 5.2,
        tint: "midnight",
        alphaSpeed: 0.8,
      },
      {
        nx: -0.02,
        ny: 0.66,
        depth: 0.95,
        phase: 1.0,
        r: 5.0,
        tint: "periwinkle",
        alphaSpeed: 1.1,
      },
      {
        nx: 0.19,
        ny: 0.76,
        depth: 1.18,
        phase: 1.9,
        r: 6.0,
        tint: "midnight",
        alphaSpeed: 0.9,
      },
      {
        nx: 0.4,
        ny: 0.65,
        depth: 0.8,
        phase: 2.7,
        r: 4.6,
        tint: "cobalt",
        alphaSpeed: 1.2,
      },
      {
        nx: 0.61,
        ny: 0.77,
        depth: 1.1,
        phase: 3.5,
        r: 5.8,
        tint: "ice",
        alphaSpeed: 1.0,
      },
      {
        nx: 0.82,
        ny: 0.67,
        depth: 0.86,
        phase: 4.3,
        r: 5.0,
        tint: "slateBlue",
        alphaSpeed: 1.25,
      },
      {
        nx: 1.02,
        ny: 0.75,
        depth: 0.85,
        phase: 5.7,
        r: 4.8,
        tint: "periwinkle",
        alphaSpeed: 1.15,
      },
      {
        nx: 0.08,
        ny: 0.96,
        depth: 1.05,
        phase: 1.4,
        r: 5.0,
        tint: "cobalt",
        alphaSpeed: 1.05,
      },
      {
        nx: 0.32,
        ny: 0.95,
        depth: 0.82,
        phase: 2.2,
        r: 4.5,
        tint: "ice",
        alphaSpeed: 1.2,
      },
      {
        nx: 0.56,
        ny: 0.96,
        depth: 1.08,
        phase: 3.0,
        r: 5.3,
        tint: "slateBlue",
        alphaSpeed: 0.85,
      },
      {
        nx: 0.8,
        ny: 0.95,
        depth: 0.88,
        phase: 3.8,
        r: 4.9,
        tint: "periwinkle",
        alphaSpeed: 1.15,
      },
      {
        nx: 0.98,
        ny: 0.94,
        depth: 1.02,
        phase: 4.6,
        r: 4.7,
        tint: "cobalt",
        alphaSpeed: 1.0,
      },
    ];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = Math.max(1, parent.clientWidth);
      height = Math.max(1, parent.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const getPalette = (tint) => {
      if (tint === "cobalt") {
        return {
          core: "rgba(29, 78, 216, 0.90)",
          glow: "rgba(37, 99, 235, 0.30)",
          line: "rgba(29, 78, 216, 0.58)",
          halo: "rgba(59, 130, 246, 0.18)",
        };
      }
      if (tint === "ice") {
        return {
          core: "rgba(2, 132, 199, 0.90)",
          glow: "rgba(125, 211, 252, 0.34)",
          line: "rgba(14, 165, 233, 0.54)",
          halo: "rgba(186, 230, 253, 0.20)",
        };
      }
      if (tint === "midnight") {
        return {
          core: "rgba(15, 23, 42, 0.90)",
          glow: "rgba(30, 58, 138, 0.26)",
          line: "rgba(30, 58, 138, 0.54)",
          halo: "rgba(59, 130, 246, 0.14)",
        };
      }
      if (tint === "periwinkle") {
        return {
          core: "rgba(79, 70, 229, 0.86)",
          glow: "rgba(165, 180, 252, 0.32)",
          line: "rgba(99, 102, 241, 0.54)",
          halo: "rgba(199, 210, 254, 0.18)",
        };
      }
      return {
        core: "rgba(30, 64, 175, 0.88)",
        glow: "rgba(147, 197, 253, 0.30)",
        line: "rgba(59, 130, 246, 0.54)",
        halo: "rgba(147, 197, 253, 0.16)",
      };
    };

    const drawFrame = (nowMs) => {
      const t = reducedMotion ? 1.0 : nowMs * 0.001;
      const p = scrollProgressRef.current - 0.5;
      ctx.clearRect(0, 0, width, height);

      const linkThreshold = Math.min(340, Math.max(210, width * 0.3));
      const motionScale = isMobileView ? 0.75 : 1;

      const pts = nodes.map((n) => {
        const parallaxY = reducedMotion ? 0 : -p * 44 * n.depth * motionScale;
        const parallaxX = reducedMotion
          ? 0
          : p * 24 * (n.depth - 0.82) * motionScale;
        const driftX = reducedMotion
          ? 0
          : Math.sin(t * (0.5 + n.alphaSpeed * 0.16) + n.phase) *
            16 *
            motionScale;
        const driftY = reducedMotion
          ? 0
          : Math.cos(t * (0.45 + n.alphaSpeed * 0.14) + n.phase * 1.25) *
            12 *
            motionScale;
        const pulse = reducedMotion
          ? 1
          : 0.86 + 0.24 * Math.sin(t * (1.05 + n.alphaSpeed * 0.4) + n.phase);
        const nodeAlpha = reducedMotion
          ? 0.85
          : 0.52 +
            0.44 *
              (0.5 + 0.5 * Math.sin(t * (0.8 + n.alphaSpeed * 0.5) + n.phase));

        const rawX = n.nx * width + parallaxX + driftX;
        const rawY = n.ny * height + parallaxY + driftY;

        return {
          x: Math.min(Math.max(rawX, -24), width + 24),
          y: Math.min(Math.max(rawY, -24), height + 24),
          r: isMobileView ? n.r * 0.92 : n.r,
          pulse,
          nodeAlpha,
          phase: n.phase,
          tint: n.tint,
        };
      });

      for (let i = 0; i < pts.length; i += 1) {
        for (let j = i + 1; j < pts.length; j += 1) {
          const dx = pts[j].x - pts[i].x;
          const dy = pts[j].y - pts[i].y;
          const dist = Math.hypot(dx, dy);

          if (dist < linkThreshold) {
            const proximity = Math.pow(1 - dist / linkThreshold, 0.72);
            const edgeWave = reducedMotion
              ? 0.8
              : 0.3 +
                0.7 *
                  (0.5 +
                    0.5 *
                      Math.sin(
                        t * (0.7 + ((i + j) % 4) * 0.2) +
                          (pts[i].phase + pts[j].phase) * 0.5,
                      ));

            const combinedAlpha = Math.min(
              0.92,
              (0.16 + proximity * 0.72) * edgeWave,
            );
            const palA = getPalette(pts[i].tint);
            const palB = getPalette(pts[j].tint);

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = palA.halo;
            ctx.globalAlpha = combinedAlpha * 0.65;
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.restore();

            const grad = ctx.createLinearGradient(
              pts[i].x,
              pts[i].y,
              pts[j].x,
              pts[j].y,
            );
            grad.addColorStop(0, palA.line);
            grad.addColorStop(1, palB.line);

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = grad;
            ctx.globalAlpha = combinedAlpha;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      pts.forEach((pt) => {
        const pal = getPalette(pt.tint);
        const outerR = pt.r * 3.4 * pt.pulse;

        ctx.save();
        ctx.globalAlpha = pt.nodeAlpha;

        const glowGrad = ctx.createRadialGradient(
          pt.x,
          pt.y,
          0.5,
          pt.x,
          pt.y,
          outerR,
        );
        glowGrad.addColorStop(0, pal.glow);
        glowGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, outerR, 0, Math.PI * 2);
        ctx.fillStyle = glowGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (0.94 + 0.12 * pt.pulse), 0, Math.PI * 2);
        ctx.fillStyle = pal.core;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(1.7, pt.r * 0.42), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
        ctx.fill();

        ctx.restore();
      });

      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());

    return () => {
      window.removeEventListener("resize", resize);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [reducedMotion, isMobileView]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-3 -inset-y-5 sm:-inset-x-4 sm:-inset-y-6 overflow-hidden select-none z-0"
    >
      <div
        style={{
          background:
            "linear-gradient(165deg, #EEF3FA 0%, #E7EEF8 52%, #ECEEF8 100%)",
        }}
        className="absolute inset-0"
      />
      <div
        style={{
          background:
            "radial-gradient(ellipse 84% 72% at 15% 20%, rgba(37, 99, 235, 0.15) 0%, rgba(125, 211, 252, 0.08) 58%, transparent 88%)",
        }}
        className="absolute inset-0"
      />
      <div
        style={{
          background:
            "radial-gradient(ellipse 82% 70% at 86% 78%, rgba(30, 58, 138, 0.13) 0%, rgba(165, 180, 252, 0.09) 60%, transparent 88%)",
        }}
        className="absolute inset-0"
      />
      <canvas ref={canvasRef} className="relative z-10 w-full h-full block" />
      <div
        style={{
          background:
            "linear-gradient(to bottom, #FFFFFF 0%, rgba(255, 255, 255, 0.48) 55%, rgba(255, 255, 255, 0) 100%)",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 h-10 sm:h-16 z-20"
      />
      <div
        style={{
          background:
            "linear-gradient(to top, #FBFBFD 0%, rgba(251, 251, 253, 0.48) 55%, rgba(251, 251, 253, 0) 100%)",
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 sm:h-16 z-20"
      />
    </div>
  );
};

/* KARTE: DEFAULT WEISS (NUR TEXT-ANIMATION), NUR LEADING CARD BEKOMMT FARBE */
const AppleLiquidCard = ({
  children,
  variant = "dark",
  className = "",
  isMobileView = false,
  reducedMotion = false,
  tintStyle = null,
}) => {
  const cardRef = useRef(null);
  const isDark = variant === "dark";
  const hasLeadingTint = !isDark && Boolean(tintStyle);

  return (
    <div
      ref={cardRef}
      style={
        isDark
          ? {
              backgroundColor: "#070A12",
              backgroundImage: DARK_BLUE_SILK_BACKGROUND,
              boxShadow:
                "0 22px 48px -18px rgba(6, 10, 22, 0.52), inset 0 1px 0 rgba(186, 204, 238, 0.22)",
            }
          : hasLeadingTint
            ? {
                ...tintStyle,
                boxShadow:
                  "0 18px 38px -16px rgba(15, 23, 42, 0.14), 0 2px 6px -1px rgba(15, 23, 42, 0.05), inset 0 1.5px 0 rgba(255, 255, 255, 0.95)",
              }
            : {
                boxShadow:
                  "0 16px 34px -16px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.03), inset 0 1.5px 0 rgba(255, 255, 255, 0.95)",
              }
      }
      className={`group relative overflow-hidden rounded-[28px] transition-all duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${
        isDark
          ? "border border-[#3B5584]/45 text-white hover:border-[#6A88BE]/60"
          : hasLeadingTint
            ? "border text-[#0B0B0C]"
            : "bg-white border border-[#E4E4E7] text-[#0B0B0C] hover:border-[#D4D4D8]"
      } ${isMobileView ? "will-change-transform" : ""} ${className}`}
    >
      {isDark && (
        <div
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(186, 204, 238, 0.34) 50%, transparent 100%)",
          }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] transition-opacity duration-180"
        />
      )}

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/* WIDER, CALM FLOATING ORBIT / DRIFT FOR MAIL & @ IN CONTACT */
const FLOATING_CONTACT_GLYPHS = [
  {
    id: "m1",
    type: "mail",
    left: "8%",
    top: "15%",
    size: 21,
    dx: 72,
    dy: -58,
    rot: 16,
    dur: 17,
    fadeDelay: 60,
    orbitDelay: 0,
  },
  {
    id: "a1",
    type: "at",
    left: "24%",
    top: "27%",
    size: 23,
    dx: -76,
    dy: 56,
    rot: -18,
    dur: 19,
    fadeDelay: 120,
    orbitDelay: -3.2,
  },
  {
    id: "m2",
    type: "mail",
    left: "76%",
    top: "16%",
    size: 20,
    dx: -68,
    dy: -62,
    rot: -15,
    dur: 18,
    fadeDelay: 180,
    orbitDelay: -5.8,
  },
  {
    id: "a2",
    type: "at",
    left: "88%",
    top: "35%",
    size: 25,
    dx: 66,
    dy: 64,
    rot: 18,
    dur: 20,
    fadeDelay: 240,
    orbitDelay: -2.1,
  },
  {
    id: "m3",
    type: "mail",
    left: "13%",
    top: "66%",
    size: 19,
    dx: 70,
    dy: -54,
    rot: 14,
    dur: 18.5,
    fadeDelay: 300,
    orbitDelay: -4.7,
  },
  {
    id: "a3",
    type: "at",
    left: "71%",
    top: "73%",
    size: 22,
    dx: -64,
    dy: -60,
    rot: -16,
    dur: 17.5,
    fadeDelay: 360,
    orbitDelay: -6.9,
  },
  {
    id: "m4",
    type: "mail",
    left: "85%",
    top: "76%",
    size: 20,
    dx: -62,
    dy: 56,
    rot: 13,
    dur: 19.5,
    fadeDelay: 420,
    orbitDelay: -3.9,
  },
  {
    id: "a4",
    type: "at",
    left: "32%",
    top: "82%",
    size: 20,
    dx: 68,
    dy: -52,
    rot: -15,
    dur: 18.2,
    fadeDelay: 480,
    orbitDelay: -5.4,
  },
];

/* MONOCHROME CONTACT SECTION – TEXT & MAILS FADEN AUF MOBILE EIN */
const FullscreenPullContactSection = ({
  contactSectionRef,
  experienceSectionRef,
  onPullProgressChange,
  email = "malte_reppke@web.de",
  copied = false,
  onCopyEmail,
  reducedMotion = false,
  isMobileView = false,
}) => {
  const [revealProgress, setRevealProgress] = useState(
    reducedMotion || isMobileView ? 1 : 0,
  );
  const [mobileFadedIn, setMobileFadedIn] = useState(Boolean(reducedMotion));
  const lastRoundedRef = useRef(reducedMotion || isMobileView ? 1 : 0);

  useEffect(() => {
    if (!isMobileView) {
      setMobileFadedIn(true);
      return;
    }
    if (reducedMotion) {
      setMobileFadedIn(true);
      return;
    }

    const node = contactSectionRef?.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setMobileFadedIn(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMobileFadedIn(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -20px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isMobileView, reducedMotion, contactSectionRef]);

  useEffect(() => {
    if (reducedMotion || isMobileView) {
      setRevealProgress(1);
      lastRoundedRef.current = 1;
      onPullProgressChange?.(0);
      return;
    }

    let rafId = null;

    const updateReveal = () => {
      rafId = null;
      const el = contactSectionRef?.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const expRect = experienceSectionRef?.current?.getBoundingClientRect();

      const sectionTravel = Math.max(el.offsetHeight - vh, 1);
      const contactBased = clamp01((vh - rect.top) / sectionTravel);

      let raw = contactBased;
      if (expRect && expRect.height > 0) {
        const expExitProgress = clamp01(
          -expRect.top / Math.max(expRect.height * 0.88, 1),
        );
        raw = clamp01(Math.max(contactBased * 0.72, expExitProgress));
      }

      const eased = raw * raw * (3 - 2 * raw);
      const rounded = Math.round(eased * 1000) / 1000;

      if (rounded !== lastRoundedRef.current) {
        lastRoundedRef.current = rounded;
        setRevealProgress(rounded);
        onPullProgressChange?.(rounded);
      }
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateReveal);
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    updateReveal();

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    contactSectionRef,
    experienceSectionRef,
    onPullProgressChange,
    reducedMotion,
    isMobileView,
  ]);

  const p = reducedMotion || isMobileView ? 1 : revealProgress;
  const topClipPercent = ((1 - p) * 86).toFixed(2);
  const sectionFadeOpacity =
    reducedMotion || isMobileView ? 1 : clamp01(0.18 + p * 0.92).toFixed(3);

  const titleScale = (0.94 + p * 0.06).toFixed(3);
  const titleTranslateY = Math.round((1 - p) * 18);

  const item1P = reducedMotion || isMobileView ? 1 : clamp01((p - 0.56) / 0.18);
  const item2P = reducedMotion || isMobileView ? 1 : clamp01((p - 0.68) / 0.18);
  const item3P = reducedMotion || isMobileView ? 1 : clamp01((p - 0.8) / 0.18);

  const subItems = [
    {
      key: "email",
      p: item1P,
      mobileDelay: 140,
      render: () => (
        <div className="py-3.5 flex items-center justify-between gap-3">
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-2 text-white hover:text-white/75 transition-colors duration-150 truncate"
          >
            <Mail className="w-4 h-4 shrink-0 text-white/70" />
            <span className="truncate">{email}</span>
          </a>

          <button
            type="button"
            onClick={onCopyEmail}
            aria-label="E-Mail-Adresse kopieren"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/70 hover:text-white transition-colors duration-150 cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Kopiert</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Kopieren</span>
              </>
            )}
          </button>
        </div>
      ),
    },
    {
      key: "github",
      p: item2P,
      mobileDelay: 220,
      render: () => (
        <a
          href="https://github.com/malte-reppke"
          target="_blank"
          rel="noreferrer"
          className="py-3.5 flex items-center justify-between gap-3 text-white/85 hover:text-white transition-colors duration-150"
        >
          <span className="inline-flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-white/70" />
            <span>GitHub</span>
          </span>
          <ArrowUpRight className="w-4 h-4 text-white/70" />
        </a>
      ),
    },
    {
      key: "linkedin",
      p: item3P,
      mobileDelay: 300,
      render: () => (
        <a
          href="https://www.linkedin.com/in/malte-reppke"
          target="_blank"
          rel="noreferrer"
          className="py-3.5 flex items-center justify-between gap-3 text-white/85 hover:text-white transition-colors duration-150"
        >
          <span className="inline-flex items-center gap-2">
            <Globe className="w-4 h-4 text-white/70" />
            <span>LinkedIn</span>
          </span>
          <ArrowUpRight className="w-4 h-4 text-white/70" />
        </a>
      ),
    },
  ];

  return (
    <section
      ref={contactSectionRef}
      id="contact"
      style={{
        backgroundColor: "#070708",
        backgroundImage: MONOCHROME_CONTACT_BACKGROUND,
      }}
      className={`relative text-[#FFFFFF] overflow-x-clip overscroll-y-none ${
        isMobileView ? "min-h-[100dvh]" : "h-[170vh]"
      }`}
    >
      <style>{`
        @keyframes mrContactFloatOrbitA {
          0% { transform: translate3d(0px, 0px, 0) rotate(0deg); }
          25% { transform: translate3d(calc(var(--dx, 68px) * 0.72), calc(var(--dy, -58px) * 0.95), 0) rotate(calc(var(--rot, 16deg) * 0.65)); }
          50% { transform: translate3d(var(--dx, 68px), calc(var(--dy, -58px) * 0.25), 0) rotate(var(--rot, 16deg)); }
          75% { transform: translate3d(calc(var(--dx, 68px) * 0.28), calc(var(--dy, -58px) * -0.65), 0) rotate(calc(var(--rot, 16deg) * 0.35)); }
          100% { transform: translate3d(0px, 0px, 0) rotate(0deg); }
        }
        @keyframes mrContactFloatOrbitB {
          0% { transform: translate3d(0px, 0px, 0) rotate(0deg); }
          25% { transform: translate3d(calc(var(--dx, 68px) * -0.75), calc(var(--dy, -58px) * -0.5), 0) rotate(calc(var(--rot, 16deg) * -0.65)); }
          50% { transform: translate3d(calc(var(--dx, 68px) * -0.25), calc(var(--dy, -58px) * -1), 0) rotate(calc(var(--rot, 16deg) * -1)); }
          75% { transform: translate3d(calc(var(--dx, 68px) * 0.45), calc(var(--dy, -58px) * -0.35), 0) rotate(calc(var(--rot, 16deg) * -0.3)); }
          100% { transform: translate3d(0px, 0px, 0) rotate(0deg); }
        }
      `}</style>

      <div
        className={
          isMobileView
            ? "min-h-[100dvh] w-full flex flex-col justify-center"
            : "sticky top-0 h-[100dvh] w-full overflow-hidden"
        }
      >
        <div
          style={
            isMobileView
              ? {
                  backgroundColor: "#070708",
                  backgroundImage: MONOCHROME_CONTACT_BACKGROUND,
                  opacity: 1,
                }
              : {
                  clipPath: `inset(${topClipPercent}% 0% 0% 0%)`,
                  backgroundColor: "#070708",
                  backgroundImage: MONOCHROME_CONTACT_BACKGROUND,
                  opacity: sectionFadeOpacity,
                }
          }
          className="relative w-full h-full min-h-[100dvh] text-[#FFFFFF] flex flex-col justify-center px-4 sm:px-8 lg:px-12 py-14"
        >
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)",
              backgroundSize: "88px 88px",
            }}
            className="pointer-events-none absolute inset-0"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {FLOATING_CONTACT_GLYPHS.map((g, index) => {
              const glyphShown = isMobileView
                ? reducedMotion || mobileFadedIn
                : reducedMotion || p > 0.15 + index * 0.06;

              const mobileDelay = reducedMotion ? 0 : g.fadeDelay;

              return (
                <span
                  key={g.id}
                  style={{
                    left: g.left,
                    top: g.top,
                    "--dx": `${g.dx}px`,
                    "--dy": `${g.dy}px`,
                    "--rot": `${g.rot}deg`,
                    opacity: glyphShown ? Math.min(0.22, p * 0.22) : 0,
                    transitionDelay: isMobileView
                      ? `${mobileDelay}ms`
                      : reducedMotion
                        ? "0ms"
                        : `${g.fadeDelay}ms`,
                    animation: reducedMotion
                      ? "none"
                      : `${index % 2 === 0 ? "mrContactFloatOrbitA" : "mrContactFloatOrbitB"} ${
                          g.dur
                        }s ease-in-out ${g.orbitDelay}s infinite`,
                  }}
                  className={`absolute text-white select-none ${
                    isMobileView
                      ? "transition-opacity duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      : "transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  }`}
                >
                  {g.type === "mail" ? (
                    <Mail
                      style={{ width: g.size, height: g.size }}
                      strokeWidth={1.5}
                    />
                  ) : (
                    <span
                      style={{ fontSize: `${g.size}px` }}
                      className="font-mono font-semibold leading-none block"
                    >
                      @
                    </span>
                  )}
                </span>
              );
            })}
          </div>

          <div className="relative z-10 flex flex-col items-center text-center w-full max-w-4xl mx-auto">
            <div className="overflow-hidden pb-1">
              <h2
                style={
                  reducedMotion
                    ? { opacity: 1, transform: "none" }
                    : isMobileView
                      ? {
                          opacity: mobileFadedIn ? 1 : 0,
                          transform: mobileFadedIn
                            ? "translate3d(0, 0, 0)"
                            : "translate3d(0, 14px, 0)",
                          transitionDelay: "50ms",
                        }
                      : {
                          opacity: clamp01(p * 1.45),
                          transform: `translate3d(0, ${titleTranslateY}px, 0) scale(${titleScale})`,
                          transformOrigin: "50% 65%",
                        }
                }
                className={`select-none font-bold tracking-[-0.045em] leading-[1.05] text-[#FFFFFF] text-4xl sm:text-6xl md:text-7xl lg:text-[82px] ${
                  reducedMotion
                    ? ""
                    : isMobileView
                      ? "transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                      : "transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                }`}
              >
                Kontakt
              </h2>
            </div>

            <div className="mt-10 sm:mt-14 w-full max-w-md border-t border-white/15 divide-y divide-white/15 text-xs sm:text-sm font-bold uppercase tracking-[0.14em]">
              {subItems.map((row) => {
                const rowShown = isMobileView
                  ? reducedMotion || mobileFadedIn
                  : true;
                const rowP = isMobileView ? (rowShown ? 1 : 0) : row.p;
                const rowY = reducedMotion
                  ? 0
                  : isMobileView
                    ? rowShown
                      ? 0
                      : 12
                    : Math.round((1 - rowP) * 18);

                return (
                  <div
                    key={row.key}
                    style={
                      reducedMotion
                        ? { opacity: 1, transform: "none" }
                        : {
                            opacity: rowP,
                            transform: `translate3d(0, ${rowY}px, 0)`,
                            transitionDelay: isMobileView
                              ? `${row.mobileDelay}ms`
                              : "0ms",
                          }
                    }
                    className={
                      reducedMotion
                        ? ""
                        : isMobileView
                          ? "transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                          : "transition-[transform,opacity] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                    }
                  >
                    {row.render()}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const TextReveal = ({
  children,
  delay = 0,
  yOffset = 14,
  className = "",
  reducedMotion = false,
  skipAnimation = false,
}) => {
  const noAnim = reducedMotion || skipAnimation;
  const [shown, setShown] = useState(Boolean(noAnim));
  const ref = useRef(null);

  useEffect(() => {
    if (noAnim) {
      setShown(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -18px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [noAnim]);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: noAnim ? "0ms" : `${delay}ms`,
        transform:
          noAnim || shown
            ? "translate3d(0, 0, 0)"
            : `translate3d(0, ${yOffset}px, 0)`,
      }}
      className={`${
        noAnim
          ? "opacity-100"
          : `transition-[transform,opacity] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
              shown ? "opacity-100" : "opacity-0"
            }`
      } ${className}`}
    >
      {children}
    </div>
  );
};

const MotivationSlideIn = ({
  children,
  from = "bottom",
  delay = 0,
  className = "",
  reducedMotion = false,
  skipAnimation = false,
}) => {
  const noAnim = reducedMotion || skipAnimation;
  const [visible, setVisible] = useState(Boolean(noAnim));
  const ref = useRef(null);

  useEffect(() => {
    if (noAnim) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [noAnim]);

  const initialTransform =
    from === "left"
      ? "translate3d(-32px, 8px, 0) scale(0.99)"
      : from === "right"
        ? "translate3d(32px, 8px, 0) scale(0.99)"
        : "translate3d(0, 26px, 0) scale(0.99)";

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: noAnim ? "0ms" : `${delay}ms`,
        transform:
          noAnim || visible
            ? "translate3d(0, 0, 0) scale(1)"
            : initialTransform,
      }}
      className={`${
        noAnim
          ? "opacity-100"
          : `transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
              visible ? "opacity-100" : "opacity-0"
            }`
      } ${className}`}
    >
      {children}
    </div>
  );
};

const RevealBlock = ({
  children,
  delay = 0,
  className = "",
  reducedMotion = false,
  skipAnimation = false,
}) => {
  const noAnim = reducedMotion || skipAnimation;
  const [visible, setVisible] = useState(Boolean(noAnim));
  const ref = useRef(null);

  useEffect(() => {
    if (noAnim) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -16px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [noAnim]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: noAnim ? "0ms" : `${delay}ms` }}
      className={`${
        noAnim
          ? "opacity-100 translate-y-0"
          : `transition-all duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`
      } ${className}`}
    >
      {children}
    </div>
  );
};

const HeadlineFlow = ({
  kicker,
  title,
  as: Tag = "h2",
  titleClassName = "mt-2 text-3xl sm:text-5xl font-bold tracking-[-0.04em] text-[#0B0B0C]",
  align = "left",
  reducedMotion = false,
  skipAnimation = false,
}) => {
  const noAnim = reducedMotion || skipAnimation;
  const [shown, setShown] = useState(Boolean(noAnim));
  const ref = useRef(null);

  useEffect(() => {
    if (noAnim) {
      setShown(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [noAnim]);

  return (
    <div ref={ref} className={align === "center" ? "text-center" : ""}>
      {kicker && (
        <div className="overflow-hidden">
          <span
            style={{ transitionDelay: noAnim ? "0ms" : "20ms" }}
            className={`block text-[11px] font-bold uppercase tracking-[0.2em] text-[#71717A] ${
              noAnim
                ? "opacity-100 translate-y-0"
                : `transition-all duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    shown
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-3"
                  }`
            }`}
          >
            {kicker}
          </span>
        </div>
      )}

      {title && (
        <div className="overflow-hidden pb-1">
          <Tag
            style={{ transitionDelay: noAnim ? "0ms" : "45ms" }}
            className={`${titleClassName} ${
              noAnim
                ? "opacity-100 translate-y-0"
                : `transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.19,1,0.22,1)] will-change-transform ${
                    shown
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-7"
                  }`
            }`}
          >
            {title}
          </Tag>
        </div>
      )}
    </div>
  );
};

const TIMELINE_PROJECTS = [
  {
    id: "provinzial-data-hub",
    brand: "provinzial",
    shortLabel: "PROVINZIAL",
    title: "Customer Data Hub & IT-DWH",
    roleBadge: "Data & AI Engineer",
    durationLabel: "seit Mai 2025",
    organization: "Provinzial Versicherung AG",
    previewUrl: "provinzial.de/suedwest/",
    previewImage: null,
    previewAlt: "Provinzial Südwest & Customer Data Hub",
    focusSummary:
      "Aufbau skalierbarer PySpark-Datenprodukte und eines Selektionsframeworks auf Azure Synapse sowie Agentic-Development-Workflows im IT-DWH.",
    skills: [
      CORE_SKILL_PILLS[1],
      CORE_SKILL_PILLS[2],
      CORE_SKILL_PILLS[0],
      CORE_SKILL_PILLS[3],
    ],
    secondaryPanels: [
      {
        title: "Provinzial Südwest & Qualtrics",
        previewUrl: "provinzial.de/suedwest/",
        variant: "secondary-a",
      },
      {
        title: "IT-DWH & OpenCode",
        previewUrl: "dwh.provinzial.de/opencode",
        variant: "secondary-b",
      },
    ],
  },
  {
    id: "vodafone-pageforge",
    brand: "vodafone",
    shortLabel: "VODAFONE",
    title: "Firmenkundenportal & PageForge",
    roleBadge: "Backend & Data Integration",
    durationLabel: "> 2 Jahre",
    organization: "Vodafone GmbH",
    previewUrl: "vodafone.de/business",
    previewImage: null,
    previewAlt: "Vodafone Business Landingpage & Firmenkundenportal",
    focusSummary:
      "Datenintegration, Node.js-Vertrags-Microservices und CI/CD-Automatisierung für das Firmenkundenportal sowie über 200 Business-Websites.",
    skills: [
      CORE_SKILL_PILLS[6],
      CORE_SKILL_PILLS[4],
      CORE_SKILL_PILLS[8],
      CORE_SKILL_PILLS[0],
    ],
    secondaryPanels: [
      {
        title: "Node.js Microservices",
        previewUrl: "api.vodafone.de/contracts",
        variant: "secondary-a",
      },
      {
        title: "PageForge · 200+ Sites",
        previewUrl: "pageforge.vodafone.de",
        variant: "secondary-b",
      },
    ],
  },
  {
    id: "controlexpert-easyclaim",
    brand: "controlexpert",
    shortLabel: "CONTROLEXPERT",
    title: "EasyClaim & BI-Plattform",
    roleBadge: "Software & BI Engineering",
    durationLabel: "> 10 Jahre",
    organization: "ControlExpert GmbH",
    previewUrl: "easyclaim.controlexpert.com",
    previewImage: null,
    previewAlt: "ControlExpert EasyClaim digitale Schadenaufnahme",
    focusSummary:
      "Entwicklung der digitalen Schadenaufnahme EasyClaim (React.js & .NET C#) sowie Aufbau von Data-Warehouse- und Tableau-Reporting-Lösungen.",
    skills: [
      CORE_SKILL_PILLS[4],
      CORE_SKILL_PILLS[5],
      CORE_SKILL_PILLS[3],
      CORE_SKILL_PILLS[9],
    ],
    secondaryPanels: [
      {
        title: "EasyClaim Schadenaufnahme",
        previewUrl: "app.easyclaim.controlexpert.com",
        variant: "secondary-a",
      },
      {
        title: "Data Warehouse & Tableau BI",
        previewUrl: "bi.controlexpert.com/kpis",
        variant: "secondary-b",
      },
    ],
  },
];

/* PROJECT DETAIL MODAL */
const ProjectDetailModal = ({ project, onClose, reducedMotion = false }) => {
  const [hoveredPillGroup, setHoveredPillGroup] = useState(false);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const theme = BRAND_THEME[project.brand] || BRAND_THEME.provinzial;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} – Projektdetails`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-8 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ borderColor: `${theme.color}45` }}
        className="relative w-full max-w-4xl rounded-[32px] bg-white border-2 shadow-2xl p-6 sm:p-10 my-auto space-y-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Projekt-Ansicht schließen"
          className="absolute top-5 right-5 sm:top-7 sm:right-7 w-10 h-10 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] flex items-center justify-center text-[#0B0B0C] transition-colors duration-150 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center max-w-2xl mx-auto pt-2 space-y-2.5">
          <div
            style={{ color: theme.color }}
            className="flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]"
          >
            <span>{project.shortLabel}</span>
            <span>·</span>
            <span>{project.durationLabel}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.04em] text-[#0B0B0C] leading-tight">
            {project.title}
          </h2>

          <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
            {project.focusSummary}
          </p>
        </div>

        <div
          onMouseEnter={() => setHoveredPillGroup(true)}
          onMouseLeave={() => setHoveredPillGroup(false)}
          className="flex justify-center"
        >
          <SkillChainList
            skills={project.skills}
            projectWaveActive={hoveredPillGroup}
            reducedMotion={reducedMotion}
            centered
            accentColor={theme.color}
          />
        </div>

        <div className="space-y-5">
          <MacProjectMonitor
            brand={project.brand}
            previewImage={project.previewImage}
            previewAlt={project.previewAlt}
            previewUrl={project.previewUrl}
            large
            variant="primary"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {project.secondaryPanels.map((panel) => (
              <div
                key={panel.title}
                style={{ borderColor: `${theme.color}30` }}
                className="rounded-2xl bg-[#FBFBFD] border p-4 space-y-3"
              >
                <MacProjectMonitor
                  brand={project.brand}
                  previewImage={null}
                  previewAlt={panel.title}
                  previewUrl={panel.previewUrl}
                  variant={panel.variant}
                />
                <p className="text-xs font-bold text-[#0B0B0C] text-center">
                  {panel.title}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={BRAND_URLS[project.brand]}
              target="_blank"
              rel="noreferrer"
              style={{ backgroundColor: theme.color }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity duration-150"
            >
              <span>{project.organization}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

/* PROJECT CAROUSEL */
const ProjectsViewportCarousel = ({
  projects,
  activeIndex,
  onSelectIndex,
  onOpenProject,
  reducedMotion = false,
  isMobileView = false,
}) => {
  const [dragDeltaX, setDragDeltaX] = useState(0);
  const dragRef = useRef({
    startX: 0,
    startY: 0,
    dragging: false,
    moved: false,
  });
  const total = projects.length;

  const goPrev = () => {
    onSelectIndex((activeIndex - 1 + total) % total);
  };

  const goNext = () => {
    onSelectIndex((activeIndex + 1) % total);
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      dragging: true,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      dragRef.current.moved = true;
      setDragDeltaX(Math.max(-140, Math.min(140, dx)));
    }
  };

  const handlePointerUp = () => {
    if (!dragRef.current.dragging) return;
    const dx = dragDeltaX;
    dragRef.current.dragging = false;
    setDragDeltaX(0);

    if (Math.abs(dx) > 40) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const getRelativeOffset = (index) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const activeProject = projects[activeIndex] || projects[0];
  const activeTheme =
    BRAND_THEME[activeProject.brand] || BRAND_THEME.provinzial;

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: "pan-y" }}
      className="relative overflow-hidden py-4 sm:py-8 select-none"
    >
      <div className="relative flex items-center justify-center min-h-[385px] sm:min-h-[435px]">
        {projects.map((project, idx) => {
          const offset = getRelativeOffset(idx);
          const isCenter = offset === 0;
          const isSide = Math.abs(offset) === 1;
          const theme = BRAND_THEME[project.brand] || BRAND_THEME.provinzial;

          const baseTranslatePercent = isCenter
            ? 0
            : isMobileView
              ? offset * 92
              : offset * 114;
          const rotateDeg = isCenter
            ? dragDeltaX * 0.025
            : isMobileView
              ? offset * 5
              : offset * 6;
          const translateY = isCenter ? 0 : isMobileView ? 14 : 18;
          const scale = isCenter ? 1 : isMobileView ? 0.87 : 0.88;
          const opacity = isCenter
            ? 1
            : isSide
              ? isMobileView
                ? 0.8
                : 0.86
              : 0;
          const zIndex = isCenter ? 20 : isSide ? 10 : 0;

          return (
            <div
              key={project.id}
              className={`flex flex-col items-center ${
                isCenter
                  ? "relative w-[72%] sm:w-[54%] md:w-[43%] lg:w-[37%] max-w-[440px]"
                  : "absolute w-[72%] sm:w-[54%] md:w-[43%] lg:w-[37%] max-w-[440px]"
              } ${
                reducedMotion
                  ? ""
                  : "transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              }`}
              style={{
                transform: `translate3d(calc(${baseTranslatePercent}% + ${dragDeltaX * 0.48}px), ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                opacity,
                zIndex,
                pointerEvents: Math.abs(offset) <= 1 ? "auto" : "none",
              }}
            >
              <div
                onClick={() => {
                  if (dragRef.current.moved) {
                    dragRef.current.moved = false;
                    return;
                  }
                  if (isCenter) {
                    onOpenProject(project);
                  } else {
                    onSelectIndex(idx);
                  }
                }}
                role="button"
                tabIndex={isCenter ? 0 : -1}
                onKeyDown={(e) => {
                  if (isCenter && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onOpenProject(project);
                  }
                }}
                aria-label={
                  isCenter
                    ? `${project.title} – Projektdetails öffnen`
                    : `${project.title} in den Fokus holen`
                }
                style={{
                  backgroundColor: `${theme.color}08`,
                  borderColor: isCenter
                    ? `${theme.color}55`
                    : `${theme.color}28`,
                }}
                className={`w-full rounded-[32px] border p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6 cursor-pointer ${
                  isCenter
                    ? "shadow-[0_24px_54px_-22px_rgba(11,11,12,0.16)]"
                    : "shadow-2xs hover:opacity-95"
                } transition-all duration-150`}
              >
                <div className="flex items-center justify-between gap-2">
                  <BrandWordmark brand={project.brand} href={false} />
                  <span
                    style={{ color: theme.color }}
                    className="text-xs font-bold"
                  >
                    {project.durationLabel}
                  </span>
                </div>

                <div>
                  <span
                    style={{ color: theme.color }}
                    className="block text-[11px] font-bold uppercase tracking-[0.16em]"
                  >
                    {project.roleBadge}
                  </span>
                  <h3 className="mt-1.5 text-lg sm:text-xl font-bold tracking-[-0.03em] text-[#0B0B0C] leading-snug">
                    {project.title}
                  </h3>
                </div>

                <div className="pt-1 pb-2">
                  <MacProjectMonitor
                    brand={project.brand}
                    previewImage={project.previewImage}
                    previewAlt={project.previewAlt}
                    previewUrl={project.previewUrl}
                    variant="primary"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isCenter) onOpenProject(project);
                  else onSelectIndex(idx);
                }}
                style={
                  isCenter
                    ? { backgroundColor: theme.color }
                    : { color: theme.color, borderColor: `${theme.color}35` }
                }
                className={`mt-5 sm:mt-6 px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] transition-all duration-150 cursor-pointer ${
                  isCenter
                    ? "text-white shadow-xs hover:opacity-90"
                    : "bg-white border hover:bg-[#FAFAFA]"
                }`}
              >
                {project.shortLabel}
              </button>
            </div>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="mt-4 sm:mt-5 flex items-center justify-center gap-1.5"
      >
        {projects.map((proj, idx) => {
          const active = idx === activeIndex;
          return (
            <span
              key={proj.id}
              style={
                active ? { backgroundColor: activeTheme.color } : undefined
              }
              className={`h-1.5 rounded-full transition-all duration-150 ${
                active ? "w-6" : "w-1.5 bg-[#D4D4D8]"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

const SECTIONS_FLOW = [
  { id: "hero-stage", nextTitle: "" },
  { id: "work", nextTitle: "Was mich motiviert" },
  { id: "motivation", nextTitle: "Stationen & Kernkompetenzen" },
  { id: "experience", nextTitle: "Kontakt" },
  { id: "contact", nextTitle: "Nach oben ↑" },
];

export default function App() {
  const [splitProgress, setSplitProgress] = useState(0);
  const [pageProgress, setPageProgress] = useState(0);
  const [activeSecIdx, setActiveSecIdx] = useState(0);
  const [contactPullProgress, setContactPullProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [activeCarouselIdx, setActiveCarouselIdx] = useState(0);
  const [selectedModalProject, setSelectedModalProject] = useState(null);
  const [openCompanyIds, setOpenCompanyIds] = useState(() => ({}));
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [motivationCardOrder, setMotivationCardOrder] =
    useState(DEFAULT_CARD_ORDER);
  const [leadingCardTint, setLeadingCardTint] = useState("none");

  const heroStageRef = useRef(null);
  const motivationSectionRef = useRef(null);
  const experienceSectionRef = useRef(null);
  const contactSectionRef = useRef(null);

  const cardSlotRefs = useRef({});
  const prevCardRectsRef = useRef({});
  const mobileScrollTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (mobileScrollTimerRef.current) {
        window.clearTimeout(mobileScrollTimerRef.current);
      }
    };
  }, []);

  const handleReorderMotivationCards = (nextOrder) => {
    const rects = {};
    Object.entries(cardSlotRefs.current).forEach(([id, el]) => {
      if (el) rects[id] = el.getBoundingClientRect();
    });
    prevCardRectsRef.current = rects;
    setMotivationCardOrder(nextOrder);
  };

  /* +0,5 s (525 ms) länger verzögerter Sprung zur Leading Card auf Mobile */
  const scrollToLeadingCardOnMobile = (targetOrder = motivationCardOrder) => {
    if (!isMobileView) return;
    if (mobileScrollTimerRef.current) {
      window.clearTimeout(mobileScrollTimerRef.current);
    }
    const topCardId =
      Array.isArray(targetOrder) && targetOrder[0]
        ? targetOrder[0]
        : motivationCardOrder[0];

    mobileScrollTimerRef.current = window.setTimeout(() => {
      const targetEl = cardSlotRefs.current[topCardId];
      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "center",
        });
      }
    }, 525);
  };

  useLayoutEffect(() => {
    const prevRects = prevCardRectsRef.current;
    if (!prevRects || Object.keys(prevRects).length === 0) return;

    if (reducedMotion) {
      prevCardRectsRef.current = {};
      return;
    }

    const movingEls = [];
    motivationCardOrder.forEach((id) => {
      const el = cardSlotRefs.current[id];
      const prev = prevRects[id];
      if (!el || !prev) return;
      const next = el.getBoundingClientRect();
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.style.transition = "none";
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.985)`;
        movingEls.push(el);
      }
    });

    prevCardRectsRef.current = {};

    if (movingEls.length > 0) {
      void document.body.offsetHeight;
      window.requestAnimationFrame(() => {
        movingEls.forEach((el) => {
          el.style.transition =
            "transform 190ms cubic-bezier(0.22, 1, 0.36, 1)";
          el.style.transform = "translate3d(0, 0, 0) scale(1)";
        });
      });
    }
  }, [motivationCardOrder, reducedMotion]);

  const toggleCompanyCard = (companyId) => {
    setOpenCompanyIds((prev) => ({ ...prev, [companyId]: !prev[companyId] }));
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateMobileFlag = () => {
      const coarse = window.matchMedia
        ? window.matchMedia("(pointer: coarse)").matches
        : false;
      const tabletOrMobile = window.innerWidth < 1024;
      setIsMobileView(coarse || tabletOrMobile);
    };
    updateMobileFlag();
    window.addEventListener("resize", updateMobileFlag);
    return () => window.removeEventListener("resize", updateMobileFlag);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    let iconLink = document.querySelector('link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement("link");
      iconLink.rel = "icon";
      document.head.appendChild(iconLink);
    }
    iconLink.type = "image/svg+xml";
    iconLink.href = `data:image/svg+xml,${encodeURIComponent(SUBTLE_FAVICON_SVG)}`;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const onChange = (event) => setReducedMotion(event.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    const linkId = "malte-reppke-editorial-font";
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    let rafId = null;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const maxScroll = Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1,
        );
        setPageProgress(clamp01(scrollY / maxScroll));

        if (heroStageRef.current) {
          const rect = heroStageRef.current.getBoundingClientRect();
          const travel = Math.max(rect.height - window.innerHeight, 1);
          setSplitProgress(clamp01(-rect.top / travel));
        }

        const probe = scrollY + window.innerHeight * 0.42;
        let currentIdx = 0;
        SECTIONS_FLOW.forEach((sec, idx) => {
          const el = document.getElementById(sec.id);
          if (el && el.offsetTop <= probe) {
            currentIdx = idx;
          }
        });
        setActiveSecIdx(currentIdx);
        rafId = null;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToSection = (id) => {
    if (id === "contact") {
      const el = contactSectionRef.current;
      const vh = window.innerHeight || 1;
      const targetY = el
        ? el.offsetTop + Math.max(el.offsetHeight - vh, 0)
        : Math.max(0, document.documentElement.scrollHeight - vh);
      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? "auto" : "smooth",
      });
      return;
    }

    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const handleNextPill = () => {
    if (activeSecIdx >= SECTIONS_FLOW.length - 1) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    } else {
      jumpToSection(SECTIONS_FLOW[activeSecIdx + 1].id);
    }
  };

  const handleCopyEmail = () => {
    const email = "malte_reppke@web.de";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const progress = reducedMotion ? clamp01(splitProgress * 1.4) : splitProgress;
  const heroExit = easeOutCubic(clamp01(progress / 0.36));
  const heroOpacity = 1 - heroExit;
  const heroTranslateY = reducedMotion ? 0 : -heroExit * 36;

  const splitAmount = easeOutCubic(clamp01((progress - 0.08) / 0.76));
  const leftOffset = -splitAmount * 68;
  const rightOffset = splitAmount * 68;
  const curtainScale = reducedMotion ? 1 : 1 + splitAmount * 0.12;
  const curtainBlur = reducedMotion ? 0 : splitAmount * 16;
  const curtainOpacity = 1 - clamp01((progress - 0.42) / 0.52);

  const revealEase = easeOutCubic(clamp01((progress - 0.34) / 0.56));
  const revealedTitleOpacity = revealEase;
  const revealedTitleScale = reducedMotion ? 1 : 0.93 + revealEase * 0.07;
  const revealedTitleY = reducedMotion ? 0 : (1 - revealEase) * 28;

  const anchorVisible = reducedMotion || activeSecIdx >= 1;

  const activeSectionObj = SECTIONS_FLOW[activeSecIdx] || SECTIONS_FLOW[0];

  const expFadeFactor =
    reducedMotion || isMobileView ? 0 : clamp01(contactPullProgress * 1.35);

  const expContentOpacity = isMobileView
    ? 1
    : (1 - expFadeFactor * 0.88).toFixed(3);
  const expContentShiftY = isMobileView ? 0 : Math.round(-expFadeFactor * 26);
  const expContentScale = isMobileView
    ? 1
    : (1 - expFadeFactor * 0.025).toFixed(4);

  const navItems = [
    { id: "work", label: "Projekte" },
    { id: "motivation", label: "Motivation" },
    { id: "experience", label: "Stationen" },
    { id: "contact", label: "Kontakt" },
  ];

  const leadingCardId = motivationCardOrder[0];
  const activeTintStyle = CARD_GRADIENT_TINTS[leadingCardTint]?.style || null;

  const orderedMotivationCardElements = motivationCardOrder.map(
    (cardId, idx) => {
      const isBottomFullWidth = idx === motivationCardOrder.length - 1;
      const colSpanClass = isBottomFullWidth
        ? "lg:col-span-12"
        : "lg:col-span-6";

      if (cardId === "ai-products") {
        return (
          <div
            key="ai-products"
            ref={(el) => {
              cardSlotRefs.current["ai-products"] = el;
            }}
            className={`${colSpanClass} h-full will-change-transform`}
          >
            <MotivationSlideIn
              from="left"
              delay={20}
              reducedMotion={reducedMotion}
              className="h-full"
            >
              <AppleLiquidCard
                variant="liquid"
                isMobileView={isMobileView}
                reducedMotion={reducedMotion}
                tintStyle={
                  leadingCardId === "ai-products" ? activeTintStyle : null
                }
                className="h-full"
              >
                <div className="h-full p-7 sm:p-9 flex flex-col justify-between">
                  <div>
                    <TextReveal delay={35} reducedMotion={reducedMotion}>
                      <div className="w-11 h-11 rounded-2xl bg-white border border-[#E4E4E7] flex items-center justify-center mb-7 shadow-2xs">
                        <Cpu className="w-5 h-5 text-[#0B0B0C]" />
                      </div>
                    </TextReveal>

                    <TextReveal
                      delay={50}
                      yOffset={10}
                      reducedMotion={reducedMotion}
                    >
                      <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                        AI Produkte
                      </span>
                    </TextReveal>

                    <TextReveal
                      delay={65}
                      yOffset={16}
                      reducedMotion={reducedMotion}
                    >
                      <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.035em] leading-[1.15] text-[#0B0B0C]">
                        Datenprodukte &amp; AI-Lösungen, die im Alltag helfen
                      </h2>
                    </TextReveal>

                    <TextReveal
                      delay={80}
                      yOffset={14}
                      reducedMotion={reducedMotion}
                    >
                      <p className="mt-4 text-sm sm:text-base text-[#52525B] leading-relaxed">
                        Mich reizt es, aus komplexen Datenlandschaften stabile
                        Datenprodukte und praxistaugliche AI-Lösungen zu bauen –
                        keine theoretischen Spielereien, sondern Werkzeuge, die
                        Teams im Alltag spürbar entlasten.
                      </p>
                    </TextReveal>
                  </div>

                  <TextReveal
                    delay={95}
                    yOffset={10}
                    reducedMotion={reducedMotion}
                  >
                    <div className="mt-8 pt-6 border-t border-[#E4E4E7] text-xs sm:text-sm font-medium text-[#71717A]">
                      PySpark · Azure Synapse · Datenprodukte · AI Engineering
                    </div>
                  </TextReveal>
                </div>
              </AppleLiquidCard>
            </MotivationSlideIn>
          </div>
        );
      }

      if (cardId === "agile-team") {
        return (
          <div
            key="agile-team"
            ref={(el) => {
              cardSlotRefs.current["agile-team"] = el;
            }}
            className={`${colSpanClass} h-full will-change-transform`}
          >
            <MotivationSlideIn
              from="left"
              delay={45}
              reducedMotion={reducedMotion}
              className="h-full"
            >
              <AppleLiquidCard
                variant="liquid"
                isMobileView={isMobileView}
                reducedMotion={reducedMotion}
                tintStyle={
                  leadingCardId === "agile-team" ? activeTintStyle : null
                }
                className="h-full"
              >
                <div className="h-full p-7 sm:p-9 flex flex-col justify-between">
                  <div>
                    <TextReveal delay={55} reducedMotion={reducedMotion}>
                      <div className="w-11 h-11 rounded-2xl bg-white border border-[#E4E4E7] flex items-center justify-center mb-7 shadow-2xs">
                        <Users className="w-5 h-5 text-[#0B0B0C]" />
                      </div>
                    </TextReveal>

                    <TextReveal
                      delay={70}
                      yOffset={10}
                      reducedMotion={reducedMotion}
                    >
                      <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                        Agile
                      </span>
                    </TextReveal>

                    <TextReveal
                      delay={85}
                      yOffset={16}
                      reducedMotion={reducedMotion}
                    >
                      <h3 className="mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.035em] leading-[1.15] text-[#0B0B0C]">
                        Gemeinsam im Team &amp; agil zum Ziel
                      </h3>
                    </TextReveal>

                    <TextReveal
                      delay={100}
                      yOffset={14}
                      reducedMotion={reducedMotion}
                    >
                      <p className="mt-4 text-sm sm:text-base text-[#52525B] leading-relaxed">
                        Die besten Ergebnisse entstehen im direkten Austausch.
                        Ich arbeite gerne agil, teile Wissen offen im Team und
                        habe bisher jede Lösung gemeinsam mit Fachbereich und
                        Entwicklung Schritt für Schritt ins Ziel gebracht.
                      </p>
                    </TextReveal>
                  </div>

                  <TextReveal
                    delay={115}
                    yOffset={10}
                    reducedMotion={reducedMotion}
                  >
                    <div className="mt-8 pt-6 border-t border-[#E4E4E7] text-xs sm:text-sm font-medium text-[#71717A]">
                      Enablement · Scrum · Wissenstransfer
                    </div>
                  </TextReveal>
                </div>
              </AppleLiquidCard>
            </MotivationSlideIn>
          </div>
        );
      }

      if (cardId === "pipelines") {
        return (
          <div
            key="pipelines"
            ref={(el) => {
              cardSlotRefs.current["pipelines"] = el;
            }}
            className={`${colSpanClass} h-full will-change-transform`}
          >
            <MotivationSlideIn
              from="right"
              delay={35}
              reducedMotion={reducedMotion}
              className="h-full"
            >
              <AppleLiquidCard
                variant="liquid"
                isMobileView={isMobileView}
                reducedMotion={reducedMotion}
                tintStyle={
                  leadingCardId === "pipelines" ? activeTintStyle : null
                }
                className="h-full"
              >
                <div className="h-full p-7 sm:p-9 flex flex-col justify-between">
                  <div>
                    <TextReveal delay={50} reducedMotion={reducedMotion}>
                      <div className="w-11 h-11 rounded-2xl bg-white border border-[#E4E4E7] flex items-center justify-center mb-7 shadow-2xs">
                        <Database className="w-5 h-5 text-[#0B0B0C]" />
                      </div>
                    </TextReveal>

                    <TextReveal
                      delay={65}
                      yOffset={10}
                      reducedMotion={reducedMotion}
                    >
                      <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                        Automatisierung
                      </span>
                    </TextReveal>

                    <TextReveal
                      delay={80}
                      yOffset={16}
                      reducedMotion={reducedMotion}
                    >
                      <h3 className="mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.035em] leading-[1.15] text-[#0B0B0C]">
                        Klare Abläufe &amp; saubere Automatisierung
                      </h3>
                    </TextReveal>

                    <TextReveal
                      delay={95}
                      yOffset={14}
                      reducedMotion={reducedMotion}
                    >
                      <p className="mt-4 text-sm sm:text-base text-[#52525B] leading-relaxed">
                        Wiederkehrende Handarbeit bremst aus und macht anfällig
                        für Fehler. Deshalb automatisiere ich Datenstrecken,
                        Tests und Deployments so sauber, dass Pipelines
                        reproduzierbar laufen und Raum für neue Ideen bleibt.
                      </p>
                    </TextReveal>
                  </div>

                  <TextReveal
                    delay={110}
                    yOffset={10}
                    reducedMotion={reducedMotion}
                  >
                    <div className="mt-8 pt-6 border-t border-[#E4E4E7] text-xs sm:text-sm font-medium text-[#71717A]">
                      Reproduzierbarkeit · Qualität · Automatisierung
                    </div>
                  </TextReveal>
                </div>
              </AppleLiquidCard>
            </MotivationSlideIn>
          </div>
        );
      }

      return (
        <div
          key="end-to-end"
          ref={(el) => {
            cardSlotRefs.current["end-to-end"] = el;
          }}
          className={`${colSpanClass} h-full will-change-transform`}
        >
          <MotivationSlideIn
            from="right"
            delay={65}
            reducedMotion={reducedMotion}
            className="h-full"
          >
            <AppleLiquidCard
              variant="liquid"
              isMobileView={isMobileView}
              reducedMotion={reducedMotion}
              tintStyle={
                leadingCardId === "end-to-end" ? activeTintStyle : null
              }
              className="h-full"
            >
              <div className="h-full p-7 sm:p-9 flex flex-col justify-between">
                <div>
                  <TextReveal delay={75} reducedMotion={reducedMotion}>
                    <div className="w-11 h-11 rounded-2xl bg-white border border-[#E4E4E7] flex items-center justify-center mb-7 shadow-2xs">
                      <Layers className="w-5 h-5 text-[#0B0B0C]" />
                    </div>
                  </TextReveal>

                  <TextReveal
                    delay={85}
                    yOffset={10}
                    reducedMotion={reducedMotion}
                  >
                    <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                      End2End
                    </span>
                  </TextReveal>

                  <TextReveal
                    delay={95}
                    yOffset={16}
                    reducedMotion={reducedMotion}
                  >
                    <h3 className="mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.035em] leading-[1.15] text-[#0B0B0C]">
                      Vom Datenmodell bis in den produktiven Betrieb
                    </h3>
                  </TextReveal>

                  <TextReveal
                    delay={105}
                    yOffset={14}
                    reducedMotion={reducedMotion}
                  >
                    <p className="mt-4 text-sm sm:text-base text-[#52525B] leading-relaxed">
                      Ich denke Themen gerne von Anfang bis Ende mit – von der
                      ersten Datenquelle über APIs und Pipelines bis zur
                      fertigen Anwendung. So greift alles sauber ineinander und
                      landet verlässlich im produktiven Betrieb.
                    </p>
                  </TextReveal>
                </div>

                <TextReveal
                  delay={115}
                  yOffset={10}
                  reducedMotion={reducedMotion}
                >
                  <div className="mt-8 pt-6 border-t border-[#E4E4E7] text-xs sm:text-sm font-medium text-[#71717A]">
                    Data Products · AI Systems · Pipelines · Analytics
                  </div>
                </TextReveal>
              </div>
            </AppleLiquidCard>
          </MotivationSlideIn>
        </div>
      );
    },
  );

  const terminalGridSlot = (
    <div
      key="opencode-terminal-grid-slot"
      className="order-last lg:order-none lg:col-span-6 h-full will-change-transform"
    >
      <MotivationSlideIn
        from="right"
        delay={55}
        reducedMotion={reducedMotion}
        className="h-full"
      >
        <OpenCodeMacAgentCard
          cardOrder={motivationCardOrder}
          onChangeOrder={handleReorderMotivationCards}
          leadingTint={leadingCardTint}
          onChangeLeadingTint={setLeadingCardTint}
          onMobileActionSelect={scrollToLeadingCardOnMobile}
          reducedMotion={reducedMotion}
        />
      </MotivationSlideIn>
    </div>
  );

  const gridItems = [
    ...orderedMotivationCardElements.slice(0, 3),
    terminalGridSlot,
    ...orderedMotivationCardElements.slice(3),
  ];

  return (
    <div
      style={{
        fontFamily:
          '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
      }}
      className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#0B0B0C] selection:bg-[#0B0B0C] selection:text-white antialiased"
    >
      <CvCustomizerModal
        open={cvModalOpen}
        onClose={() => setCvModalOpen(false)}
      />

      <ProjectDetailModal
        project={selectedModalProject}
        onClose={() => setSelectedModalProject(null)}
        reducedMotion={reducedMotion}
      />

      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none">
        <div
          className="h-full bg-[#0B0B0C] transition-[width] duration-100 ease-out"
          style={{ width: `${pageProgress * 100}%` }}
        />
      </div>

      {/* 1. TOP HERO SECTION */}
      <section
        id="hero-stage"
        ref={heroStageRef}
        className="relative h-[215vh] sm:h-[225vh] bg-[#FFFFFF]"
      >
        <div className="sticky top-0 h-[100dvh] min-h-[680px] lg:min-h-[760px] w-full overflow-hidden bg-[#FFFFFF] flex flex-col justify-center">
          <div
            style={{
              opacity: revealedTitleOpacity,
              transform: `translate3d(0, ${revealedTitleY}px, 0) scale(${revealedTitleScale})`,
            }}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-5 max-w-5xl mx-auto will-change-transform"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#71717A] mb-3">
              MEINE ARBEIT
            </span>

            <h2 className="text-3xl sm:text-6xl md:text-[68px] font-bold tracking-[-0.045em] text-[#0B0B0C] leading-[1.05]">
              Belastbare Datenprodukte und AI-Workflows für das Unternehmen.
            </h2>

            <p className="mt-5 max-w-2xl text-sm sm:text-lg text-[#52525B] font-medium leading-relaxed">
              Von Customer-Data-Hubs und Microservices bis hin zum digitalen
              InsurTech-Projekt – strukturiert, verlässlich und praxistauglich
              umgesetzt.
            </p>

            <div className="mt-7">
              <span className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#0B0B0C] text-white text-xs sm:text-sm font-bold shadow-sm">
                <span>Zu den Projekten</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div className="relative z-20 w-full max-w-6xl lg:max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div
              style={{ pointerEvents: heroOpacity < 0.2 ? "none" : "auto" }}
              className="relative rounded-[28px] sm:rounded-[40px] min-h-[610px] sm:min-h-[670px] lg:min-h-[750px] xl:min-h-[790px] flex flex-col justify-between overflow-visible"
            >
              <div
                style={{
                  opacity: curtainOpacity,
                  filter: curtainBlur > 0.2 ? `blur(${curtainBlur}px)` : "none",
                }}
                className="absolute inset-0 rounded-[28px] sm:rounded-[40px] overflow-visible pointer-events-none will-change-transform"
              >
                <div
                  style={{
                    clipPath: "inset(0 49.8% 0 0 round 28px 0 0 28px)",
                    transform: `translate3d(${leftOffset}%, 0, 0) scale(${curtainScale})`,
                  }}
                  className="absolute inset-0 rounded-[28px] sm:rounded-[40px] overflow-hidden shadow-[0_24px_70px_-15px_rgba(11,11,12,0.32)] will-change-transform"
                >
                  <WebGLSilkMarble paused={reducedMotion} />
                  <div
                    style={{ opacity: splitAmount * 0.85 }}
                    className="absolute inset-y-0 right-0 w-24 sm:w-32 bg-gradient-to-l from-white via-white/70 to-transparent"
                  />
                </div>

                <div
                  style={{
                    clipPath: "inset(0 0 0 49.8% round 0 28px 28px 0)",
                    transform: `translate3d(${rightOffset}%, 0, 0) scale(${curtainScale})`,
                  }}
                  className="absolute inset-0 rounded-[28px] sm:rounded-[40px] overflow-hidden shadow-[0_24px_70px_-15px_rgba(11,11,12,0.32)] will-change-transform"
                >
                  <WebGLSilkMarble paused={reducedMotion} />
                  <div
                    style={{ opacity: splitAmount * 0.85 }}
                    className="absolute inset-y-0 left-0 w-24 sm:w-32 bg-gradient-to-r from-white via-white/70 to-transparent"
                  />
                </div>
              </div>

              <div
                style={{
                  opacity: heroOpacity,
                  transform: `translate3d(0, ${heroTranslateY}px, 0)`,
                }}
                className="relative z-20 flex-1 flex flex-col justify-between will-change-transform"
              >
                <div
                  style={{
                    background:
                      "radial-gradient(ellipse 74% 62% at 50% 50%, rgba(6, 8, 16, 0.86) 0%, rgba(6, 8, 16, 0.56) 60%, rgba(6, 8, 16, 0.18) 100%)",
                  }}
                  className="absolute inset-0 rounded-[28px] sm:rounded-[40px] pointer-events-none"
                />

                <header className="relative z-10 flex items-center justify-center sm:justify-between px-5 sm:px-9 lg:px-11 pt-7 sm:pt-8 lg:pt-9">
                  <HeroAvatarSpeechMark
                    size={42}
                    reducedMotion={reducedMotion}
                    className="hidden sm:inline-flex"
                  />

                  <nav
                    aria-label="Hauptnavigation"
                    className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-medium text-white/80"
                  >
                    {navItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => jumpToSection(item.id)}
                        className="px-3 sm:px-3.5 py-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)] hover:-translate-y-[0.5px] active:scale-95 transition-all duration-150 cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </nav>
                </header>

                <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 sm:px-14 lg:px-20 py-16 sm:py-20 lg:py-24">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-white/70 mb-6 sm:mb-6">
                    <Sparkles className="w-3.5 h-3.5 text-white/75" />
                    <span>Data Engineer &amp; AI Enthusiast</span>
                  </div>

                  <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[82px] font-bold tracking-[-0.045em] text-white leading-[1.05]">
                    Malte Reppke
                  </h1>

                  <p className="mt-7 sm:mt-8 max-w-2xl lg:max-w-3xl text-sm sm:text-lg md:text-[19px] lg:text-[21px] text-white/85 font-medium leading-[1.72] sm:leading-[1.68]">
                    Data Engineering &amp; AI-Workflows bei der{" "}
                    <span
                      style={{
                        borderBottomColor: BRAND_THEME.provinzial.color,
                      }}
                      className="border-b-2 pb-0.5 text-white font-semibold"
                    >
                      Provinzial
                    </span>
                    . Fokus auf verlässliche Datenprodukte, skalierbare
                    Pipelines und praxisnahes Engineering.
                  </p>
                </div>

                <div className="relative z-10 pb-7 sm:pb-8 lg:pb-9 flex flex-col items-center gap-2.5 sm:gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/65">
                    Nach unten scrollen
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToSection("work")}
                    aria-label="Nach unten scrollen"
                    className="w-7 h-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white/75 hover:text-white hover:bg-white/20 transition-colors duration-150 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED WORK CAROUSEL */}
      <section id="work" className="bg-[#FFFFFF] pt-24 pb-16 sm:py-28 lg:py-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-10">
          <HeadlineFlow
            kicker="Erfahrung & Wirkung"
            title="Projekte im Überblick"
            titleClassName="mt-3 sm:mt-2 text-3xl sm:text-5xl font-bold tracking-[-0.04em] text-[#0B0B0C]"
            as="h2"
            reducedMotion={reducedMotion}
          />
        </div>

        <div className="max-w-7xl mx-auto">
          <RevealBlock delay={30} reducedMotion={reducedMotion}>
            <ProjectsViewportCarousel
              projects={TIMELINE_PROJECTS}
              activeIndex={activeCarouselIdx}
              onSelectIndex={setActiveCarouselIdx}
              onOpenProject={(proj) => setSelectedModalProject(proj)}
              reducedMotion={reducedMotion}
              isMobileView={isMobileView}
            />
          </RevealBlock>
        </div>
      </section>

      {/* 3. MOTIVATION */}
      <section
        id="motivation"
        ref={motivationSectionRef}
        className="relative bg-[#E7EEF8] py-14 sm:py-28 lg:py-32 overflow-x-clip"
      >
        <HeroAlignedMeshParallax
          sectionRef={motivationSectionRef}
          reducedMotion={reducedMotion}
          isMobileView={isMobileView}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12 sm:mb-14">
            <HeadlineFlow
              kicker="Was mich antreibt"
              title="Motivation & Arbeitsweise"
              titleClassName="mt-2 text-3xl sm:text-5xl font-bold tracking-[-0.04em] text-[#0B0B0C]"
              as="h2"
              reducedMotion={reducedMotion}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {gridItems}
          </div>
        </div>
      </section>

      {/* 4. EXPERIENCE & CORE SKILLS */}
      <section
        id="experience"
        ref={experienceSectionRef}
        className="bg-[#FBFBFD] py-16 sm:py-28 lg:py-32"
      >
        <div
          style={
            isMobileView
              ? { opacity: 1, transform: "none" }
              : {
                  opacity: expContentOpacity,
                  transform: `translate3d(0, ${expContentShiftY}px, 0) scale(${expContentScale})`,
                }
          }
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 will-change-transform"
        >
          <div className="mb-12 sm:mb-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <HeadlineFlow
                kicker="CV & Tech Stack"
                title="Stationen & Kernkompetenzen"
                titleClassName="mt-2 text-3xl sm:text-5xl font-bold tracking-[-0.04em] text-[#0B0B0C]"
                as="h2"
                reducedMotion={reducedMotion}
                skipAnimation={isMobileView}
              />

              <div className="flex items-center gap-3 self-start sm:self-auto">
                <CvSectionAvatarTrigger
                  onOpen={() => setCvModalOpen(true)}
                  reducedMotion={reducedMotion}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-4">
              {COMPANY_GROUPS.map((group) => (
                <CollapsibleCompanyCard
                  key={group.id}
                  group={group}
                  isOpen={Boolean(openCompanyIds[group.id])}
                  onToggle={() => toggleCompanyCard(group.id)}
                  reducedMotion={reducedMotion}
                  isMobileView={isMobileView}
                />
              ))}
            </div>

            <div className="lg:col-span-5">
              <RevealBlock
                delay={30}
                reducedMotion={reducedMotion}
                skipAnimation={isMobileView}
              >
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E4E4E7] space-y-6 shadow-2xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#71717A]">
                        Kernkompetenzen
                      </span>
                      <span className="text-[11px] font-medium text-[#71717A]">
                        Hover / Klick für Details
                      </span>
                    </div>

                    <SkillChainList
                      skills={CORE_SKILL_PILLS}
                      reducedMotion={reducedMotion}
                      tileGrid
                    />
                  </div>

                  <div className="pt-6 border-t border-[#E4E4E7] space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-center shrink-0 mt-0.5">
                        <GraduationCap className="w-4 h-4 text-[#0B0B0C]" />
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#71717A]">
                          Master-Studium · Ab 01.09.2026
                        </span>
                        <h3 className="text-sm font-bold text-[#0B0B0C] mt-0.5">
                          M. Sc. AI und Business Analytics
                        </h3>
                        <p className="text-xs text-[#71717A] mt-0.5">
                          FOM · Berufsbegleitend
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-3 border-t border-[#F4F4F5]">
                      <div className="w-9 h-9 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-center shrink-0 mt-0.5">
                        <GraduationCap className="w-4 h-4 text-[#71717A]" />
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#71717A]">
                          Bachelor-Studium · Note 1,9
                        </span>
                        <h3 className="text-sm font-bold text-[#0B0B0C] mt-0.5">
                          B. Sc. Wirtschaftsinformatik
                        </h3>
                        <p className="text-xs text-[#71717A] mt-0.5">
                          FOM Düsseldorf · Fokus Daten &amp; BI
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealBlock>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MONOCHROME CONTACT SECTION */}
      <FullscreenPullContactSection
        contactSectionRef={contactSectionRef}
        experienceSectionRef={experienceSectionRef}
        onPullProgressChange={setContactPullProgress}
        email="malte_reppke@web.de"
        copied={copied}
        onCopyEmail={handleCopyEmail}
        reducedMotion={reducedMotion}
        isMobileView={isMobileView}
      />

      {/* BOTTOM FLOATING PILL */}
      <div
        className={`fixed bottom-4 sm:bottom-6 inset-x-0 z-40 px-4 flex justify-center pointer-events-none ${
          reducedMotion
            ? anchorVisible
              ? "opacity-100"
              : "opacity-0"
            : `transition-all duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                anchorVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-3"
              }`
        }`}
      >
        <button
          type="button"
          onClick={handleNextPill}
          aria-label={activeSectionObj.nextTitle}
          className="pointer-events-auto inline-flex items-center justify-center h-11 px-5 rounded-full bg-white/95 backdrop-blur-md border border-[#E4E4E7] shadow-lg shadow-black/[0.08] hover:border-[#0B0B0C] hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <span className="text-xs sm:text-[13px] font-bold tracking-[-0.01em] text-[#0B0B0C] whitespace-nowrap">
            {activeSectionObj.nextTitle}
          </span>
        </button>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ColorPicker,
  Modal,
  ConfigProvider,
  Input,
  Select,
  Space,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import {
  AudioOutlined,
  BgColorsOutlined,
  CloudUploadOutlined,
  DownloadOutlined,
  FileTextOutlined,
  AppstoreOutlined,
  PushpinOutlined,
  HighlightOutlined,
  RocketOutlined,
  CodeOutlined,
  CrownOutlined,
  HomeOutlined,
  MessageOutlined,
  PaperClipOutlined,
  SendOutlined,
} from '@ant-design/icons';
import axios from 'axios';
import type { Color } from 'antd/es/color-picker';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.mjs';
import './Builder.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/useAuth';
import { API_URL } from '../config/api';

const { Title, Text } = Typography;

type SectionData = {
  type?: string;
  content?: unknown[];
  [key: string]: unknown;
};

type ResumeData = {
  full_name?: string;
  title?: string;
  summary?: string;
  email?: string;
  phone?: string;
  location?: string;
  sections_order?: string[];
  template_name?: string;
  accent_color?: string;
  [key: string]: unknown;
};

type ChatMessage = {
  id: number;
  role: 'user' | 'bot';
  content: string;
  structured?: boolean;
  sections?: SectionData[]; // resume sections when structured is true
};

const TEMPLATE_OPTIONS = [
  { value: 'executive', label: (<><FileTextOutlined style={{ marginRight: 8 }} />Executive</>) },
  { value: 'minimal', label: (<><AppstoreOutlined style={{ marginRight: 8 }} />Minimal</>) },
  { value: 'sidebar', label: (<><PushpinOutlined style={{ marginRight: 8 }} />Sidebar</>) },
  { value: 'creative', label: (<><HighlightOutlined style={{ marginRight: 8 }} />Creative</>) },
  { value: 'modern', label: (<><RocketOutlined style={{ marginRight: 8 }} />Modern</>) },
  { value: 'classic', label: (<><FileTextOutlined style={{ marginRight: 8 }} />Classic</>) },
  { value: 'tech', label: (<><CodeOutlined style={{ marginRight: 8 }} />Tech</>) },
  { value: 'elegant', label: (<><CrownOutlined style={{ marginRight: 8 }} />Elegant</>) },
  { value: 'stockholm', label: (<><HomeOutlined style={{ marginRight: 8 }} />Stockholm</>) },
  { value: 'sydney', label: (<><AppstoreOutlined style={{ marginRight: 8 }} />Sydney</>) },
  { value: 'toronto', label: (<><AppstoreOutlined style={{ marginRight: 8 }} />Toronto</>) },
  { value: 'unique', label: (<><AppstoreOutlined style={{ marginRight: 8 }} />Unique</>) },
];

const FONT_OPTIONS = [
  { value: 'Inter Tight, Segoe UI, sans-serif', label: 'Inter / Segoe UI' },
  { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
  { value: 'Poppins, Arial, sans-serif', label: 'Poppins' },
  { value: 'Times New Roman, Times, serif', label: 'Times New Roman' },
  { value: 'Georgia, serif', label: 'Georgia' },
];

const BLUR_PLACEHOLDERS = [
  { title: 'Professional Summary', lines: 4 },
  { title: 'Experience', lines: 5 },
  { title: 'Education', lines: 3 },
  { title: 'Skills', lines: 4 },
  { title: 'Projects', lines: 3 },
];

const CORE_SECTION_ORDER = ['experience', 'education', 'skills', 'projects'];

const prettifySectionTitle = (type: string) =>
  type
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');

const normalizeSectionType = (rawType: string) => {
  const type = String(rawType || '').toLowerCase().trim();
  if (/(exp|work|job|employment)/.test(type)) return 'experience';
  if (/(edu|study|academic|degree|school|college)/.test(type)) return 'education';
  if (/(skill|tools|tech)/.test(type)) return 'skills';
  if (/(project|portfolio)/.test(type)) return 'projects';
  if (/(cert|license)/.test(type)) return 'certifications';
  if (/(language)/.test(type)) return 'languages';
  return type || 'details';
};

type RenderSection = {
  type: string;
  title: string;
  isPlaceholder: boolean;
  lines: string[];
};

type PagedResume = {
  pageNumber: number;
  totalPages: number;
  includeHeader: boolean;
  sections: RenderSection[];
};

export default function Builder() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const [sessionId, setSessionId] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'bot',
      content: "Hi! I'm your CV Assistant. Tell me your details and I'll build your resume with you.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeData>({});
  const [sections, setSections] = useState<SectionData[]>([]);
  const [template, setTemplate] = useState(searchParams.get('template') || 'executive');
  const [accentColor, setAccentColor] = useState('#62707f');
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].value);
  const [isListening, setIsListening] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showFontModal, setShowFontModal] = useState(false);
  const [showAccentModal, setShowAccentModal] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const draftSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const urlResumeId = searchParams.get('resume_id');
    const urlSessionId = searchParams.get('session_id');

    if (urlResumeId && urlSessionId) {
      // Loading an existing resume from dashboard
      setSessionId(urlSessionId);
      loadExistingResume(urlSessionId);
    } else {
      // Fresh session
      const sid = Math.random().toString(36).substring(2, 15);
      setSessionId(sid);
      setChatMessages([
        {
          id: 1,
          role: 'bot',
          content: "Hi! I'm your CV Assistant. Tell me your details and I'll build your resume with you.",
        },
      ]);
      setResumeData({});
      setSections([]);
      setInput('');
    }
  }, [searchParams]);

  useEffect(() => {
    if (!isAuthenticated || !sessionId) return;

    if (draftSaveTimerRef.current) {
      window.clearTimeout(draftSaveTimerRef.current);
    }

    draftSaveTimerRef.current = window.setTimeout(async () => {
      try {
        await axios.post(`${API_URL}/resumes/save`, {
          session_id: sessionId,
          title: resumeData.title || (resumeData.full_name ? `${resumeData.full_name}'s CV` : 'Draft CV'),
          template_name: template,
          accent_color: accentColor,
        });
      } catch (error) {
        console.error('Failed to autosave draft', error);
      }
    }, 650);

    return () => {
      if (draftSaveTimerRef.current) {
        window.clearTimeout(draftSaveTimerRef.current);
      }
    };
  }, [isAuthenticated, sessionId, template, accentColor, resumeData.title, resumeData.full_name]);

  const loadExistingResume = async (sid: string) => {
    try {
      const res = await axios.get(`${API_URL}/history?session_id=${sid}`);
      if (res.data.resume) setResumeData(res.data.resume);
      if (res.data.sections) setSections(res.data.sections);
      if (res.data.resume?.template_name) setTemplate(res.data.resume.template_name);
      if (res.data.resume?.accent_color) setAccentColor(res.data.resume.accent_color);
      if (Array.isArray(res.data.chats) && res.data.chats.length) {
        setChatMessages(res.data.chats.map((c: { id: number; role: 'user' | 'bot'; content: string }) => ({ id: c.id, role: c.role, content: c.content })));
      }
    } catch {
      console.error('Failed to load resume');
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, loading]);

  const sortedSections = useMemo(() => {
    const next = [...sections];
    if (!resumeData.sections_order?.length) return next;
    const order = resumeData.sections_order.map((s: string) => s.toLowerCase());
    return next.sort((a, b) => {
      const ia = order.indexOf(String(a.type).toLowerCase());
      const ib = order.indexOf(String(b.type).toLowerCase());
      if (ia === -1 && ib === -1) return 0;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [resumeData.sections_order, sections]);

  const extractContactFields = (value: string) => {
    const next: Record<string, string> = {};
    const normalized = value.replace(/\s+/g, ' ').trim();

    const emailMatch = normalized.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    if (emailMatch) next.email = emailMatch[0].trim();

    const phoneMatch = normalized.match(/(\+?\d[\d\s\-()]{7,}\d)/);
    if (phoneMatch) next.phone = phoneMatch[0].trim();

    const addressMatch = normalized.match(/(?:address|location)[:\-\s]+(.+)$/i);
    if (addressMatch) {
      const location = addressMatch[1].trim();
      if (location) next.location = location;
    } else if (!next.location && normalized.includes(',') && normalized.length <= 80) {
      if (/^[a-zA-Z .'-]+,\s*[a-zA-Z .'-]+$/.test(normalized)) {
        next.location = normalized;
      }
    }

    if (!next.location) {
      const locationParts = normalized.match(/\b(?:in|from|based in)\s+([A-Z][A-Za-z .'-]+(?:,\s*[A-Z][A-Za-z .'-]+)?)$/i);
      if (locationParts) next.location = locationParts[1].trim();
    }

    return next;
  };

  const applyOptimisticUpdatesFromMessage = (value: string) => {
    const next = extractContactFields(value);

    // Capture full name when user gives a short plain-text name.
    const clean = value.trim();
    if (!next.email && !next.phone && !next.location && clean.length > 2 && clean.length < 70) {
      const words = clean.split(/\s+/).filter(Boolean);
      if (words.length >= 2 && words.length <= 5 && /^[a-zA-Z .'-]+$/.test(clean)) {
        next.full_name = clean;
      }
    }

    if (Object.keys(next).length > 0) {
      setResumeData((prev) => ({ ...prev, ...next }));
    }
  };

  const sendMessage = async (customText?: string) => {
    const value = customText || input.trim();
    if (!value || loading || !sessionId) return;

    applyOptimisticUpdatesFromMessage(value);
    setInput('');
    setChatMessages((prev) => [...prev, { id: Date.now(), role: 'user', content: value }]);
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/chat`, {
        session_id: sessionId,
        message: value,
      });

      // append bot text reply
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'bot',
          content: res.data.reply || 'Updated your CV details.',
        },
      ]);

      // if structured sections returned, append a structured bot message for display
      if (res.data.sections && Array.isArray(res.data.sections) && res.data.sections.length > 0) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 2,
            role: 'bot',
            content: 'Resume preview',
            structured: true,
            sections: res.data.sections,
          },
        ]);
      }

      if (res.data.resume) {
        setResumeData((prev) => ({ ...prev, ...res.data.resume }));
      }
      if (res.data.sections) setSections(res.data.sections);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'bot',
          content: `Sorry, there was an error: ${errorMessage}. Please try again.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onPickColor = (value: Color) => {
    const hex = value.toHexString();
    setAccentColor(hex);
  };

  const onTemplateChange = (nextTemplate: string) => {
    setTemplate(nextTemplate);
  };

  type SpeechRecognitionConstructor = new () => {
    lang: string;
    onresult: (event: SpeechRecognitionEvent) => void;
    onerror: (event: Event) => void;
    onend: () => void;
    start: () => void;
  };

  const onVoiceInput = () => {
    const speechWindow = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SR = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SR) {
      message.info('Voice recognition is not supported in this browser.');
      return;
    }

    const recognition = new SR();
    recognition.lang = 'en-US';
    setIsListening(true);

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.onerror = () => {
      setIsListening(false);
      message.warning('Voice input failed. Please try again.');
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const extractPdfText = async (file: File) => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();

    const pdfBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
    const pageTexts: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: unknown) => {
          if (typeof item === 'object' && item !== null && 'str' in item) {
            return (item as { str?: string }).str || '';
          }
          return '';
        })
        .filter(Boolean)
        .join(' ')
        .trim();

      if (pageText) {
        pageTexts.push(pageText);
      }
    }

    return pageTexts.join('\n\n');
  };

  const onUploadContext = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isTextFile = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');
    const isPdfFile = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (!isTextFile && !isPdfFile) {
      message.warning('Please upload a .txt or .pdf file.');
      event.target.value = '';
      return;
    }

    try {
      if (isPdfFile) {
        const extractedText = await extractPdfText(file);
        sendMessage(`Here is my previous CV context from a PDF:\n\n${extractedText || '[No text could be extracted from this PDF.]'}`);
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => {
          sendMessage(`Here is my previous CV context:\n\n${String(ev.target?.result || '')}`);
        };
        reader.readAsText(file);
      }
    } catch {
      message.error('Could not read that file. Please try again with a different PDF or text file.');
    } finally {
      event.target.value = '';
    }
  };

  const onExportPdf = () => {
    setIsExporting(true);
    setTimeout(() => {
      window.print();
      setIsExporting(false);
    }, 120);
  };

  const previewName = resumeData.full_name || 'Your Full Name';
  const previewTitle = resumeData.title || 'Professional Title';
  const previewSummary =
    resumeData.summary ||
    'A concise professional summary appears here once you provide your profile details to the assistant.';

  const displaySections = useMemo<RenderSection[]>(() => {
    const formatSectionItem = (item: unknown) => {
      if (typeof item === 'string') return item;
      if (!item || typeof item !== 'object') return '';

      const preferredKeys = [
        'title',
        'role',
        'company',
        'institution',
        'location',
        'date',
        'dates',
        'description',
      ];

      const values = preferredKeys
        .map((key) => (item as Record<string, unknown>)[key])
        .filter((value): value is string => typeof value === 'string' && value.trim().length > 0);

      if (values.length > 0) return values.join(' • ');
      return Object.values(item)
        .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
        .join(' • ');
    };

    const toReadableLine = (sectionType: string, item: unknown) => {
      if (typeof item === 'string') return item;
      if (!item || typeof item !== 'object') return '';

      const typedItem = item as Record<string, unknown>;
      const title = String(typedItem.title || typedItem.role || typedItem.position || typedItem.name || typedItem.degree || '');
      const org = String(typedItem.company || typedItem.organization || typedItem.institution || typedItem.school || '');
      const location = String(typedItem.location || '');
      const dates = String(typedItem.dates || typedItem.date || typedItem.year || typedItem.duration || '');
      const description = String(typedItem.description || typedItem.details || '');

      if (sectionType === 'experience') {
        const main = [title, org && `at ${org}`].filter(Boolean).join(' ');
        const tail = [location, dates && `(${dates})`].filter(Boolean).join(' ');
        const sentence = [main, tail].filter(Boolean).join(' ');
        return description ? `${sentence}. ${description}`.trim() : sentence;
      }

      if (sectionType === 'education') {
        const main = [title, org && `from ${org}`].filter(Boolean).join(' ');
        const tail = [location, dates].filter(Boolean).join(', ');
        return [main, tail].filter(Boolean).join(', ');
      }

      if (sectionType === 'projects') {
        const main = title || org || 'Project';
        const details = [description, dates && `Timeline: ${dates}`].filter(Boolean).join(' ');
        return details ? `${main}: ${details}` : main;
      }

      if (sectionType === 'skills') {
        if (Array.isArray((item as Record<string, unknown>).skills)) {
          return ((item as Record<string, unknown>).skills as string[]).join(', ');
        }
        return formatSectionItem(item);
      }

      return formatSectionItem(item);
    };
    const grouped = new Map<string, string[]>();

    sortedSections.forEach((section) => {
      const normalizedType = normalizeSectionType(section.type || '');
      const existing = grouped.get(normalizedType) || [];
      const lines = (Array.isArray(section.content) ? section.content : [])
        .map((item: unknown) => toReadableLine(normalizedType, item))
        .filter((line: string) => Boolean(line && line.trim().length > 0));

      grouped.set(normalizedType, [...existing, ...lines]);
    });

    const orderedTypes = [
      ...CORE_SECTION_ORDER,
      ...Array.from(grouped.keys()).filter((type) => !CORE_SECTION_ORDER.includes(type)),
    ];

    return orderedTypes.map((type) => {
      const lines = grouped.get(type) || [];
      const fallback = BLUR_PLACEHOLDERS.find((item) => item.title.toLowerCase() === type)?.lines || 2;
      return {
        type,
        title: prettifySectionTitle(type),
        isPlaceholder: lines.length === 0,
        lines:
          lines.length > 0
            ? lines
            : Array.from({ length: fallback }).map(
                () => 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.',
              ),
      };
    });
  }, [sortedSections]);

  const paginateSections = (sectionsToPaginate: RenderSection[], includeHeaderOnFirstPage: boolean): PagedResume[] => {
    // Capacity units are calibrated for A4 page size and current typography.
    // Keeping first page slightly lower accounts for the profile header block.
    const firstPageCapacity = 46;
    const nextPageCapacity = 53;
    const sectionHeaderUnits = 1;

    const lineCharsByTemplate: Record<string, { profile: number; section: number }> = {
      executive: { profile: 94, section: 86 },
      minimal: { profile: 98, section: 90 },
      sidebar: { profile: 84, section: 76 },
      creative: { profile: 88, section: 80 },
    };

    const estimateLineUnits = (line: string, sectionType: string) => {
      const density = lineCharsByTemplate[template] || lineCharsByTemplate.executive;
      const charBudget = sectionType === 'profile' ? density.profile : density.section;
      const normalized = String(line || '').replace(/\s+/g, ' ').trim();
      if (!normalized) return 1;
      return Math.max(1, Math.ceil(normalized.length / charBudget));
    };

    const pages: Omit<PagedResume, 'pageNumber' | 'totalPages'>[] = [];
    let remaining = includeHeaderOnFirstPage ? firstPageCapacity : nextPageCapacity;
    let currentSections: RenderSection[] = [];

    const pushCurrentPage = () => {
      if (currentSections.length === 0) return;
      pages.push({ includeHeader: pages.length === 0 && includeHeaderOnFirstPage, sections: currentSections });
      currentSections = [];
      remaining = nextPageCapacity;
    };

    sectionsToPaginate.forEach((section) => {
      let lineIndex = 0;

      while (lineIndex < section.lines.length) {
        const minChunkUnits = sectionHeaderUnits + 1;

        if (remaining < minChunkUnits && currentSections.length > 0) {
          pushCurrentPage();
        }

        if (remaining < minChunkUnits) {
          remaining = nextPageCapacity;
        }

        let takeCount = 0;
        let consumedUnits = 0;

        while (lineIndex + takeCount < section.lines.length) {
          const candidateLine = section.lines[lineIndex + takeCount];
          const candidateUnits = estimateLineUnits(candidateLine, section.type);
          if (sectionHeaderUnits + consumedUnits + candidateUnits > remaining) break;
          consumedUnits += candidateUnits;
          takeCount += 1;
        }

        if (takeCount === 0) {
          takeCount = 1;
          consumedUnits = estimateLineUnits(section.lines[lineIndex], section.type);
        }

        const chunkLines = section.lines.slice(lineIndex, lineIndex + takeCount);
        const isContinuation = lineIndex > 0;

        currentSections.push({
          ...section,
          title: isContinuation ? `${section.title} (cont.)` : section.title,
          lines: chunkLines,
        });

        remaining -= sectionHeaderUnits + consumedUnits;
        lineIndex += takeCount;

        if (lineIndex < section.lines.length) {
          pushCurrentPage();
        }
      }
    });

    if (currentSections.length > 0) {
      pushCurrentPage();
    }

    if (pages.length === 0) {
      pages.push({ includeHeader: includeHeaderOnFirstPage, sections: [] });
    }

    const totalPages = pages.length;
    return pages.map((page, idx) => ({
      ...page,
      pageNumber: idx + 1,
      totalPages,
    }));
  };

  const profileSection: RenderSection = {
    type: 'profile',
    title: 'Profile',
    isPlaceholder: !resumeData.summary,
    lines: [previewSummary],
  };

  const screenSections: RenderSection[] = [profileSection, ...displaySections];
  const printSections: RenderSection[] = [profileSection, ...displaySections].filter((section) => !section.isPlaceholder);

  const screenPages = paginateSections(screenSections, true);
  const printablePages = paginateSections(printSections, true);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#62707f',
          borderRadius: 14,
          fontFamily: '"Inter Tight", "Segoe UI", sans-serif',
        },
      }}
    >
      <div className="flex flex-col min-h-screen bg-slate-50 font-sans">
        <div className="builder-no-print">
          <Navbar />
        </div>
        <div className="builder-shell flex-1">
        <div className="builder-orb builder-orb-one" />
        <div className="builder-orb builder-orb-two" />

        <div className="builder-grid">
          <section className="preview-column">
            <div className="paper-wrapper">
              <div className="cv-pages cv-pages-screen">
                  {screenPages.map((page) => (
                  <div
                    key={`screen-${page.pageNumber}`}
                    className={`cv-paper-page cv-template-${template}`}
                    style={{ '--cv-accent': accentColor, fontFamily: fontFamily } as React.CSSProperties}
                  >
                    <div className="cv-page-number">Page {page.pageNumber}</div>
                    {page.includeHeader && (
                      <header className="cv-header">
                        <Title level={2} className="cv-name">
                          {previewName}
                        </Title>
                        <Text className="cv-title">{previewTitle}</Text>
                        <div className={`cv-contact ${resumeData.email || resumeData.phone || resumeData.location ? '' : 'blur-text'}`}>
                          {resumeData.email || 'youremail@domain.com'} • {resumeData.phone || '(+91) 99999 99999'} •{' '}
                          {resumeData.location || 'City, Country'}
                        </div>
                      </header>
                    )}

                    {page.sections.map((section, sectionIndex) => (
                      <section className="cv-section" key={`${section.type}-${page.pageNumber}-${sectionIndex}`}>
                        <h4>{section.title}</h4>
                        {section.type === 'profile' ? (
                          section.lines.map((line, i) => (
                            <p className={section.isPlaceholder ? 'blur-text' : ''} key={`${section.type}-${i}`}>
                              {line}
                            </p>
                          ))
                        ) : (
                          <ul className={`cv-list ${section.isPlaceholder ? 'blur-text' : ''}`}>
                            {section.lines.map((line, i) => (
                              <li key={`${section.type}-${i}`}>{line}</li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>
                ))}
              </div>

              <div className="cv-pages cv-pages-print">
                  {printablePages.map((page) => (
                  <div
                    key={`print-${page.pageNumber}`}
                    className={`cv-paper-page cv-template-${template}`}
                    style={{ '--cv-accent': accentColor, fontFamily: fontFamily } as React.CSSProperties}
                  >
                    <div className="cv-page-number">Page {page.pageNumber}</div>
                    {page.includeHeader && (
                      <header className="cv-header">
                        <Title level={2} className="cv-name">
                          {previewName}
                        </Title>
                        <Text className="cv-title">{previewTitle}</Text>
                        <div className="cv-contact">
                          {[resumeData.email, resumeData.phone, resumeData.location].filter(Boolean).join(' • ')}
                        </div>
                      </header>
                    )}

                    {page.sections.map((section, sectionIndex) => (
                      <section className="cv-section" key={`${section.type}-print-${page.pageNumber}-${sectionIndex}`}>
                        <h4>{section.title}</h4>
                        {section.type === 'profile' ? (
                          section.lines.map((line, i) => <p key={`${section.type}-print-${i}`}>{line}</p>)
                        ) : (
                          <ul className="cv-list">
                            {section.lines.map((line, i) => (
                              <li key={`${section.type}-print-${i}`}>{line}</li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <aside className="chat-column">
            <div className="chat-top-actions">
              <Button onClick={() => setShowTemplateModal(true)} icon={<FileTextOutlined />}>
                Template
              </Button>

              <Button onClick={() => setShowFontModal(true)} icon={<AppstoreOutlined />}>
                Font style
              </Button>

              <Button onClick={() => setShowAccentModal(true)} icon={<BgColorsOutlined />}>
                Accent
              </Button>

              <Button
                type="primary"
                icon={<DownloadOutlined />}
                loading={isExporting}
                onClick={onExportPdf}
              >
                Export
              </Button>
            </div>

            <Modal
              open={showTemplateModal}
              onCancel={() => setShowTemplateModal(false)}
              footer={null}
              title="Template"
            >
              <Select
                value={template}
                options={TEMPLATE_OPTIONS}
                onChange={(v) => {
                  onTemplateChange(String(v));
                  setShowTemplateModal(false);
                }}
                style={{ width: '100%' }}
              />
            </Modal>

            <Modal
              open={showFontModal}
              onCancel={() => setShowFontModal(false)}
              footer={null}
              title="Font style"
            >
              <Select
                value={fontFamily}
                options={FONT_OPTIONS}
                onChange={(v) => {
                  setFontFamily(String(v));
                  setShowFontModal(false);
                }}
                style={{ width: '100%' }}
              />
            </Modal>

            <Modal
              open={showAccentModal}
              onCancel={() => setShowAccentModal(false)}
              footer={null}
              title="Accent color"
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <ColorPicker value={accentColor} onChange={onPickColor} showText />
                <Button onClick={() => setShowAccentModal(false)}>Done</Button>
              </div>
            </Modal>

            <Card
              className="chat-card"
              bordered={false}
              title={
                <Space align="center" size={10}>
                  <Badge dot color={accentColor}>
                    <Avatar size={34} style={{ backgroundColor: '#E7F3FF', color: accentColor }} icon={<MessageOutlined />} />
                  </Badge>
                  <div>
                    <Text strong style={{ display: 'block' }}>
                      CV Assistant
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Compact chat panel
                    </Text>
                  </div>
                </Space>
              }
              extra={<Tag color="blue">Live</Tag>}
            >
              

              <div className="chat-messages">
                {chatMessages.map((chat) => (
                  <div key={chat.id} className={`chat-bubble-row ${chat.role === 'user' ? 'chat-user' : 'chat-bot'}`}>
                    {chat.structured && Array.isArray(chat.sections) ? (
                      <div className="chat-bubble chat-structured">
                        {chat.sections?.map((sec: SectionData, idx: number) => (
                          <div key={idx} className="chat-section">
                            <div className="chat-section-title">{(sec.type || 'Section').toString().replace(/[_-]/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}</div>
                            <ul className="chat-section-list">
                              {(Array.isArray(sec.content) ? sec.content : []).map((item: unknown, i: number) => (
                                <li key={i}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="chat-bubble">{chat.content}</div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="chat-bubble-row chat-bot">
                    <div className="chat-bubble">Generating response...</div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="chat-input-area">
                <Input.TextArea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  autoSize={{ minRows: 2, maxRows: 4 }}
                  placeholder="Describe your experience..."
                  onPressEnter={(e) => {
                    if (!e.shiftKey) {
                      e.preventDefault();
                      void sendMessage();
                    }
                  }}
                />

                <div className="chat-actions">
                  <Space>
                    <Tooltip title="Attach .txt context file">
                      <Button
                        icon={<PaperClipOutlined />}
                        onClick={() => uploadInputRef.current?.click()}
                      />
                    </Tooltip>

                    <Tooltip title="Voice input">
                      <Button
                        icon={<AudioOutlined />}
                        type={isListening ? 'primary' : 'default'}
                        onClick={onVoiceInput}
                      />
                    </Tooltip>

                    <Tooltip title="Upload text">
                      <Button
                        icon={<CloudUploadOutlined />}
                        onClick={() => uploadInputRef.current?.click()}
                      />
                    </Tooltip>
                  </Space>

                  <Button
                    type="primary"
                    icon={<SendOutlined />}
                    loading={loading}
                    onClick={() => void sendMessage()}
                    disabled={!input.trim()}
                  >
                    Send
                  </Button>
                </div>

                <input
                  ref={uploadInputRef}
                  type="file"
                  accept=".txt,.pdf"
                  onChange={onUploadContext}
                  style={{ display: 'none' }}
                />
              </div>
            </Card>
          </aside>
        </div>
      </div>
      <div className="builder-no-print">
        <Footer />
      </div>
    </div>
    </ConfigProvider>
  );
}

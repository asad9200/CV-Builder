import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ArrowRight, Check } from 'lucide-react';
import { Button, Card, Col, Row, Space, Tag, Typography } from 'antd';

const { Title, Paragraph } = Typography;

const TEMPLATES = [
  {
    id: 'executive',
    name: 'Executive',
    description: 'Clean and corporate with a strong accent border. Perfect for management and leadership roles.',
    color: '#6e7b6f',
    tags: ['Corporate', 'Leadership', 'ATS-Friendly'],
    features: ['Bold header styling', 'Wide spacing sections', 'Professional accent line'],
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Ultra-clean design focused on typography. Let your content speak without visual clutter.',
    color: '#5a6470',
    tags: ['Clean', 'Typography', 'Universal'],
    features: ['Serif-free design', 'Generous whitespace', 'Subtle section dividers'],
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    description: 'Distinctive left accent bar styling. Great for standing out while staying professional.',
    color: '#6f7f88',
    tags: ['Distinctive', 'Professional', 'Modern'],
    features: ['Left accent bars', 'Color-coded sections', 'Structured hierarchy'],
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Gradient header with creative flair. Ideal for designers, marketers, and creative professionals.',
    color: '#8a7f74',
    tags: ['Design', 'Artistic', 'Bold'],
    features: ['Gradient header', 'Decorative accents', 'Dynamic typography'],
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Two-column layout with a dedicated skills sidebar. Perfect for showcasing diverse competencies.',
    color: '#6f8478',
    tags: ['Two-Column', 'Skills Focus', 'Contemporary'],
    features: ['Skills sidebar column', 'Compact sections', 'Color-coded headers'],
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional serif styling with a formal layout. Time-tested and universally respected.',
    color: '#8d7d69',
    tags: ['Traditional', 'Formal', 'Prestigious'],
    features: ['Serif headings', 'Formal dividers', 'Refined spacing'],
  },
  {
    id: 'tech',
    name: 'Tech',
    description: 'Dark header with monospace accents. Built for engineers, developers, and tech professionals.',
    color: '#4f5a67',
    tags: ['Developer', 'Engineering', 'Dark Mode'],
    features: ['Dark header block', 'Monospace details', 'Code-style accents'],
  },
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Luxury-inspired with gold accents and serif headings. Commands attention and respect.',
    color: '#7a7480',
    tags: ['Luxury', 'Premium', 'Refined'],
    features: ['Gold accent details', 'Serif section titles', 'Double border styling'],
  },
  {
    id: 'stockholm',
    name: 'Stockholm',
    description: 'A striking top bar header with a simple grid structure and clean separation.',
    color: '#6e7b6f',
    tags: ['Simple', 'Grid', 'Modern'],
    features: ['Top bar header', 'Clean separation', 'Uppercase bold headings'],
  },
  {
    id: 'sydney',
    name: 'Sydney',
    description: 'Features a distinctive accent background for the header, making a strong first impression.',
    color: '#6f7f88',
    tags: ['Distinctive', 'Accent Header', 'Bold'],
    features: ['Solid header background', 'Centered text', 'Accent bullet points'],
  },
  {
    id: 'toronto',
    name: 'Toronto',
    description: 'Clean lines with a prominent right-aligned title, offering a subtle modern aesthetic.',
    color: '#8d6e78',
    tags: ['Clean', 'Right-Aligned', 'Contemporary'],
    features: ['Top accent border', 'Right-aligned header', 'Subtle section bars'],
  },
];

export default function Templates() {
  return (
    <div className="app-page templates-page min-h-screen flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 px-4 py-10 md:py-14 templates-main">
        <div className="app-shell templates-shell">
          <div className="templates-hero text-center mb-12 md:mb-16">
            <Tag color="default" className="mb-6 px-4 py-1.5 rounded-full text-sm font-medium">11 Professional Templates</Tag>
            <Title level={1} className="templates-hero-title !font-semibold !text-slate-900 !tracking-tight !mb-6">
              Choose Your <span className="text-[var(--app-accent)]">Perfect Style</span>
            </Title>
            <Paragraph className="templates-hero-copy text-base md:text-lg text-slate-600 max-w-2xl mx-auto !leading-7">
              Every template is ATS-friendly, print-ready, and designed to make a lasting impression. Pick the one that matches your industry and personality.
            </Paragraph>
          </div>

          <Row gutter={[20, 20]}>
            {TEMPLATES.map((tmpl) => (
              <Col xs={24} md={12} key={tmpl.id}>
                <Card className="app-glass app-glass-hover template-card rounded-3xl overflow-hidden h-full border-0" bodyStyle={{ padding: 0 }}>
                  <div
                    className="template-preview relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${tmpl.color}, ${tmpl.color}CC)`,
                    }}
                  >
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_50%,white,transparent_70%)]" />

                    <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md rounded-xl shadow-xl p-3 w-28 sm:w-32 transform group-hover:translate-y-[-4px] transition-transform">
                      <div className="w-12 h-1.5 rounded-full mb-2" style={{ background: tmpl.color }} />
                      <div className="space-y-1">
                        <div className="w-full h-1 bg-slate-200 rounded" />
                        <div className="w-4/5 h-1 bg-slate-200 rounded" />
                        <div className="w-full h-1 bg-slate-100 rounded" />
                        <div className="w-3/4 h-1 bg-slate-100 rounded" />
                      </div>
                    </div>

                    <div className="absolute top-5 left-5 right-5 sm:top-6 sm:left-6 sm:right-auto">
                      <Title level={3} className="template-card-title !font-extrabold !text-white !mb-1">{tmpl.name}</Title>
                      <Space size={[6, 6]} wrap className="template-tag-row">
                        {tmpl.tags.map((tag) => (
                          <Tag key={tag} color="default" className="!m-0 !bg-white/20 !text-white !border-white/20 template-tag">
                            {tag}
                          </Tag>
                        ))}
                      </Space>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    <Paragraph className="template-description text-slate-600 mb-5 leading-relaxed">{tmpl.description}</Paragraph>

                    <ul className="space-y-2 mb-6 template-feature-list">
                      {tmpl.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-sm text-slate-700">
                          <Check className="w-4 h-4 flex-shrink-0" style={{ color: tmpl.color }} />
                          {feat}
                        </li>
                      ))}
                    </ul>

                    <Link to={`/builder?template=${tmpl.id}`} className="block">
                      <Button type="primary" size="large" block className="template-action" style={{ background: tmpl.color }} icon={<ArrowRight />} iconPosition="end">
                        Use This Template
                      </Button>
                    </Link>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </main>

      <Footer />
    </div>
  );
}

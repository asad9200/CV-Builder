import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ArrowRight, Check } from 'lucide-react';

const TEMPLATES = [
  {
    id: 'executive',
    name: 'Executive',
    description: 'Clean and corporate with a strong accent border. Perfect for management and leadership roles.',
    color: '#1877F2',
    tags: ['Corporate', 'Leadership', 'ATS-Friendly'],
    features: ['Bold header styling', 'Wide spacing sections', 'Professional accent line'],
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Ultra-clean design focused on typography. Let your content speak without visual clutter.',
    color: '#334155',
    tags: ['Clean', 'Typography', 'Universal'],
    features: ['Serif-free design', 'Generous whitespace', 'Subtle section dividers'],
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    description: 'Distinctive left accent bar styling. Great for standing out while staying professional.',
    color: '#0891b2',
    tags: ['Distinctive', 'Professional', 'Modern'],
    features: ['Left accent bars', 'Color-coded sections', 'Structured hierarchy'],
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Gradient header with creative flair. Ideal for designers, marketers, and creative professionals.',
    color: '#8b5cf6',
    tags: ['Design', 'Artistic', 'Bold'],
    features: ['Gradient header', 'Decorative accents', 'Dynamic typography'],
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Two-column layout with a dedicated skills sidebar. Perfect for showcasing diverse competencies.',
    color: '#059669',
    tags: ['Two-Column', 'Skills Focus', 'Contemporary'],
    features: ['Skills sidebar column', 'Compact sections', 'Color-coded headers'],
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional serif styling with a formal layout. Time-tested and universally respected.',
    color: '#92400e',
    tags: ['Traditional', 'Formal', 'Prestigious'],
    features: ['Serif headings', 'Formal dividers', 'Refined spacing'],
  },
  {
    id: 'tech',
    name: 'Tech',
    description: 'Dark header with monospace accents. Built for engineers, developers, and tech professionals.',
    color: '#1e293b',
    tags: ['Developer', 'Engineering', 'Dark Mode'],
    features: ['Dark header block', 'Monospace details', 'Code-style accents'],
  },
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Luxury-inspired with gold accents and serif headings. Commands attention and respect.',
    color: '#7c3aed',
    tags: ['Luxury', 'Premium', 'Refined'],
    features: ['Gold accent details', 'Serif section titles', 'Double border styling'],
  },
  {
    id: 'stockholm',
    name: 'Stockholm',
    description: 'A striking top bar header with a simple grid structure and clean separation.',
    color: '#1877F2',
    tags: ['Simple', 'Grid', 'Modern'],
    features: ['Top bar header', 'Clean separation', 'Uppercase bold headings'],
  },
  {
    id: 'sydney',
    name: 'Sydney',
    description: 'Features a distinctive accent background for the header, making a strong first impression.',
    color: '#0891b2',
    tags: ['Distinctive', 'Accent Header', 'Bold'],
    features: ['Solid header background', 'Centered text', 'Accent bullet points'],
  },
  {
    id: 'toronto',
    name: 'Toronto',
    description: 'Clean lines with a prominent right-aligned title, offering a subtle modern aesthetic.',
    color: '#e11d48',
    tags: ['Clean', 'Right-Aligned', 'Contemporary'],
    features: ['Top accent border', 'Right-aligned header', 'Subtle section bars'],
  },
];

export default function Templates() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 pt-16 pb-24 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm text-sm font-semibold text-slate-700 mb-6">
              🎨 11 Professional Templates
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
              Choose Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1877F2] to-[#8b5cf6]">Perfect Style</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Every template is ATS-friendly, print-ready, and designed to make a lasting impression. Pick the one that matches your industry and personality.
            </p>
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TEMPLATES.map((tmpl) => (
              <div
                key={tmpl.id}
                className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl transition-all group"
              >
                {/* Preview Header */}
                <div
                  className="h-40 relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${tmpl.color}, ${tmpl.color}CC)`,
                  }}
                >
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_50%,white,transparent_70%)]" />

                  {/* Mini CV Preview */}
                  <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-xl p-3 w-28 transform group-hover:translate-y-[-4px] transition-transform">
                    <div className="w-12 h-1.5 rounded-full mb-2" style={{ background: tmpl.color }} />
                    <div className="space-y-1">
                      <div className="w-full h-1 bg-slate-200 rounded" />
                      <div className="w-4/5 h-1 bg-slate-200 rounded" />
                      <div className="w-full h-1 bg-slate-100 rounded" />
                      <div className="w-3/4 h-1 bg-slate-100 rounded" />
                    </div>
                  </div>

                  <div className="absolute top-6 left-6">
                    <h3 className="text-2xl font-extrabold text-white mb-1">{tmpl.name}</h3>
                    <div className="flex gap-2">
                      {tmpl.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-0.5 rounded-full bg-white/20 text-white font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-6">
                  <p className="text-slate-600 mb-5 leading-relaxed">{tmpl.description}</p>

                  <ul className="space-y-2 mb-6">
                    {tmpl.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2 text-sm text-slate-700">
                        <Check className="w-4 h-4 flex-shrink-0" style={{ color: tmpl.color }} />
                        {feat}
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={`/builder?template=${tmpl.id}`}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition-all hover:shadow-lg hover:-translate-y-0.5"
                    style={{ background: tmpl.color }}
                  >
                    Use This Template <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

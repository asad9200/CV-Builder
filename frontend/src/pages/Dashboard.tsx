import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Badge, Card, Col, Empty, Progress, Row, Space, Statistic, Tag } from 'antd';
import {
  FileText,
  Plus,
  Trash2,
  Edit3,
  Clock,
  Sparkles,
  LayoutTemplate,
  ArrowRight,
} from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

type ResumeItem = {
  id: number;
  session_id: string;
  title: string;
  full_name: string | null;
  email: string | null;
  template_name: string;
  accent_color: string;
  progress: number;
  draft_status: 'Draft' | 'Ready';
  updated_at: string;
  created_at: string;
};

const TEMPLATE_COLORS: Record<string, string> = {
  executive: '#6e7b6f',
  minimal: '#5f695f',
  sidebar: '#728175',
  creative: '#8a7f74',
  modern: '#6f8478',
  classic: '#8d7d69',
  tech: '#596164',
  elegant: '#7a7480',
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

  const draftResumes = resumes.filter((resume) => resume.progress < 100);
  const readyResumes = resumes.filter((resume) => resume.progress >= 100);
  const averageProgress = resumes.length
    ? Math.round(resumes.reduce((sum, resume) => sum + resume.progress, 0) / resumes.length)
    : 0;

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await axios.get(`${API_URL}/resumes`);
      setResumes(res.data);
    } catch (err) {
      console.error('Failed to fetch resumes', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    setDeleting(id);
    try {
      await axios.delete(`${API_URL}/resumes/${id}`);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error('Failed to delete resume', err);
    } finally {
      setDeleting(null);
    }
  };

  const handleContinueEditing = (resume: ResumeItem) => {
    navigate(`/builder?resume_id=${resume.id}&session_id=${resume.session_id}`);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="app-page min-h-screen flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 px-4 py-10 md:py-14">
        <div className="app-shell">
          <div className="flex flex-col gap-4 mb-10 md:flex-row md:items-end md:justify-between">
            <div>
              <Tag color="default" className="mb-3">Draft workspace</Tag>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
                Welcome back, {user?.name?.split(' ')[0] || 'there'}
              </h1>
              <p className="text-slate-600 mt-2 text-base md:text-lg max-w-2xl">
                Every started CV is stored here as a draft with its creation date and completion progress.
              </p>
            </div>
            <Link
              to="/builder"
              className="app-button-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition"
            >
              <Plus className="w-5 h-5" /> Start New Draft
            </Link>
          </div>

          <Row gutter={[16, 16]} className="mb-10">
            <Col xs={24} md={8}>
              <Card className="app-glass app-glass-hover rounded-2xl border-0" bordered={false}>
                <Space className="w-full justify-between" align="start">
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-2">Total Drafts</p>
                    <Statistic value={resumes.length} valueStyle={{ color: '#0f172a', fontWeight: 700 }} />
                  </div>
                  <div className="p-3 rounded-2xl app-soft-bg text-[var(--app-accent)]">
                    <FileText className="w-5 h-5" />
                  </div>
                </Space>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card className="app-glass app-glass-hover rounded-2xl border-0" bordered={false}>
                <Space className="w-full justify-between" align="start">
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-2">Average Completion</p>
                    <Statistic value={averageProgress} suffix="%" valueStyle={{ color: '#0f172a', fontWeight: 700 }} />
                  </div>
                  <div className="p-3 rounded-2xl app-soft-bg text-[var(--app-accent)]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </Space>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card className="app-glass app-glass-hover rounded-2xl border-0" bordered={false}>
                <Space className="w-full justify-between" align="start">
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-2">Templates Used</p>
                    <Statistic value={new Set(resumes.map((r) => r.template_name)).size} valueStyle={{ color: '#0f172a', fontWeight: 700 }} />
                  </div>
                  <div className="p-3 rounded-2xl app-soft-bg text-[var(--app-accent)]">
                    <LayoutTemplate className="w-5 h-5" />
                  </div>
                </Space>
              </Card>
            </Col>
          </Row>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-3 border-slate-200 border-t-[var(--app-accent)] rounded-full animate-spin" />
            </div>
          ) : resumes.length === 0 ? (
            <Card className="app-glass app-glass-hover rounded-3xl p-8 md:p-16 text-center border-0" bordered={false}>
              <div className="inline-flex p-4 app-soft-bg rounded-2xl mb-6">
                <FileText className="w-10 h-10 text-[var(--app-accent)]" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-3">No drafts yet</h3>
              <p className="text-slate-500 mb-8 max-w-md mx-auto">
                Start a CV in the builder and it will appear here automatically as a draft with progress tracking.
              </p>
              <Link
                to="/builder"
                className="app-button-primary inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-medium transition"
              >
                Create Your First Draft <ArrowRight className="w-5 h-5" />
              </Link>
            </Card>
          ) : (
            <div className="space-y-10">
              <section>
                <div className="flex items-end justify-between gap-4 mb-5">
                  <div>
                    <Tag color="default">Drafts in progress</Tag>
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-900 mt-3">Draft section</h2>
                  </div>
                  <span className="text-sm text-slate-500">{draftResumes.length} active drafts</span>
                </div>

                {draftResumes.length === 0 ? (
                  <Card className="app-glass app-glass-hover rounded-3xl border-0" bordered={false}>
                    <Empty description="No draft CVs yet" />
                  </Card>
                ) : (
                  <Row gutter={[20, 20]}>
                    {draftResumes.map((resume) => (
                      <Col xs={24} md={12} xl={8} key={resume.id}>
                        <Card hoverable bordered={false} className="app-glass app-glass-hover rounded-3xl overflow-hidden h-full border-0" bodyStyle={{ padding: 0 }}>
                          <div className="h-2 w-full" style={{ background: resume.accent_color || TEMPLATE_COLORS[resume.template_name] || '#6e7b6f' }} />
                          <div className="p-6 flex flex-col gap-4">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <Tag color="default">{resume.draft_status}</Tag>
                                <h3 className="text-lg font-bold text-slate-900 mt-3 mb-1 truncate">{resume.title}</h3>
                                <p className="text-sm text-slate-500 truncate">{resume.email || 'Email not added yet'}</p>
                              </div>
                              <Badge status={resume.progress >= 100 ? 'success' : 'processing'} text={`${resume.progress}%`} />
                            </div>

                            <Progress percent={resume.progress} strokeColor={resume.accent_color || TEMPLATE_COLORS[resume.template_name] || '#6e7b6f'} />

                            <div className="flex items-center gap-1.5 text-xs text-slate-400">
                              <Clock className="w-3.5 h-3.5" />
                              Started: {formatDate(resume.created_at)}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleContinueEditing(resume)}
                                className="flex-1 flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-[var(--app-accent)] hover:text-[var(--app-accent)] transition-all"
                              >
                                <Edit3 className="w-4 h-4" /> Continue
                              </button>
                              <button
                                onClick={() => handleDelete(resume.id)}
                                disabled={deleting === resume.id}
                                className="p-2.5 rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition-all disabled:opacity-50"
                              >
                                {deleting === resume.id ? (
                                  <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </section>

              {readyResumes.length > 0 && (
                <section>
                  <div className="flex items-end justify-between gap-4 mb-5">
                    <div>
                      <Tag color="default">Completed</Tag>
                      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 mt-3">Ready CVs</h2>
                    </div>
                    <span className="text-sm text-slate-500">{readyResumes.length} ready to export</span>
                  </div>

                  <Row gutter={[20, 20]}>
                    {readyResumes.map((resume) => (
                      <Col xs={24} md={12} xl={8} key={resume.id}>
                        <Card hoverable bordered={false} className="app-glass app-glass-hover rounded-3xl overflow-hidden h-full border-0" bodyStyle={{ padding: 0 }}>
                          <div className="h-2 w-full" style={{ background: resume.accent_color || TEMPLATE_COLORS[resume.template_name] || '#6e7b6f' }} />
                          <div className="p-6 flex flex-col gap-4">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <Tag color="default">{resume.draft_status}</Tag>
                                <h3 className="text-lg font-bold text-slate-900 mt-3 mb-1 truncate">{resume.title}</h3>
                                <p className="text-sm text-slate-500 truncate">{resume.email || 'Email not added yet'}</p>
                              </div>
                              <Badge status="success" text={`${resume.progress}%`} />
                            </div>

                            <Progress percent={resume.progress} strokeColor="var(--app-accent)" />

                            <div className="flex items-center gap-1.5 text-xs text-slate-400">
                              <Clock className="w-3.5 h-3.5" />
                              Completed: {formatDate(resume.updated_at)}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleContinueEditing(resume)}
                                className="flex-1 flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-[var(--app-accent)] hover:text-[var(--app-accent)] transition-all"
                              >
                                <Edit3 className="w-4 h-4" /> View
                              </button>
                              <button
                                onClick={() => handleDelete(resume.id)}
                                disabled={deleting === resume.id}
                                className="p-2.5 rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition-all disabled:opacity-50"
                              >
                                {deleting === resume.id ? (
                                  <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </section>
              )}

              <Link
                to="/builder"
                className="rounded-2xl border-2 border-dashed border-slate-200 p-6 flex flex-col items-center justify-center gap-4 hover:border-[var(--app-accent)] hover:bg-[var(--app-accent-soft)] transition-all min-h-[220px] group app-surface"
              >
                <div className="p-3 bg-white rounded-2xl shadow-sm group-hover:shadow-md transition-all">
                  <Plus className="w-8 h-8 text-slate-400 group-hover:text-[var(--app-accent)] transition-colors" />
                </div>
                <span className="text-sm font-medium text-slate-400 group-hover:text-[var(--app-accent)] transition-colors">
                  Create New Draft
                </span>
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

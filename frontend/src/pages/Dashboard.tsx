import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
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
  updated_at: string;
  created_at: string;
};

const TEMPLATE_COLORS: Record<string, string> = {
  executive: '#1877F2',
  minimal: '#334155',
  sidebar: '#0891b2',
  creative: '#8b5cf6',
  modern: '#059669',
  classic: '#92400e',
  tech: '#1e293b',
  elegant: '#7c3aed',
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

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
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 pt-10 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900">
                Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
              </h1>
              <p className="text-slate-500 mt-2 text-lg">
                Manage your resumes and create new ones.
              </p>
            </div>
            <Link
              to="/builder"
              className="flex items-center gap-2 px-6 py-3 bg-[#1877F2] text-white rounded-xl font-bold hover:bg-[#166fe5] hover:shadow-lg transition-all"
            >
              <Plus className="w-5 h-5" /> Create New CV
            </Link>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-50 rounded-xl">
                  <FileText className="w-5 h-5 text-[#1877F2]" />
                </div>
                <span className="text-sm font-semibold text-slate-500">Total Resumes</span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900">{resumes.length}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-50 rounded-xl">
                  <LayoutTemplate className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-sm font-semibold text-slate-500">Templates Used</span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900">
                {new Set(resumes.map((r) => r.template_name)).size}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-50 rounded-xl">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-sm font-semibold text-slate-500">AI Powered</span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900">100%</p>
            </div>
          </div>

          {/* Resumes Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-3 border-slate-200 border-t-[#1877F2] rounded-full animate-spin" />
            </div>
          ) : resumes.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-16 text-center">
              <div className="inline-flex p-4 bg-blue-50 rounded-2xl mb-6">
                <FileText className="w-10 h-10 text-[#1877F2]" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">No resumes yet</h3>
              <p className="text-slate-500 mb-8 max-w-md mx-auto">
                Create your first AI-powered resume and it will appear here. You can save, edit, and manage all your CVs from this dashboard.
              </p>
              <Link
                to="/builder"
                className="inline-flex items-center gap-2 px-8 py-4 bg-[#1877F2] text-white rounded-xl font-bold hover:bg-[#166fe5] hover:shadow-lg transition-all"
              >
                Create Your First CV <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden"
                >
                  {/* Color Bar */}
                  <div
                    className="h-2 w-full"
                    style={{ background: resume.accent_color || TEMPLATE_COLORS[resume.template_name] || '#1877F2' }}
                  />

                  <div className="p-6">
                    {/* Template Badge */}
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className="text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                        style={{
                          background: `${TEMPLATE_COLORS[resume.template_name] || '#1877F2'}15`,
                          color: TEMPLATE_COLORS[resume.template_name] || '#1877F2',
                        }}
                      >
                        {resume.template_name}
                      </span>
                    </div>

                    {/* Title & Info */}
                    <h3 className="text-lg font-bold text-slate-900 mb-1 truncate">
                      {resume.title}
                    </h3>
                    {resume.email && (
                      <p className="text-sm text-slate-400 mb-4 truncate">{resume.email}</p>
                    )}

                    {/* Date */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-5">
                      <Clock className="w-3.5 h-3.5" />
                      Last edited: {formatDate(resume.updated_at)}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleContinueEditing(resume)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-all"
                      >
                        <Edit3 className="w-4 h-4" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(resume.id)}
                        disabled={deleting === resume.id}
                        className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-all disabled:opacity-50"
                      >
                        {deleting === resume.id ? (
                          <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* New Resume Card */}
              <Link
                to="/builder"
                className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-6 flex flex-col items-center justify-center gap-4 hover:border-[#1877F2] hover:bg-blue-50/30 transition-all min-h-[240px] group"
              >
                <div className="p-3 bg-white rounded-2xl shadow-sm group-hover:shadow-md transition-all">
                  <Plus className="w-8 h-8 text-slate-400 group-hover:text-[#1877F2] transition-colors" />
                </div>
                <span className="text-sm font-bold text-slate-400 group-hover:text-[#1877F2] transition-colors">
                  Create New CV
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

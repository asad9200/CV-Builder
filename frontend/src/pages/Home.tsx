import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ArrowRight, FileText, Bot, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 relative overflow-hidden bg-gradient-to-b from-primary/10 to-transparent pt-20 pb-32">
        {/* Animated Background Blob */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm text-sm font-semibold text-slate-700 mb-8 animate-fade-in-up">
          <Sparkles className="w-4 h-4 text-primary" /> Introducing the Smartest AI CV Builder
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight max-w-4xl leading-tight mb-6 mt-4">
          Build your dream resume with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-dark">AI precision.</span>
        </h1>

        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed">
          Stop struggling with formatting and writer's block. Chat with our intelligent assistant to extract your experience and instantly generate a beautifully formatted, recruiter-ready PDF.
        </p>

        <div className="flex items-center gap-4">
          <Link to="/builder" className="group flex items-center gap-2 px-8 py-4 bg-black text-white rounded-full font-bold text-lg hover:bg-slate-800 hover:shadow-xl transition-all hover:-translate-y-1">
            Start Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/login" className="px-8 py-4 bg-white text-slate-800 rounded-full font-bold text-lg border border-slate-200 hover:bg-slate-50 hover:shadow-md transition">
            Log in to Vault
          </Link>
        </div>

        {/* Feature Cards Showcase */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full text-left">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-start gap-4 hover:shadow-xl transition-shadow">
            <div className="bg-primary/10 p-3 rounded-2xl"><Bot className="w-8 h-8 text-primary" /></div>
            <h3 className="text-xl font-bold text-slate-900">Conversational UI</h3>
            <p className="text-slate-600">Just talk to the AI naturally using text or voice. It will ask the right questions to pull out your best points.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-start gap-4 hover:shadow-xl transition-shadow">
            <div className="bg-primary/20 p-3 rounded-2xl"><Sparkles className="w-8 h-8 text-primary-dark" /></div>
            <h3 className="text-xl font-bold text-slate-900">Live A4 Preview</h3>
            <p className="text-slate-600">Watch your resume update in real-time on the right side of the screen with perfect print-ready margins.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-start gap-4 hover:shadow-xl transition-shadow">
            <div className="bg-primary/10 p-3 rounded-2xl"><FileText className="w-8 h-8 text-primary" /></div>
            <h3 className="text-xl font-bold text-slate-900">Secure Storage</h3>
            <p className="text-slate-600">Create an account to securely save multiple versions of your resume and switch templates seamlessly anytime.</p>
          </div>
        </div>

        {/* Front View Demonstration Section */}
        <div className="mt-32 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-16 px-4">
          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="relative w-full max-w-md aspect-[1/1.4] bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-200">
              <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>
              <div className="p-8">
                <div className="flex gap-4 items-center border-b border-slate-200 pb-6 mb-6">
                  <div className="w-16 h-16 bg-slate-200 rounded-full"></div>
                  <div>
                    <div className="w-32 h-6 bg-slate-800 rounded mb-2"></div>
                    <div className="w-24 h-4 bg-primary/80 rounded"></div>
                  </div>
                </div>
                <div className="space-y-6">
                  <div>
                    <div className="w-16 h-4 bg-slate-300 rounded mb-3"></div>
                    <div className="space-y-2">
                      <div className="w-full h-3 bg-slate-100 rounded"></div>
                      <div className="w-full h-3 bg-slate-100 rounded"></div>
                      <div className="w-4/5 h-3 bg-slate-100 rounded"></div>
                    </div>
                  </div>
                  <div>
                    <div className="w-24 h-4 bg-slate-300 rounded mb-3"></div>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <div className="w-32 h-3 bg-slate-600 rounded"></div>
                          <div className="w-16 h-3 bg-primary/50 rounded"></div>
                        </div>
                        <div className="w-full h-3 bg-slate-100 rounded mb-1"></div>
                        <div className="w-5/6 h-3 bg-slate-100 rounded"></div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <div className="w-28 h-3 bg-slate-600 rounded"></div>
                          <div className="w-16 h-3 bg-primary/50 rounded"></div>
                        </div>
                        <div className="w-full h-3 bg-slate-100 rounded mb-1"></div>
                        <div className="w-3/4 h-3 bg-slate-100 rounded"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-4 right-4 animate-bounce p-3 bg-primary text-white rounded-full shadow-lg">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>
          </div>
          
          <div className="w-full lg:w-1/2 text-left">
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">
              Watch your resume build itself.
            </h2>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
              Experience the power of our real-time generation. As you chat with our AI, your resume updates simultaneously, keeping you in complete control.
            </p>
            
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-slate-700 text-lg">
                <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0" /> Real-time A4 preview
              </li>
              <li className="flex items-center gap-3 text-slate-700 text-lg">
                <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0" /> ATS-friendly formatting
              </li>
              <li className="flex items-center gap-3 text-slate-700 text-lg">
                <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0" /> Export to high-quality PDF
              </li>
            </ul>

            <Link to="/builder" className="mt-10 inline-flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-full font-bold text-lg hover:bg-primary-dark hover:shadow-xl transition-all">
              Try the Builder <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

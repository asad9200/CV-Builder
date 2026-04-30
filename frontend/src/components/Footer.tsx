import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-slate-900 border-t border-slate-800 pt-16 pb-8 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start gap-10">
        <div className="max-w-xs">
          <Link to="/" className="flex items-center gap-2 text-white hover:opacity-80 transition cursor-pointer mb-4">
            <div className="bg-primary p-1 rounded-md border-b-2 border-primary-dark">
              <Layers className="w-6 h-6 text-white" fill="#fff" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">AI CV Builder</span>
          </Link>
          <p className="text-slate-400 text-sm">
            The smartest way to build your resume. Let AI help you highlight your best skills and land your dream job.
          </p>
        </div>

        <div className="flex gap-16">
          <div className="flex flex-col gap-3">
            <h4 className="text-white font-semibold mb-2">Product</h4>
            <Link to="/builder" className="text-slate-400 hover:text-white transition text-sm">Builder</Link>
            <Link to="#" className="text-slate-400 hover:text-white transition text-sm">Templates</Link>
            <Link to="#" className="text-slate-400 hover:text-white transition text-sm">Pricing</Link>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="text-white font-semibold mb-2">Company</h4>
            <Link to="#" className="text-slate-400 hover:text-white transition text-sm">About Us</Link>
            <Link to="#" className="text-slate-400 hover:text-white transition text-sm">Careers</Link>
            <Link to="#" className="text-slate-400 hover:text-white transition text-sm">Contact</Link>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="text-white font-semibold mb-2">Legal</h4>
            <Link to="#" className="text-slate-400 hover:text-white transition text-sm">Privacy Policy</Link>
            <Link to="#" className="text-slate-400 hover:text-white transition text-sm">Terms of Service</Link>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto mt-16 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <p>&copy; {new Date().getFullYear()} AI CV Builder. All rights reserved.</p>
      </div>
    </footer>
  );
}

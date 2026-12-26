import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Mail, 
  ShieldCheck, 
  Sparkles, 
  Send, 
  CheckCircle2, 
  Globe2, 
  BookOpen, 
  MapPin, 
  Phone, 
  Github, 
  Linkedin, 
  Award, 
  GraduationCap, 
  Code, 
  Briefcase, 
  Layers, 
  FileText, 
  User, 
  ExternalLink,
  MessageSquare,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';

export const AboutPage: React.FC = () => {
  return (
    <div id="about-us-page" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 pb-24 font-sans">
      <Breadcrumbs items={[{ label: 'About ScholarBridge & Leadership' }]} />

      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-8 sm:p-12 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold tracking-wide border border-indigo-500/30">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Our Mission & Leadership</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            About ScholarBridge & Leadership
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            ScholarBridge was engineered to democratize international higher education by providing direct, verified access to global scholarships, academic mentorship, and professional application services.
          </p>
        </div>
      </div>

      {/* Founder & Lead Developer Profile Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Avatar / Bio Card */}
          <div className="w-full lg:w-80 shrink-0 bg-gradient-to-b from-slate-900 to-indigo-950 rounded-3xl p-6 text-white text-center space-y-4 shadow-md">
            <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-500 text-slate-950 font-black text-3xl flex items-center justify-center shadow-lg shadow-amber-500/20">
              MIA
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Mir Ishfaq Ahmad</h2>
              <p className="text-xs font-semibold text-amber-400 mt-1">
                Founder, MERN Stack Developer & CS Lecturer
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Full-Stack Engineer & Academic Mentor
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-2 text-left text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Munda Qala, Dir Lower, KPK, Pakistan</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href="https://wa.me/923463079238" target="_blank" rel="noopener noreferrer" className="hover:underline text-emerald-300 font-mono">
                  +92-346-3079238
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="truncate">techhub905@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="truncate">mirishfaqahmad905@gmail.com</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-center gap-3">
              <a
                href="https://github.com/Mirishfaqahmad905"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              <a
                href="https://wa.me/923463079238"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Detailed Biography & Qualifications */}
          <div className="flex-1 space-y-6 text-sm text-slate-700 leading-relaxed">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Professional Biography</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900">
                Engineering Academic Discovery & Full-Stack Solutions
              </h3>
              <p className="mt-3">
                I am a passionate and results-driven MERN Stack Developer with over three years of hands-on experience designing, developing, and deploying modern full-stack web applications. My core expertise spans React.js, Node.js, Express.js, and MongoDB, alongside deep proficiency in RESTful API development, database architecture, and responsive UI engineering.
              </p>
              <p className="mt-2">
                In parallel with my software engineering career, I serve as a <strong>Computer Science Lecturer</strong> at Jamal College of Science (JMC) and Khyber College of Munda, delivering conceptual and practical education in programming, database management systems (DBMS), networking, and modern web technologies.
              </p>
            </div>

            {/* Academic Credentials */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
                <span>Education & Qualifications</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="font-bold text-slate-900 block">BS Computer Science</span>
                  <span className="text-slate-600">University of Malakand (2020 – 2024)</span>
                  <span className="text-indigo-600 font-semibold block mt-1">CGPA: 3.4 / 4.0</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="font-bold text-slate-900 block">Diploma in Information Tech (DIT)</span>
                  <span className="text-slate-600">BTE Peshawar</span>
                  <span className="text-emerald-600 font-semibold block mt-1">Score: 95% (Distinction)</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="font-bold text-slate-900 block">F.Sc (Computer Science)</span>
                  <span className="text-slate-600">Govt HSS Munda</span>
                  <span className="text-slate-600 font-semibold block mt-1">Score: 70.82%</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="font-bold text-slate-900 block">Google Cybersecurity Certificate</span>
                  <span className="text-slate-600">Professional Cybersecurity Program</span>
                  <span className="text-amber-600 font-semibold block mt-1">In Progress (Expected 2 Months)</span>
                </div>
              </div>
            </div>

            {/* Core Technical Capabilities */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                <Code className="w-5 h-5 text-indigo-600" />
                <span>Core Technical & Teaching Skills</span>
              </h4>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  'React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript (ES6+)',
                  'TypeScript', 'Tailwind CSS', 'Bootstrap', 'REST APIs', 'JWT Auth',
                  'MySQL', 'PostgreSQL', 'SQL Server', 'Oracle DBA', 'Git & GitHub',
                  'Vercel & Netlify Deployment', 'Windows Server', 'Linux & Networking'
                ].map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-800 font-medium rounded-lg border border-slate-200">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Overview Section */}
      <div className="bg-gradient-to-br from-indigo-50 to-slate-100 rounded-3xl border border-indigo-100 p-8 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full Mentorship & Delivery</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Comprehensive Services We Provide For You
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              From international portal applications and ATS CV designs to complete research proposals and web systems.
            </p>
          </div>
          <Link
            to="/services"
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 shrink-0"
          >
            <span>Explore All Services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-slate-900 text-sm">We Apply For You</h3>
            <p className="text-xs text-slate-600">
              Complete submission on government and university portals (DAAD, MEXT, GKS, CSC, Turkiye Burslari).
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Academic CV & SOP Design</h3>
            <p className="text-xs text-slate-600">
              ATS-optimized academic CVs, statements of purpose, and custom motivation letters tailored to review committees.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Research Proposals & Web Apps</h3>
            <p className="text-xs text-slate-600">
              Masters & PhD research proposals with literature review, methodology, and full-stack web applications deployed on Vercel.
            </p>
          </div>
        </div>
      </div>

      {/* Trust & Guarantee */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-2">
          <ShieldCheck className="w-6 h-6 text-emerald-600" />
          <h4 className="font-bold text-slate-900 text-sm">100% Free Scholarship Portal</h4>
          <p className="text-xs text-slate-500">
            All public scholarship listings, official links, and deadline feeds remain completely free with zero subscription paywalls.
          </p>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-2">
          <Globe2 className="w-6 h-6 text-indigo-600" />
          <h4 className="font-bold text-slate-900 text-sm">Global Coverage</h4>
          <p className="text-xs text-slate-500">
            Monitoring 47 verified scholarships across Germany, USA, UK, Canada, Australia, Japan, Korea, and Europe.
          </p>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-2">
          <BookOpen className="w-6 h-6 text-amber-600" />
          <h4 className="font-bold text-slate-900 text-sm">Direct Mentorship</h4>
          <p className="text-xs text-slate-500">
            Directly supervised by experienced academic educators and professional software engineers.
          </p>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { addToast } = useApp();
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '',
    service: 'application_submission',
    subject: '', 
    message: '' 
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    addToast({
      type: 'success',
      title: 'Message Received Successfully! 🎉',
      message: 'Mir Ishfaq Ahmad and our team will review your inquiry within 12 hours.'
    });
  };

  return (
    <div id="contact-us-page" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 pb-24 font-sans">
      <Breadcrumbs items={[{ label: 'Contact ScholarBridge & Mentorship Desk' }]} />

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-8 sm:p-12 text-white shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold tracking-wide border border-indigo-500/30">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Get Direct Application & Academic Assistance</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Contact Mir Ishfaq Ahmad & Team
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Need us to apply for you, design your academic CV, draft your research proposal, or ask a scholarship query? We are here to help you succeed.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Direct Contact Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6">
            <h3 className="text-lg font-bold text-slate-900">Direct Contact Details</h3>
            
            <div className="space-y-4 text-xs text-slate-600">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 block text-sm">Mir Ishfaq Ahmad</span>
                  <span className="text-[11px] text-slate-500">MERN Stack Developer & Lecturer</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">WhatsApp & Phone</span>
                  <a href="https://wa.me/923463079238" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline font-mono font-bold">
                    +92-346-3079238
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <span className="font-bold text-slate-900 block">Primary Email</span>
                  <a href="mailto:techhub905@gmail.com" className="text-indigo-600 hover:underline truncate block">
                    techhub905@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <span className="font-bold text-slate-900 block">Secondary Email</span>
                  <a href="mailto:mirishfaqahmad905@gmail.com" className="text-indigo-600 hover:underline truncate block">
                    mirishfaqahmad905@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Office / Location</span>
                  <span>Munda Qala, Dir Lower, KPK, Pakistan</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <a
                href="https://wa.me/923463079238?text=Hello%20Mir%20Ishfaq%20Ahmad,%20I%20have%20a%20scholarship%20inquiry."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Instant WhatsApp Chat</span>
              </a>
              <Link
                to="/services"
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <span>View Full Service Catalog</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Contact & Service Submission Form */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs">
          {submitted ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Message Received Successfully!</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Thank you for getting in touch. Mir Ishfaq Ahmad will personally inspect your requirements and respond via email or WhatsApp within 12 hours.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-xl"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900">Send an Inquiry or Request a Service</h3>
                <p className="text-slate-500 text-xs mt-0.5">
                  Fill in your details below and specify what you need assistance with.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 uppercase tracking-wider block">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Elena Rostova"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 uppercase tracking-wider block">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. elena@example.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 uppercase tracking-wider block">WhatsApp / Phone (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. +92 346 0000000"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 uppercase tracking-wider block">Required Service</label>
                  <select
                    value={formData.service}
                    onChange={e => setFormData({ ...formData, service: e.target.value })}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 font-medium"
                  >
                    <option value="application_submission">We Apply For You (Portal Submission)</option>
                    <option value="cv_design">Academic / ATS CV Designing</option>
                    <option value="research_proposal">Research Proposal / Thesis Synopsis Drafting</option>
                    <option value="sop_motivation">Motivation Letter & SOP Writing</option>
                    <option value="lor_drafting">Recommendation Letter (LOR) Drafting</option>
                    <option value="web_deployment">Full-Stack Web Dev & Vercel Deployment</option>
                    <option value="general_inquiry">General Scholarship Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Brief summary of your inquiry (e.g. Germany Master's Application Help)"
                  value={formData.subject}
                  onChange={e => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Message Details</label>
                <textarea
                  rows={5}
                  required
                  placeholder="Provide your background, target country, program, deadlines, or questions..."
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">🔒 Confidential. Responded within 12 hours.</span>
                <button
                  type="submit"
                  className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Inquiry</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div id="privacy-page" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 pb-20">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl font-black text-slate-900">Privacy Policy</h1>
        <p className="text-slate-500">Last updated: December 26, 2026. ScholarBridge is operated by Mir Ishfaq Ahmad, Munda Qala, Dir Lower, Khyber Pakhtunkhwa, Pakistan. Privacy contact: techhub905@gmail.com</p>
        <p>
          At ScholarBridge, student privacy and data security are our highest priority. We do not sell personal data to advertisers or third-party marketing brokers.
        </p>
        <h3 className="text-base font-bold text-slate-900 pt-3">Information We Collect</h3>
        <p>
          We only store optional student email addresses for weekly scholarship deadline notifications, and local browser bookmarks stored on your device. Any consultation data submitted through our forms is treated with strict academic confidentiality.
        </p>
        <h3 className="text-base font-bold text-slate-900 pt-3">Cookies, Analytics and Advertising</h3><p>We use local storage to remember bookmarks and preferences on your device. ScholarBridge may display ads served by Google AdSense. Google and its partners may use cookies, including the DoubleClick cookie, to serve ads based on your visits to this and other websites, measure ad performance, and limit how often you see the same ad. You can opt out of personalised advertising in Google Ads Settings (adssettings.google.com) and learn how Google uses data at policies.google.com/technologies/partner-sites. You can also block or delete cookies in your browser settings; some features such as saved bookmarks may then stop working. Where consent is required by law, advertising and analytics cookies are used only in line with the consent choices presented to you.</p><h3 className="text-base font-bold text-slate-900 pt-3">How We Use and Protect Information</h3><p>Contact-form details are used only to reply to your inquiry or deliver a service you requested. Newsletter emails are used only for scholarship alerts, and every message includes an unsubscribe route. We do not sell personal data. Access is limited to the site operator, and we keep inquiry records only as long as needed to provide support and meet legal obligations.</p><h3 className="text-base font-bold text-slate-900 pt-3">Your Rights and Choices</h3><p>You may ask us to access, correct, or delete personal information you have sent us, or to stop sending alerts, by writing to techhub905@gmail.com. We will respond within a reasonable time and may need to verify that the request comes from you. Children should use ScholarBridge only with a parent or guardian where local law requires it.</p><h3 className="text-base font-bold text-slate-900 pt-3">Changes to This Policy</h3><p>We may update this policy when our features or advertising partners change. The date at the top shows the latest version, and material changes will be reflected on this page.</p><h3 className="text-base font-bold text-slate-900 pt-3">External Portals</h3>
        <p>
          When you click &quot;Apply on Official Portal&quot;, you are redirected to the official host university, embassy, or government ministry website. Please consult their respective privacy policies.
        </p>
      </div>
    </div>
  );
};

// Legal pages for AdSense transparency

const LegalShell: React.FC<{id:string;label:string;title:string;children:React.ReactNode}> = ({id,label,title,children}) => (
  <div id={id} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 pb-20">
    <Breadcrumbs items={[{ label }]} />
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
      <h1 className="text-2xl font-black text-slate-900">{title}</h1>
      <p className="text-slate-500">Last updated: December 26, 2026. ScholarBridge is operated by Mir Ishfaq Ahmad, Munda Qala, Dir Lower, Khyber Pakhtunkhwa, Pakistan. Contact: techhub905@gmail.com</p>
      {children}
    </div>
  </div>
);
const H: React.FC<{children:React.ReactNode}> = ({children}) => <h2 className="text-base font-bold text-slate-900 pt-3">{children}</h2>;

export const TermsPage: React.FC = () => (
  <LegalShell id="terms-page" label="Terms of Service" title="Terms of Service">
    <p>By using ScholarBridge you agree to these terms. ScholarBridge is an independent educational directory and guide service. We are not a university, embassy, government agency, or scholarship provider, and we cannot award scholarships, visas, or admissions.</p>
    <H>Using our content</H><p>Our listings, guides, and tools are provided for personal, non-commercial research. You may link to our pages and quote short excerpts with attribution. You may not scrape the directory in bulk, republish our guides as your own, misrepresent our content as an official announcement, or use the site to send spam or fraudulent applications.</p>
    <H>Accuracy and official sources</H><p>Deadlines, eligibility rules, funding amounts, and document requirements change without notice and are set only by the awarding institution. Always confirm every detail on the official portal linked from a listing before applying or paying any fee. If our summary and the official source differ, the official source prevails.</p>
    <H>Submissions</H><p>When you contact us or request a service, provide accurate information and only documents you have the right to share. You remain responsible for reviewing and submitting your own applications truthfully. We will never ask you to falsify documents, grades, test scores, or identity, and we may refuse work that involves misrepresentation.</p>
    <H>Paid services</H><p>Optional services such as CV design, statement drafting, and application assistance are described on the Services page. Scope, price, and delivery time are agreed in writing before work begins. Paying for assistance does not guarantee admission, a scholarship, or a visa, because those decisions belong solely to the awarding institutions.</p>
    <H>Advertising</H><p>ScholarBridge may display advertising, including Google AdSense ads, to keep the directory free. Ads are labelled by the ad provider and are not endorsements. Clicking an ad takes you to a third-party site governed by its own terms and privacy policy.</p>
    <H>Liability</H><p>We work to keep information current, but the site is provided as-is. To the extent permitted by law, we are not liable for missed deadlines, changed criteria, or decisions made by third-party institutions based on summaries on this site.</p>
    <H>Changes and contact</H><p>We may update these terms as the site evolves; the date above shows the latest version. Questions can be sent to techhub905@gmail.com or through the Contact page.</p>
  </LegalShell>
);

export const DisclaimerPage: React.FC = () => (
  <LegalShell id="disclaimer-page" label="Disclaimer" title="Disclaimer">
    <p>ScholarBridge publishes original summaries, checklists, and guidance to help students discover scholarships and prepare stronger applications. The content is educational information, not legal, immigration, financial, or admissions advice for your individual circumstances.</p>
    <H>Not an official source</H><p>We are not affiliated with, endorsed by, or acting for the universities, governments, embassies, or foundations named in our listings unless a page explicitly says so. Program names and trademarks belong to their owners and are used only to identify the opportunities we describe.</p>
    <H>Verify before you apply</H><p>Scholarship rules are revised every cycle. Before applying, confirm eligibility, deadlines in the relevant time zone, required documents, language-test rules, and any application fee on the official portal. Never pay an unofficial agent who promises a guaranteed scholarship, and never submit documents you know to be inaccurate.</p>
    <H>External links and ads</H><p>Links to official portals, universities, and advertisers are provided for convenience. We do not control those websites and are not responsible for their content, availability, or privacy practices. Sponsored or advertising material is identified as such and does not influence our editorial listings.</p>
    <H>Corrections</H><p>If you find an outdated deadline or an error in a guide, please tell us at techhub905@gmail.com with the page address and the official source. We review correction reports and update pages where the official evidence supports a change.</p>
  </LegalShell>
);

export const EditorialPolicyPage: React.FC = () => (
  <LegalShell id="editorial-policy-page" label="Editorial Policy" title="Editorial Policy and How We Verify Scholarships">
    <p>ScholarBridge exists to save students time without misleading them. This page explains how listings and guides are produced so readers, universities, and advertisers can judge the quality of our work.</p>
    <H>Original content</H><p>Our guides, checklists, comparisons, and explanations are written for ScholarBridge by its editor, Mir Ishfaq Ahmad, a computer science lecturer and developer based in Khyber Pakhtunkhwa, Pakistan. We do not copy scholarship announcements word for word. Where we summarise an official call, we rewrite it in our own structure, add practical preparation advice, and link to the official source so readers can verify the original.</p>
    <H>Source hierarchy</H><p>We prefer primary sources in this order: the awarding government, university, or foundation portal; its official PDF call or handbook; then reputable institutional announcements. Social-media posts and agent claims are never treated as proof of a deadline or funding amount.</p>
    <H>Verification checklist</H><p>Before a listing is published we check the host institution, eligible degree levels and nationalities, funding coverage, application window, required documents, language requirements, and the official application link. Listings whose deadlines have passed are marked closed or removed from open-opportunity collections rather than presented as available.</p>
    <H>Updates and corrections</H><p>Scholarship cycles change annually. We review high-traffic listings when a new call opens and correct errors reported by readers after checking the official source. Material corrections are reflected on the page itself; we do not silently alter a deadline to make an expired opportunity look open.</p>
    <H>Independence and advertising</H><p>Advertising, including Google AdSense, does not buy placement in our scholarship directory or favourable coverage in guides. Paid services offered by ScholarBridge, such as CV or statement help, are separate from editorial listings and never guarantee an award.</p>
    <H>Contact the editor</H><p>Send corrections, source links, or questions about a listing to techhub905@gmail.com. Please include the ScholarBridge page address and the official page you believe we should follow.</p>
  </LegalShell>
);

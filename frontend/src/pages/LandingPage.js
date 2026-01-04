import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { 
  Brain, 
  FileText, 
  ClipboardCheck, 
  MessageSquare, 
  TrendingUp,
  CheckCircle,
  Users,
  Sparkles,
  ArrowRight,
  Shield
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FileText className="w-6 h-6" />,
      title: "AI Resume Screening",
      description: "Advanced NLP parsing and skill matching with instant candidate evaluation."
    },
    {
      icon: <ClipboardCheck className="w-6 h-6" />,
      title: "Smart Testing",
      description: "Automated MCQs, coding challenges, and aptitude assessments."
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "AI Interviews",
      description: "Intelligent interview analysis with sentiment and keyword detection."
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Final Scoring",
      description: "Comprehensive candidate scoring with actionable insights."
    }
  ];

  const stats = [
    { value: "95%", label: "Accuracy" },
    { value: "10x", label: "Faster" },
    { value: "24/7", label: "Available" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold" style={{fontFamily: 'Manrope'}}>IntelliSelect</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">How It Works</a>
            <Button 
              data-testid="header-hr-dashboard-btn"
              onClick={() => navigate('/hr-dashboard')} 
              variant="outline" 
              className="rounded-full"
            >
              HR Dashboard
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-gradient min-h-[80vh] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(59,130,246,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(168,85,247,0.1),transparent_50%)]" />
        
        <div className="container mx-auto px-4 md:px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200 mb-8">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-600">AI-Powered Recruitment</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6" style={{fontFamily: 'Manrope'}}>
            Hire Smarter with
            <br />
            <span className="gradient-text">AI-Driven Selection</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Automate your entire recruitment process with intelligent resume screening, 
            adaptive testing, and AI-powered interviews.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              data-testid="hero-apply-now-btn"
              onClick={() => navigate('/apply')} 
              size="lg" 
              className="rounded-full h-12 px-8 text-base shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
              style={{background: 'hsl(221, 83%, 53%)'}}
            >
              Apply as Candidate
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              data-testid="hero-hr-dashboard-btn"
              onClick={() => navigate('/hr-dashboard')} 
              size="lg" 
              variant="outline" 
              className="rounded-full h-12 px-8 text-base"
            >
              View HR Dashboard
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-600" style={{fontFamily: 'Manrope'}}>
                  {stat.value}
                </div>
                <div className="text-sm text-slate-600 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-50/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4" style={{fontFamily: 'Manrope'}}>
              Complete AI Selection Pipeline
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              From resume screening to final decision, every step powered by advanced AI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <div 
                key={idx}
                className="bg-white rounded-2xl p-8 border border-slate-100 card-hover"
                data-testid={`feature-card-${idx}`}
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2" style={{fontFamily: 'Manrope'}}>
                  {feature.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4" style={{fontFamily: 'Manrope'}}>
              How It Works
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Simple, automated, and intelligent recruitment in 4 steps
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-8">
            {[
              {
                step: "01",
                title: "Candidate Registration",
                description: "Candidates upload resume and fill basic details. AI instantly extracts and analyzes information.",
                icon: <Users className="w-6 h-6" />
              },
              {
                step: "02",
                title: "AI Resume Screening",
                description: "NLP-based parsing matches skills with job requirements. Instant shortlist/reject/hold decision.",
                icon: <Brain className="w-6 h-6" />
              },
              {
                step: "03",
                title: "Online Assessment",
                description: "Automated MCQs and technical tests. Real-time scoring and evaluation.",
                icon: <ClipboardCheck className="w-6 h-6" />
              },
              {
                step: "04",
                title: "AI Interview & Scoring",
                description: "Text-based interview with AI analysis. Final comprehensive score and hiring decision.",
                icon: <CheckCircle className="w-6 h-6" />
              }
            ].map((item, idx) => (
              <div 
                key={idx} 
                className="flex gap-6 items-start bg-white rounded-xl p-6 border border-slate-100"
                data-testid={`step-${idx}`}
              >
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-xl" style={{fontFamily: 'Manrope'}}>
                    {item.step}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-semibold" style={{fontFamily: 'Manrope'}}>
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-slate-900 text-white rounded-3xl mx-4 md:mx-8 my-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(59,130,246,0.2),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(168,85,247,0.2),transparent_50%)]" />
        
        <div className="container mx-auto px-4 md:px-6 text-center relative z-10">
          <Shield className="w-16 h-16 mx-auto mb-6 text-blue-400" />
          <h2 className="text-3xl md:text-5xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>
            Ready to Transform Your Hiring?
          </h2>
          <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
            Join forward-thinking companies using AI to find the best talent faster.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              data-testid="cta-apply-btn"
              onClick={() => navigate('/apply')} 
              size="lg" 
              className="rounded-full h-12 px-8 bg-white text-slate-900 hover:bg-slate-100"
            >
              Start Application
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              data-testid="cta-hr-dashboard-btn"
              onClick={() => navigate('/hr-dashboard')} 
              size="lg" 
              variant="outline" 
              className="rounded-full h-12 px-8 border-white text-white hover:bg-white/10"
            >
              Access HR Dashboard
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-100">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold" style={{fontFamily: 'Manrope'}}>IntelliSelect</span>
            </div>
            <p className="text-sm text-slate-600">
              © 2025 IntelliSelect. AI-powered recruitment made simple.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

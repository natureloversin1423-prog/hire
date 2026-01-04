import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { Brain, Upload, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const CandidateRegister = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [candidateId, setCandidateId] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    skills: '',
    experience_years: '',
    education: '',
    resume: null
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.resume) {
      toast.error('Please upload your resume');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('full_name', formData.full_name);
      data.append('email', formData.email);
      data.append('phone', formData.phone);
      data.append('skills', formData.skills);
      data.append('experience_years', formData.experience_years);
      data.append('education', formData.education);
      data.append('resume', formData.resume);

      const response = await axios.post(
        `${BACKEND_URL}/api/candidates/register`,
        data,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      if (response.data.success) {
        setCandidateId(response.data.candidate_id);
        setAnalysis(response.data.analysis);
        setSuccess(true);
        toast.success('Application submitted successfully!');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.detail || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (success && candidateId) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-2xl">
          <div className="bg-white rounded-2xl p-8 md:p-12 border border-slate-100 text-center">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>
              Application Submitted!
            </h1>
            
            <p className="text-lg text-slate-600 mb-6">
              Your resume has been analyzed by our AI system.
            </p>

            {analysis && (
              <div className="bg-slate-50 rounded-xl p-6 mb-8 text-left">
                <h3 className="text-lg font-semibold mb-4" style={{fontFamily: 'Manrope'}}>AI Analysis Results</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Overall Score:</span>
                    <span className="font-semibold text-blue-600">{analysis.overall_score}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Status:</span>
                    <span className={`font-semibold px-3 py-1 rounded-full text-sm ${
                      analysis.recommendation === 'shortlisted' ? 'bg-green-100 text-green-700' :
                      analysis.recommendation === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {analysis.recommendation.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-4 pt-4 border-t border-slate-200">
                    {analysis.reasoning}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                data-testid="proceed-to-test-btn"
                onClick={() => navigate(`/test/${candidateId}`)}
                className="rounded-full px-8"
                style={{background: 'hsl(221, 83%, 53%)'}}
              >
                Proceed to Test
              </Button>
              <Button
                data-testid="back-to-home-btn"
                onClick={() => navigate('/')}
                variant="outline"
                className="rounded-full px-8"
              >
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold" style={{fontFamily: 'Manrope'}}>IntelliSelect</span>
          </div>
          <Button
            data-testid="back-btn"
            onClick={() => navigate('/')}
            variant="ghost"
            className="rounded-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </header>

      {/* Form */}
      <div className="py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-5xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>
              Candidate Application
            </h1>
            <p className="text-lg text-slate-600">
              Fill in your details and upload your resume for AI screening
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 md:p-12 border border-slate-100">
            <div className="space-y-6">
              {/* Full Name */}
              <div>
                <Label htmlFor="full_name" className="text-sm font-medium mb-2 block">Full Name *</Label>
                <Input
                  id="full_name"
                  data-testid="full-name-input"
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  className="h-11 rounded-lg"
                  required
                  placeholder="John Doe"
                />
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email" className="text-sm font-medium mb-2 block">Email *</Label>
                <Input
                  id="email"
                  data-testid="email-input"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="h-11 rounded-lg"
                  required
                  placeholder="john@example.com"
                />
              </div>

              {/* Phone */}
              <div>
                <Label htmlFor="phone" className="text-sm font-medium mb-2 block">Phone *</Label>
                <Input
                  id="phone"
                  data-testid="phone-input"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="h-11 rounded-lg"
                  required
                  placeholder="+1 234 567 8900"
                />
              </div>

              {/* Skills */}
              <div>
                <Label htmlFor="skills" className="text-sm font-medium mb-2 block">Skills *</Label>
                <Textarea
                  id="skills"
                  data-testid="skills-input"
                  value={formData.skills}
                  onChange={(e) => setFormData({...formData, skills: e.target.value})}
                  className="min-h-[100px] rounded-lg"
                  required
                  placeholder="e.g., Python, React, Node.js, Machine Learning"
                />
              </div>

              {/* Experience */}
              <div>
                <Label htmlFor="experience_years" className="text-sm font-medium mb-2 block">Years of Experience *</Label>
                <Input
                  id="experience_years"
                  data-testid="experience-input"
                  type="number"
                  min="0"
                  value={formData.experience_years}
                  onChange={(e) => setFormData({...formData, experience_years: e.target.value})}
                  className="h-11 rounded-lg"
                  required
                  placeholder="5"
                />
              </div>

              {/* Education */}
              <div>
                <Label htmlFor="education" className="text-sm font-medium mb-2 block">Education *</Label>
                <Input
                  id="education"
                  data-testid="education-input"
                  type="text"
                  value={formData.education}
                  onChange={(e) => setFormData({...formData, education: e.target.value})}
                  className="h-11 rounded-lg"
                  required
                  placeholder="Bachelor's in Computer Science"
                />
              </div>

              {/* Resume Upload */}
              <div>
                <Label htmlFor="resume" className="text-sm font-medium mb-2 block">Resume (PDF or DOC/DOCX) *</Label>
                <div className="mt-2">
                  <label
                    htmlFor="resume"
                    data-testid="resume-upload-label"
                    className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg hover:border-blue-500 transition-colors cursor-pointer bg-slate-50 hover:bg-blue-50"
                  >
                    <div className="text-center">
                      <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <span className="text-sm text-slate-600">
                        {formData.resume ? formData.resume.name : 'Click to upload resume'}
                      </span>
                    </div>
                  </label>
                  <input
                    id="resume"
                    data-testid="resume-upload-input"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setFormData({...formData, resume: e.target.files[0]})}
                    className="hidden"
                    required
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              data-testid="submit-application-btn"
              disabled={loading}
              className="w-full mt-8 h-12 rounded-full text-base"
              style={{background: 'hsl(221, 83%, 53%)'}}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                'Submit Application'
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CandidateRegister;

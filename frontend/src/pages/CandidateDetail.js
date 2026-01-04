import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { 
  Brain, 
  ArrowLeft, 
  FileText, 
  ClipboardCheck, 
  MessageSquare, 
  TrendingUp,
  Loader2,
  Mail,
  Phone,
  Briefcase,
  GraduationCap
} from 'lucide-react';
import axios from 'axios';
import { 
  RadialBarChart, 
  RadialBar, 
  Legend, 
  ResponsiveContainer,
  PolarAngleAxis
} from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const CandidateDetail = () => {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [finalScore, setFinalScore] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCandidateDetails();
  }, [candidateId]);

  const fetchCandidateDetails = async () => {
    try {
      const [detailsRes, scoreRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/candidates/${candidateId}`),
        axios.get(`${BACKEND_URL}/api/candidates/${candidateId}/final-score`)
      ]);
      
      setData(detailsRes.data);
      setFinalScore(scoreRes.data);
    } catch (error) {
      console.error('Error fetching candidate details:', error);
      toast.error('Failed to load candidate details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!data || !data.candidate) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Candidate not found</h2>
          <Button onClick={() => navigate('/hr-dashboard')} variant="outline" className="rounded-full">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const { candidate, test_submission, interview_responses } = data;
  
  const chartData = [
    {
      name: 'Resume',
      value: finalScore?.resume_match_percentage || 0,
      fill: 'hsl(221, 83%, 53%)'
    },
    {
      name: 'Test',
      value: finalScore?.technical_score || 0,
      fill: 'hsl(262, 83%, 58%)'
    },
    {
      name: 'Interview',
      value: finalScore?.communication_score || 0,
      fill: 'hsl(142, 76%, 36%)'
    }
  ];

  const getStatusColor = (status) => {
    const colors = {
      shortlisted: 'bg-green-100 text-green-700 border-green-200',
      rejected: 'bg-red-100 text-red-700 border-red-200',
      hold: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      pending: 'bg-slate-100 text-slate-700 border-slate-200'
    };
    return colors[status] || colors.pending;
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold" style={{fontFamily: 'Manrope'}}>IntelliSelect</span>
          </div>
          <Button
            data-testid="back-to-dashboard-btn"
            onClick={() => navigate('/hr-dashboard')}
            variant="ghost"
            className="rounded-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <div className="py-8">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          {/* Candidate Header */}
          <div className="bg-white rounded-2xl p-8 border border-slate-100 mb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{fontFamily: 'Manrope'}}>
                  {candidate.full_name}
                </h1>
                <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {candidate.email}
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    {candidate.phone}
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    {candidate.experience_years} years
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    {candidate.education}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(candidate.final_status)}`}>
                  {candidate.final_status?.toUpperCase() || 'PENDING'}
                </span>
                {finalScore && (
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600" style={{fontFamily: 'Manrope'}}>
                      {Math.round(finalScore.overall_score)}%
                    </div>
                    <div className="text-xs text-slate-500">Overall Score</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Scores */}
            <div className="lg:col-span-1 space-y-6">
              {/* Score Breakdown */}
              <div className="bg-white rounded-xl p-6 border border-slate-100" data-testid="score-breakdown">
                <h2 className="text-xl font-semibold mb-6" style={{fontFamily: 'Manrope'}}>
                  Score Breakdown
                </h2>
                
                {finalScore && (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadialBarChart 
                        cx="50%" 
                        cy="50%" 
                        innerRadius="20%" 
                        outerRadius="90%" 
                        barSize={20} 
                        data={chartData}
                      >
                        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                        <RadialBar
                          background
                          dataKey="value"
                          cornerRadius={10}
                        />
                        <Legend 
                          iconSize={10}
                          layout="vertical"
                          verticalAlign="bottom"
                          align="center"
                        />
                      </RadialBarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Skills */}
              <div className="bg-white rounded-xl p-6 border border-slate-100" data-testid="skills-card">
                <h3 className="text-lg font-semibold mb-3" style={{fontFamily: 'Manrope'}}>
                  Skills
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {candidate.skills}
                </p>
              </div>
            </div>

            {/* Right Column - Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Resume Analysis */}
              {candidate.resume_analysis && (
                <div className="bg-white rounded-xl p-6 border border-slate-100" data-testid="resume-analysis-card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-semibold" style={{fontFamily: 'Manrope'}}>
                      Resume Analysis
                    </h2>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-slate-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-blue-600" style={{fontFamily: 'Manrope'}}>
                        {Math.round(candidate.resume_analysis.skill_match_score)}%
                      </div>
                      <div className="text-xs text-slate-600">Skill Match</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-blue-600" style={{fontFamily: 'Manrope'}}>
                        {Math.round(candidate.resume_analysis.experience_score)}%
                      </div>
                      <div className="text-xs text-slate-600">Experience</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-blue-600" style={{fontFamily: 'Manrope'}}>
                        {Math.round(candidate.resume_analysis.education_score)}%
                      </div>
                      <div className="text-xs text-slate-600">Education</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-blue-600" style={{fontFamily: 'Manrope'}}>
                        {Math.round(candidate.resume_analysis.overall_score)}%
                      </div>
                      <div className="text-xs text-slate-600">Overall</div>
                    </div>
                  </div>
                  
                  <p className="text-sm text-slate-600 bg-slate-50 rounded-lg p-4">
                    {candidate.resume_analysis.reasoning}
                  </p>
                </div>
              )}

              {/* Test Results */}
              {test_submission && (
                <div className="bg-white rounded-xl p-6 border border-slate-100" data-testid="test-results-card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                      <ClipboardCheck className="w-5 h-5 text-purple-600" />
                    </div>
                    <h2 className="text-xl font-semibold" style={{fontFamily: 'Manrope'}}>
                      Test Results
                    </h2>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center bg-slate-50 rounded-lg p-4">
                      <div className="text-3xl font-bold text-purple-600" style={{fontFamily: 'Manrope'}}>
                        {Math.round(test_submission.score)}%
                      </div>
                      <div className="text-xs text-slate-600 mt-1">Score</div>
                    </div>
                    <div className="text-center bg-slate-50 rounded-lg p-4">
                      <div className="text-3xl font-bold text-slate-900" style={{fontFamily: 'Manrope'}}>
                        {test_submission.total_questions}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">Questions</div>
                    </div>
                    <div className="text-center bg-slate-50 rounded-lg p-4">
                      <div className="text-3xl font-bold text-slate-900" style={{fontFamily: 'Manrope'}}>
                        {Math.round((test_submission.score / 100) * test_submission.total_questions)}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">Correct</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Interview Responses */}
              {interview_responses && interview_responses.length > 0 && (
                <div className="bg-white rounded-xl p-6 border border-slate-100" data-testid="interview-responses-card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-green-600" />
                    </div>
                    <h2 className="text-xl font-semibold" style={{fontFamily: 'Manrope'}}>
                      Interview Responses ({interview_responses.length})
                    </h2>
                  </div>
                  
                  <div className="space-y-4">
                    {interview_responses.slice(0, 3).map((response, idx) => (
                      <div key={idx} className="bg-slate-50 rounded-lg p-4">
                        <div className="font-medium text-slate-900 mb-2 text-sm">
                          Q: {response.question}
                        </div>
                        <div className="text-sm text-slate-600 mb-3">
                          A: {response.answer.substring(0, 150)}...
                        </div>
                        {response.ai_analysis && (
                          <div className="flex gap-3 text-xs">
                            <span className="px-2 py-1 rounded bg-blue-100 text-blue-700">
                              Communication: {Math.round(response.ai_analysis.communication_score)}%
                            </span>
                            <span className="px-2 py-1 rounded bg-green-100 text-green-700">
                              Clarity: {Math.round(response.ai_analysis.clarity_score)}%
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Final Feedback */}
              {finalScore && (
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100" data-testid="final-feedback-card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-semibold" style={{fontFamily: 'Manrope'}}>
                      AI Final Assessment
                    </h2>
                  </div>
                  
                  <div className={`inline-block px-4 py-2 rounded-full font-medium mb-4 ${
                    finalScore.decision === 'selected' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    Recommendation: {finalScore.decision.toUpperCase()}
                  </div>
                  
                  <p className="text-slate-700 leading-relaxed">
                    {finalScore.feedback}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetail;

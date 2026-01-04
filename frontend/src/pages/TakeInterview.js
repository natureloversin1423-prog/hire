import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { Brain, MessageSquare, CheckCircle, Loader2, Sparkles } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const TakeInterview = () => {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [responses, setResponses] = useState([]);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/interview-questions`);
      setQuestions(response.data.questions);
    } catch (error) {
      console.error('Error fetching questions:', error);
      toast.error('Failed to load interview questions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      toast.error('Please provide an answer');
      return;
    }

    setSubmitting(true);

    try {
      const currentQuestion = questions[currentIndex];
      const response = await axios.post(`${BACKEND_URL}/api/interview-responses`, {
        candidate_id: candidateId,
        question_id: currentQuestion.id,
        question: currentQuestion.question,
        answer: answer
      });

      setResponses([...responses, response.data]);
      
      // Move to next question
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setAnswer('');
        toast.success('Answer submitted!');
      } else {
        setCompleted(true);
        toast.success('Interview completed!');
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast.error('Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  if (completed) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-2xl">
          <div className="bg-white rounded-2xl p-8 md:p-12 border border-slate-100 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>
              Interview Completed!
            </h1>
            
            <p className="text-lg text-slate-600 mb-8">
              Thank you for completing the AI interview. Your responses have been analyzed.
            </p>

            <div className="bg-blue-50 rounded-xl p-6 mb-8 text-left">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">What's Next?</h3>
                  <p className="text-sm text-blue-700">
                    Our AI is calculating your final score based on resume analysis, test performance, and interview responses. 
                    You can view your detailed results in the candidate portal.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                data-testid="view-results-btn"
                onClick={() => navigate(`/candidate/${candidateId}`)}
                className="rounded-full px-8"
                style={{background: 'hsl(221, 83%, 53%)'}}
              >
                View My Results
              </Button>
              <Button
                data-testid="back-home-btn"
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

  const currentQuestion = questions[currentIndex];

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
          <div className="text-sm text-slate-600">
            Question {currentIndex + 1} of {questions.length}
          </div>
        </div>
      </header>

      <div className="py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-200 mb-4">
              <MessageSquare className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-600">AI Interview</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>
              Interview Stage
            </h1>
            <p className="text-lg text-slate-600">
              Answer each question thoughtfully. AI will analyze your responses.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 md:p-12 border border-slate-100">
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex justify-between text-sm text-slate-600 mb-2">
                  <span>Progress</span>
                  <span>{currentIndex + 1} / {questions.length}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${((currentIndex + 1) / questions.length) * 100}%`,
                      background: 'linear-gradient(to right, hsl(221, 83%, 53%), hsl(262, 83%, 58%))'
                    }}
                  />
                </div>
              </div>

              {/* Question */}
              {currentQuestion && (
                <div data-testid={`interview-question-${currentIndex}`}>
                  <div className="mb-6">
                    <div className="inline-block px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-600 mb-4">
                      {currentQuestion.category?.toUpperCase() || 'QUESTION'}
                    </div>
                    <h2 className="text-2xl font-semibold mb-6" style={{fontFamily: 'Manrope'}}>
                      {currentQuestion.question}
                    </h2>
                  </div>

                  {/* Answer Input */}
                  <div className="mb-6">
                    <Textarea
                      data-testid="interview-answer-input"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Type your answer here... Be detailed and specific."
                      className="min-h-[200px] text-base rounded-xl"
                    />
                    <div className="text-xs text-slate-500 mt-2">
                      {answer.length} characters
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    data-testid="submit-answer-btn"
                    onClick={handleSubmitAnswer}
                    disabled={submitting || !answer.trim()}
                    className="w-full h-12 rounded-full text-base"
                    style={{background: 'hsl(221, 83%, 53%)'}}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Analyzing Response...
                      </>
                    ) : currentIndex < questions.length - 1 ? (
                      'Submit & Next Question'
                    ) : (
                      'Submit & Complete Interview'
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TakeInterview;

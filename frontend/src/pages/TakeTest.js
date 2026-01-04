import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Brain, Clock, CheckCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const TakeTest = () => {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/test-questions`);
      setQuestions(response.data.questions);
    } catch (error) {
      console.error('Error fetching questions:', error);
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== questions.length) {
      toast.error('Please answer all questions');
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.post(`${BACKEND_URL}/api/test-submissions`, {
        candidate_id: candidateId,
        answers: answers,
        score: 0,
        total_questions: questions.length
      });

      setResult(response.data);
      setSubmitted(true);
      toast.success('Test submitted successfully!');
    } catch (error) {
      console.error('Error submitting test:', error);
      toast.error('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted && result) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-2xl">
          <div className="bg-white rounded-2xl p-8 md:p-12 border border-slate-100 text-center">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-blue-600" />
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>
              Test Completed!
            </h1>
            
            <div className="bg-slate-50 rounded-xl p-8 mb-8">
              <div className="text-6xl font-bold text-blue-600 mb-2" style={{fontFamily: 'Manrope'}}>
                {Math.round(result.score)}%
              </div>
              <p className="text-slate-600 mb-4">
                You answered {result.correct} out of {result.total} questions correctly
              </p>
            </div>

            <Button
              data-testid="proceed-to-interview-btn"
              onClick={() => navigate(`/interview/${candidateId}`)}
              className="rounded-full px-8"
              style={{background: 'hsl(221, 83%, 53%)'}}
            >
              Proceed to Interview
            </Button>
          </div>
        </div>
      </div>
    );
  }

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
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock className="w-4 h-4" />
            <span>Assessment in Progress</span>
          </div>
        </div>
      </header>

      <div className="py-12">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>
              Technical Assessment
            </h1>
            <p className="text-lg text-slate-600">
              Answer all questions to complete the assessment
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-6">
              {questions.map((q, index) => (
                <div 
                  key={q.id} 
                  className="bg-white rounded-xl p-6 md:p-8 border border-slate-100"
                  data-testid={`question-${index}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium mb-4">{q.question}</h3>
                      
                      <RadioGroup 
                        value={answers[q.id]} 
                        onValueChange={(value) => setAnswers({...answers, [q.id]: value})}
                      >
                        {q.options && q.options.map((option, optIdx) => (
                          <div key={optIdx} className="flex items-center space-x-3 py-3 px-4 rounded-lg hover:bg-slate-50 transition-colors">
                            <RadioGroupItem 
                              value={option} 
                              id={`${q.id}-${optIdx}`}
                              data-testid={`question-${index}-option-${optIdx}`}
                            />
                            <Label 
                              htmlFor={`${q.id}-${optIdx}`}
                              className="flex-1 cursor-pointer text-base"
                            >
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  </div>
                </div>
              ))}

              <div className="bg-white rounded-xl p-6 border border-slate-100 flex items-center justify-between">
                <div className="text-sm text-slate-600">
                  {Object.keys(answers).length} of {questions.length} questions answered
                </div>
                <Button
                  data-testid="submit-test-btn"
                  onClick={handleSubmit}
                  disabled={submitting || Object.keys(answers).length !== questions.length}
                  className="rounded-full px-8"
                  style={{background: 'hsl(221, 83%, 53%)'}}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Test'
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TakeTest;

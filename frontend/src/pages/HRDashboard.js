import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import { Brain, Search, Users, TrendingUp, Clock, Eye, Loader2, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const HRDashboard = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [filteredCandidates, setFilteredCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCandidates();
  }, []);

  useEffect(() => {
    filterCandidates();
  }, [candidates, searchTerm, statusFilter]);

  const fetchCandidates = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/candidates`);
      setCandidates(response.data.candidates);
    } catch (error) {
      console.error('Error fetching candidates:', error);
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const filterCandidates = () => {
    let filtered = [...candidates];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(c => 
        c.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.skills?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.final_status === statusFilter);
    }

    setFilteredCandidates(filtered);
  };

  const getStatusBadge = (status) => {
    const styles = {
      shortlisted: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      hold: 'bg-yellow-100 text-yellow-700',
      pending: 'bg-slate-100 text-slate-700'
    };
    return styles[status] || styles.pending;
  };

  const stats = [
    {
      label: 'Total Candidates',
      value: candidates.length,
      icon: <Users className="w-5 h-5" />,
      color: 'blue'
    },
    {
      label: 'Shortlisted',
      value: candidates.filter(c => c.final_status === 'shortlisted').length,
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'green'
    },
    {
      label: 'Pending Review',
      value: candidates.filter(c => c.final_status === 'hold' || c.final_status === 'pending').length,
      icon: <Clock className="w-5 h-5" />,
      color: 'yellow'
    }
  ];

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
            data-testid="back-to-home-btn"
            onClick={() => navigate('/')}
            variant="ghost"
            className="rounded-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
      </header>

      <div className="py-8">
        <div className="container mx-auto px-4 md:px-6">
          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{fontFamily: 'Manrope'}}>
              HR Dashboard
            </h1>
            <p className="text-slate-600">Manage and review all candidates</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {stats.map((stat, idx) => (
              <div 
                key={idx}
                className="bg-white rounded-xl p-6 border border-slate-100"
                data-testid={`stat-card-${idx}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600">{stat.label}</span>
                  <div className={`w-10 h-10 rounded-lg bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-600`}>
                    {stat.icon}
                  </div>
                </div>
                <div className="text-3xl font-bold" style={{fontFamily: 'Manrope'}}>
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl p-6 border border-slate-100 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  data-testid="search-input"
                  type="text"
                  placeholder="Search by name, email, or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 rounded-lg"
                />
              </div>

              {/* Status Filter */}
              <div className="flex gap-2">
                {['all', 'shortlisted', 'hold', 'rejected', 'pending'].map((status) => (
                  <Button
                    key={status}
                    data-testid={`filter-${status}-btn`}
                    onClick={() => setStatusFilter(status)}
                    variant={statusFilter === status ? "default" : "outline"}
                    className="rounded-full capitalize"
                    style={statusFilter === status ? {background: 'hsl(221, 83%, 53%)'} : {}}
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Candidates Table */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="bg-white rounded-xl p-12 border border-slate-100 text-center">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No candidates found</h3>
              <p className="text-slate-600">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Candidate</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Skills</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Experience</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Resume Score</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Test Score</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Status</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCandidates.map((candidate, idx) => (
                      <tr 
                        key={candidate.id}
                        className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                        data-testid={`candidate-row-${idx}`}
                      >
                        <td className="py-4 px-6">
                          <div>
                            <div className="font-medium text-slate-900">{candidate.full_name}</div>
                            <div className="text-sm text-slate-500">{candidate.email}</div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-sm text-slate-600 max-w-xs truncate">
                            {candidate.skills}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-sm text-slate-600">
                          {candidate.experience_years} years
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-sm font-semibold text-blue-600">
                            {candidate.resume_analysis?.overall_score ? 
                              `${Math.round(candidate.resume_analysis.overall_score)}%` : 
                              '-'
                            }
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-sm font-semibold text-blue-600">
                            {candidate.test_score !== null && candidate.test_score !== undefined ? 
                              `${Math.round(candidate.test_score)}%` : 
                              '-'
                            }
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(candidate.final_status)}`}>
                            {candidate.final_status?.toUpperCase() || 'PENDING'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <Button
                            data-testid={`view-candidate-${idx}-btn`}
                            onClick={() => navigate(`/candidate/${candidate.id}`)}
                            variant="ghost"
                            size="sm"
                            className="rounded-full"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;

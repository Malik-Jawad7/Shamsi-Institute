import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminPanel.css';

// ========== MOBILE-FRIENDLY API CONFIGURATION ==========
const getAPIBaseURL = () => {
  // Development environment
  if (process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost') {
    return 'http://localhost:5001/api'; // PORT 5000 سے 5001 کر دیں
  }
  
  // Production on Vercel
  if (window.location.hostname.includes('vercel.app')) {
    return 'https://backend-ajxi33z2d-khalids-projects-3de9ee65.vercel.app/api';
  }
  
  // Fallback for mobile
  return 'https://backend-ajxi33z2d-khalids-projects-3de9ee65.vercel.app/api';
};

const API_BASE_URL = getAPIBaseURL();

// Mobile detection
const isMobileDevice = () => {
  return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

const AdminPanel = () => {
  const navigate = useNavigate();
  const [allResults, setAllResults] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newQuestion, setNewQuestion] = useState({
    question: '', 
    category: '', 
    difficulty: 'Medium',
    points: 10, 
    options: ['', '', '', ''], 
    correctAnswer: 0,
    hint: '', 
    explanation: ''
  });
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [viewingResult, setViewingResult] = useState(null);
  const [config, setConfig] = useState({
    passingPercentage: 60,
    timeLimit: 1800,
    showTimer: true,
    randomizeQuestions: true,
    showResultsImmediately: true,
    questionsPerQuiz: 20
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [loading, setLoading] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);
  const [syncStatus, setSyncStatus] = useState('🔍 Loading...');
  const [isMobile, setIsMobile] = useState(false);

  const courseOptions = [
    'HTML/CSS',
    'JavaScript', 
    'React JS',
    'Next JS',
    'Node JS',
    'Express JS',
    'MongoDB',
    'Frontend Development',
    'Backend Development',
    'MERN Stack Development',
    'MEAN Stack Development',
    'Full Stack Development'
  ];

  useEffect(() => {
    setIsMobile(isMobileDevice());
    loadData();
    const savedConfig = JSON.parse(localStorage.getItem('quizConfig') || '{}');
    if (Object.keys(savedConfig).length > 0) {
      setConfig(savedConfig);
    }
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setSyncStatus('🔄 Loading data...');

      // Try to connect to backend
      try {
        const healthResponse = await fetch(`${API_BASE_URL}/health`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });
        
        if (healthResponse.ok) {
          setBackendConnected(true);
          console.log('✅ Backend connected');
          
          // Load questions from backend
          const questionsResponse = await fetch(`${API_BASE_URL}/quiz/questions?mobile=${isMobile}`, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          });
          
          if (questionsResponse.ok) {
            const data = await questionsResponse.json();
            const questionsData = data.success ? data.data : await questionsResponse.json();
            setAllQuestions(questionsData);
            // Store questions in localStorage as backup
            localStorage.setItem('quizQuestions', JSON.stringify(questionsData));
            localStorage.setItem('lastQuestionSync', new Date().toISOString());
          }
          
          // Load results from backend
          const resultsResponse = await fetch(`${API_BASE_URL}/quiz/results?mobile=${isMobile}`, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          });
          
          if (resultsResponse.ok) {
            const data = await resultsResponse.json();
            const resultsData = data.success ? data.data : await resultsResponse.json();
            setAllResults(resultsData);
          }
          
          // Load config from backend
          const configResponse = await fetch(`${API_BASE_URL}/quiz/config`);
          if (configResponse.ok) {
            const data = await configResponse.json();
            const configData = data.success ? data.data : await configResponse.json();
            setConfig(prev => ({ ...prev, ...configData }));
            localStorage.setItem('quizConfig', JSON.stringify(configData));
          }
          
          setSyncStatus('✅ Synced with server');
        }
      } catch (error) {
        console.log('⚠️ Backend connection failed, using localStorage:', error.message);
        setBackendConnected(false);
        await loadFromLocalStorage();
      }
      
    } catch (error) {
      console.error('Error loading data:', error);
      setSyncStatus('❌ Error loading data');
      await loadFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  const loadFromLocalStorage = async () => {
    // Load questions from localStorage
    const savedQuestions = JSON.parse(localStorage.getItem('quizQuestions') || '[]');
    if (savedQuestions.length > 0) {
      setAllQuestions(savedQuestions);
    }
    
    // Load results from localStorage
    const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
    setAllResults(results);
    
    setSyncStatus('📱 Using local storage');
  };

  const handleAddQuestion = async () => {
    if (!newQuestion.question.trim() || !newQuestion.category.trim() || 
        newQuestion.options.some(opt => !opt.trim())) {
      alert('Please fill all required fields');
      return;
    }
    
    const questionId = `custom_${Date.now()}`;
    const questionToAdd = { 
      ...newQuestion, 
      id: questionId,
      isCustom: true
    };
    
    try {
      if (backendConnected) {
        // Save to backend
        const response = await fetch(`${API_BASE_URL}/quiz/questions`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(questionToAdd)
        });
        
        if (response.ok) {
          const data = await response.json();
          const savedQuestion = data.success ? data.data : await response.json();
          setAllQuestions(prev => [...prev, savedQuestion]);
          alert(`✅ Question saved to server in "${newQuestion.category}" category!`);
          
          // Update localStorage
          const localQuestions = JSON.parse(localStorage.getItem('quizQuestions') || '[]');
          const updatedQuestions = [...localQuestions, savedQuestion];
          localStorage.setItem('quizQuestions', JSON.stringify(updatedQuestions));
        }
      } else {
        // Save to localStorage
        const localQuestions = JSON.parse(localStorage.getItem('quizQuestions') || '[]');
        const updatedQuestions = [...localQuestions, questionToAdd];
        localStorage.setItem('quizQuestions', JSON.stringify(updatedQuestions));
        
        setAllQuestions(prev => [...prev, questionToAdd]);
        alert(`⚠️ Question saved locally in "${newQuestion.category}" category!`);
      }
      
    } catch (error) {
      console.error('Error saving question:', error);
      alert('Failed to save question');
    }
    
    // Reset form
    setNewQuestion({
      question: '', 
      category: '', 
      difficulty: 'Medium',
      points: 10, 
      options: ['', '', '', ''], 
      correctAnswer: 0,
      hint: '', 
      explanation: ''
    });
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    
    try {
      if (backendConnected) {
        await fetch(`${API_BASE_URL}/quiz/questions/${questionId}`, {
          method: 'DELETE'
        });
      }
      
      // Remove from state
      setAllQuestions(prev => prev.filter(q => q.id !== questionId));
      
      // Update localStorage
      const localQuestions = JSON.parse(localStorage.getItem('quizQuestions') || '[]');
      const updatedLocalQuestions = localQuestions.filter(q => q.id !== questionId);
      localStorage.setItem('quizQuestions', JSON.stringify(updatedLocalQuestions));
      
      alert('Question deleted successfully!');
      
    } catch (error) {
      console.error('Error deleting question:', error);
      alert('Failed to delete question');
    }
  };

  const handleSaveConfig = async () => {
    const updatedConfig = {
      ...config,
      passingPercentage: parseInt(config.passingPercentage) || 60,
      timeLimit: parseInt(config.timeLimit) || 1800,
      questionsPerQuiz: parseInt(config.questionsPerQuiz) || 20
    };
    
    if (backendConnected) {
      try {
        const response = await fetch(`${API_BASE_URL}/quiz/config`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(updatedConfig)
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            console.log('✅ Config saved to backend');
          }
        }
      } catch (error) {
        console.log('Could not save config to backend:', error);
      }
    }
    
    localStorage.setItem('quizConfig', JSON.stringify(updatedConfig));
    setConfig(updatedConfig);
    
    alert('Configuration saved successfully!');
  };

  const handleClearResults = async () => {
    if (!window.confirm('Are you sure you want to delete ALL quiz results?')) return;
    
    try {
      if (backendConnected) {
        const response = await fetch(`${API_BASE_URL}/quiz/results`, { 
          method: 'DELETE' 
        });
        if (response.ok) {
          console.log('✅ Results cleared from backend');
        }
      }
      
      localStorage.removeItem('quizResults');
      localStorage.removeItem('attemptedStudents');
      localStorage.removeItem('pendingResults');
      setAllResults([]);
      alert('All results cleared successfully!');
      
    } catch (error) {
      console.error('Error clearing results:', error);
      alert('Failed to clear results');
    }
  };

  const calculatePercentage = (result) => {
    if (result.percentage !== undefined) return result.percentage;
    const totalPoints = result.totalPoints || (result.totalQuestions || 0) * 10;
    return totalPoints > 0 ? (result.score / totalPoints) * 100 : 0;
  };

  const formatTime = (seconds) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const forceRefresh = async () => {
    await loadData();
    alert('Data refreshed successfully!');
  };

  const handleViewResultDetails = (result) => {
    setViewingResult(result);
  };

  const filteredResults = allResults.filter(result => {
    const matchesSearch = searchTerm === '' || 
      (result.studentInfo?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       result.studentInfo?.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       result.course?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || result.course === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const filteredQuestions = allQuestions.filter(question => {
    const matchesSearch = searchTerm === '' || 
      question.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      question.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCourse = selectedCourse === 'all' || question.category === selectedCourse;
    
    return matchesSearch && matchesCourse;
  });

  const resultCategories = ['all', ...new Set(allResults.map(r => r.course).filter(Boolean))];

  const passedStudents = allResults.filter(r => calculatePercentage(r) >= config.passingPercentage).length;
  const failedStudents = allResults.length - passedStudents;
  const avgPercentage = allResults.length > 0 
    ? Math.round(allResults.reduce((sum, r) => sum + calculatePercentage(r), 0) / allResults.length)
    : 0;

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    navigate('/');
  };

  const handleOptionChange = (index, value) => {
    if (editingQuestion) {
      const newOptions = [...editingQuestion.options];
      newOptions[index] = value;
      setEditingQuestion({...editingQuestion, options: newOptions});
    } else {
      const newOptions = [...newQuestion.options];
      newOptions[index] = value;
      setNewQuestion({...newQuestion, options: newOptions});
    }
  };

  const handleCorrectAnswerChange = (index) => {
    if (editingQuestion) {
      setEditingQuestion({...editingQuestion, correctAnswer: index});
    } else {
      setNewQuestion({...newQuestion, correctAnswer: index});
    }
  };

  const handleSaveQuestion = async () => {
    if (!editingQuestion) return;
    
    try {
      const updatedQuestion = { ...editingQuestion };
      
      if (backendConnected) {
        const response = await fetch(`${API_BASE_URL}/quiz/questions/${editingQuestion.id}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(updatedQuestion)
        });
        
        if (response.ok) {
          const data = await response.json();
          const savedQuestion = data.success ? data.data : await response.json();
          
          // Update state
          const updatedQuestions = allQuestions.map(q => 
            q.id === editingQuestion.id ? savedQuestion : q
          );
          setAllQuestions(updatedQuestions);
          
          // Update localStorage
          localStorage.setItem('quizQuestions', JSON.stringify(updatedQuestions));
          
          alert('✅ Question updated successfully!');
          setEditingQuestion(null);
          setNewQuestion({
            question: '', 
            category: '', 
            difficulty: 'Medium',
            points: 10, 
            options: ['', '', '', ''], 
            correctAnswer: 0,
            hint: '', 
            explanation: ''
          });
        }
      } else {
        // Update locally
        const updatedQuestions = allQuestions.map(q => 
          q.id === editingQuestion.id ? updatedQuestion : q
        );
        setAllQuestions(updatedQuestions);
        localStorage.setItem('quizQuestions', JSON.stringify(updatedQuestions));
        
        alert('⚠️ Question updated locally!');
        setEditingQuestion(null);
        setNewQuestion({
          question: '', 
          category: '', 
          difficulty: 'Medium',
          points: 10, 
          options: ['', '', '', ''], 
          correctAnswer: 0,
          hint: '', 
          explanation: ''
        });
      }
    } catch (error) {
      console.error('Error updating question:', error);
      alert('Failed to update question');
    }
  };

  // Mobile-specific helper functions
  const getBackendStatus = () => {
    if (!backendConnected) {
      return {
        text: '📱 Offline Mode',
        color: '#f59e0b',
        icon: '📶'
      };
    }
    
    const questionsCount = allQuestions.length;
    const resultsCount = allResults.length;
    
    if (questionsCount === 0 && resultsCount === 0) {
      return {
        text: '🔄 Initializing...',
        color: '#3b82f6',
        icon: '🔄'
      };
    }
    
    return {
      text: `✅ Online • Q: ${questionsCount} • R: ${resultsCount}`,
      color: '#10b981',
      icon: '✅'
    };
  };

  const backendStatus = getBackendStatus();

  return (
    <div className="admin-panel">
      {/* Mobile Indicator */}
      {isMobile && (
        <div className="mobile-admin-indicator">
          <span className="mobile-admin-icon">📱</span>
          <span className="mobile-admin-text">Admin Mobile Mode</span>
        </div>
      )}

      {/* Header */}
      <header className="admin-header">
        <div className="header-content">
          <div className="header-brand">
            <div className="admin-logo">
              SI
            </div>
            <div className="brand-info">
              <h1 className="admin-title">Shamsi Institute Admin Panel</h1>
              <p className="admin-subtitle">Education Management System</p>
              <div className="connection-status">
                <small 
                  className="status-indicator" 
                  style={{ 
                    background: backendStatus.color,
                    color: 'white',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontWeight: '500'
                  }}
                >
                  {backendStatus.icon} {backendStatus.text}
                </small>
                <br />
                <small className="sync-status">
                  {syncStatus}
                </small>
              </div>
            </div>
          </div>
          
          <div className="header-stats">
            <div className="stat-box">
              <div className="stat-number">{allQuestions.length}</div>
              <div className="stat-label">Questions</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">{allResults.length}</div>
              <div className="stat-label">Results</div>
            </div>
          </div>
        </div>

        <div className="header-actions">
          <button 
            onClick={forceRefresh}
            disabled={loading}
            className={`refresh-btn ${loading ? 'loading' : ''}`}
          >
            {loading ? 'Refreshing...' : '🔄 Refresh Data'}
          </button>
          <button 
            onClick={() => navigate('/')}
            className="back-btn"
          >
            ← Back to Quiz
          </button>
          <button 
            onClick={handleLogout}
            className="logout-btn"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="admin-nav">
        <div className="nav-tabs">
          {['dashboard', 'results', 'questions', 'config'].map((tab) => (
            <button 
              key={tab}
              className={`nav-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'dashboard' ? '📊 Dashboard' :
               tab === 'results' ? '📋 Results' :
               tab === 'questions' ? '❓ Questions' :
               '⚙️ Config'}
            </button>
          ))}
        </div>

        <div className="nav-controls">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select 
            value={activeTab === 'results' ? selectedCategory : selectedCourse} 
            onChange={(e) => activeTab === 'results' ? setSelectedCategory(e.target.value) : setSelectedCourse(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Courses</option>
            {activeTab === 'results' 
              ? resultCategories.filter(cat => cat !== 'all').map((cat, idx) => (
                  <option key={idx} value={cat}>{cat}</option>
                ))
              : [...new Set(allQuestions.map(q => q.category).filter(Boolean))].map((course, idx) => (
                  <option key={idx} value={course}>{course}</option>
                ))
            }
          </select>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="admin-main">
        
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-grid">
            {/* Performance Overview */}
            <div className="dashboard-card">
              <h3 className="card-title">📊 Performance Overview</h3>
              <div className="performance-grid">
                <div className="metric success-metric">
                  <div className="metric-number">{passedStudents}</div>
                  <div className="metric-label">Passed Students</div>
                </div>
                <div className="metric danger-metric">
                  <div className="metric-number">{failedStudents}</div>
                  <div className="metric-label">Failed Students</div>
                </div>
                <div className="metric primary-metric">
                  <div className="metric-number">{avgPercentage}%</div>
                  <div className="metric-label">Avg Score</div>
                </div>
                <div className="metric secondary-metric">
                  <div className="metric-number">
                    {allResults.length > 0 
                      ? Math.round(allResults.reduce((sum, r) => sum + (r.timeTaken || 0), 0) / allResults.length / 60)
                      : 0}m
                  </div>
                  <div className="metric-label">Avg Time</div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="dashboard-card">
              <h3 className="card-title">📈 Recent Activity</h3>
              <div className="activity-list">
                {allResults.slice(-5).reverse().map((result, idx) => {
                  const percentage = calculatePercentage(result);
                  const isPassed = percentage >= config.passingPercentage;
                  
                  return (
                    <div key={idx} className={`activity-item ${isPassed ? 'passed' : 'failed'}`}>
                      <div className="activity-info">
                        <div className="activity-name">
                          {result.studentInfo?.name || 'Anonymous Student'}
                        </div>
                        <div className="activity-meta">
                          {result.course || 'General'} • {formatDate(result.date)}
                        </div>
                      </div>
                      <div className="activity-score">
                        {percentage.toFixed(1)}%
                      </div>
                    </div>
                  );
                })}
                {allResults.length === 0 && (
                  <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <p>No recent activity</p>
                    <p>Students haven't taken any quizzes yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Question Bank Stats */}
            <div className="dashboard-card">
              <h3 className="card-title">📚 Question Bank Stats</h3>
              <div className="question-stats">
                <div className="total-questions">
                  <span>Total Questions:</span>
                  <strong>{allQuestions.length}</strong>
                </div>
                
                <div className="difficulty-stats">
                  <span>Difficulty Distribution:</span>
                  <div className="difficulty-tags">
                    <span className="difficulty-tag easy">
                      🟢 Easy: {allQuestions.filter(q => q.difficulty === 'Easy').length}
                    </span>
                    <span className="difficulty-tag medium">
                      🟡 Medium: {allQuestions.filter(q => q.difficulty === 'Medium').length}
                    </span>
                    <span className="difficulty-tag hard">
                      🔴 Hard: {allQuestions.filter(q => q.difficulty === 'Hard').length}
                    </span>
                  </div>
                </div>
                
                <div className="course-stats">
                  <span>Top Categories:</span>
                  <div className="course-list">
                    {Object.entries(allQuestions.reduce((acc, q) => {
                      const course = q.category || 'Uncategorized';
                      acc[course] = (acc[course] || 0) + 1;
                      return acc;
                    }, {}))
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 3)
                      .map(([course, count]) => (
                        <div key={course} className="course-item">
                          <span>{course}</span>
                          <span className="course-count">{count} questions</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="dashboard-card">
              <h3 className="card-title">⚡ Quick Actions</h3>
              <div className="quick-actions-grid">
                <button 
                  onClick={() => setActiveTab('questions')}
                  className="quick-action add-question"
                >
                  <span className="action-icon">➕</span>
                  <span className="action-text">Add Question</span>
                </button>
                
                <button 
                  onClick={handleSaveConfig}
                  className="quick-action save-config"
                >
                  <span className="action-icon">⚙️</span>
                  <span className="action-text">Save Config</span>
                </button>
                
                <button 
                  onClick={() => setActiveTab('results')}
                  className="quick-action view-results"
                >
                  <span className="action-icon">📋</span>
                  <span className="action-text">View Results</span>
                </button>
                
                <button 
                  onClick={forceRefresh}
                  disabled={loading}
                  className={`quick-action refresh-data ${loading ? 'loading' : ''}`}
                >
                  <span className="action-icon">{loading ? '🔄' : '🔄'}</span>
                  <span className="action-text">{loading ? 'Refreshing...' : 'Refresh Data'}</span>
                </button>
              </div>
              
              <div className="system-status">
                <h4>System Status</h4>
                <div className="status-list">
                  <div className="status-item">
                    <span className={`status-dot ${backendConnected ? 'connected' : 'disconnected'}`}></span>
                    <span>Backend Connection</span>
                    <span className={`status-value ${backendConnected ? 'connected' : 'disconnected'}`}>
                      {backendConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  <div className="status-item">
                    <span className="status-dot healthy"></span>
                    <span>Question Bank</span>
                    <span className="status-value healthy">
                      {allQuestions.length} questions
                    </span>
                  </div>
                  <div className="status-item">
                    <span className="status-dot healthy"></span>
                    <span>Results Database</span>
                    <span className="status-value healthy">
                      {allResults.length} records
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Tab */}
        {activeTab === 'results' && (
          <div className="results-section">
            <div className="section-header">
              <div>
                <h2>📋 Student Results</h2>
                <div className="section-subtitle">
                  Showing {filteredResults.length} of {allResults.length} results • 
                  Passing: ≥{config.passingPercentage || 60}% • 
                  Students: {[...new Set(filteredResults.map(r => r.studentInfo?.name).filter(Boolean))].length}
                </div>
              </div>
              
              <button 
                onClick={handleClearResults}
                className="clear-results-btn"
              >
                🗑️ Clear All Results
              </button>
            </div>

            {filteredResults.length > 0 ? (
              <div className="results-table-container">
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Score</th>
                      <th>Percentage</th>
                      <th>Time</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredResults.map((result, index) => {
                      const percentage = calculatePercentage(result);
                      const correctAnswers = result.correctAnswers || 0;
                      const totalQuestions = result.totalQuestions || 0;
                      const isPassed = percentage >= config.passingPercentage;
                      
                      return (
                        <tr key={index}>
                          <td className="index">{index + 1}</td>
                          <td className="student-info">
                            <div className="student-name">
                              {result.studentInfo?.name || 'Anonymous'}
                            </div>
                            <div className="student-id">
                              ID: {result.studentInfo?.rollNumber || 'N/A'}
                            </div>
                          </td>
                          <td>
                            <span className="course-badge">
                              {result.course || 'General'}
                            </span>
                          </td>
                          <td className="score">
                            <strong>{correctAnswers}/{totalQuestions}</strong>
                          </td>
                          <td className="percentage">
                            <div className="percentage-value">
                              <strong style={{ color: isPassed ? '#10b981' : '#ef4444' }}>
                                {percentage.toFixed(1)}%
                              </strong>
                              <div className="percentage-bar">
                                <div 
                                  className="percentage-fill"
                                  style={{ 
                                    width: `${Math.min(percentage, 100)}%`,
                                    background: isPassed ? '#10b981' : '#ef4444'
                                  }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="time-badge">
                              {formatTime(result.timeTaken)}
                            </span>
                          </td>
                          <td className="date">
                            {formatDate(result.date)}
                          </td>
                          <td>
                            <span className={`status-badge ${isPassed ? 'passed' : 'failed'}`}>
                              {isPassed ? '✅ Passed' : '❌ Failed'}
                            </span>
                          </td>
                          <td>
                            <button
                              onClick={() => handleViewResultDetails(result)}
                              className="edit-btn"
                              style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}
                            >
                              👁️ View Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No Results Found</h3>
                <p>Try adjusting your search filters or check back later</p>
                {isMobile && (
                  <div className="mobile-admin-tip">
                    <small>📱 Tip: Results are stored locally on your device</small>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Questions Tab */}
        {activeTab === 'questions' && (
          <div className="questions-section">
            <div className="section-header">
              <div>
                <h2>❓ Question Management</h2>
                <div className="section-subtitle">
                  Total: {filteredQuestions.length} questions (Custom: {filteredQuestions.filter(q => q.isCustom).length})
                </div>
              </div>
              
              <button 
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete ALL custom questions? This action cannot be undone.')) {
                    const defaultQuestions = allQuestions.filter(q => !q.isCustom);
                    setAllQuestions(defaultQuestions);
                    localStorage.setItem('quizQuestions', JSON.stringify(defaultQuestions));
                    alert('All custom questions deleted!');
                  }
                }}
                disabled={allQuestions.filter(q => q.isCustom).length === 0}
                className="delete-all-btn"
              >
                🗑️ Delete All Custom
              </button>
            </div>

            <div className="questions-container">
              {/* Question Form */}
              <div className="question-form">
                <h3>{editingQuestion ? '✏️ Edit Question' : '➕ Add New Question'}</h3>
                
                <div className="form-group">
                  <label>Select Course/Category *</label>
                  <select
                    value={editingQuestion?.category || newQuestion.category}
                    onChange={(e) => editingQuestion 
                      ? setEditingQuestion({...editingQuestion, category: e.target.value})
                      : setNewQuestion({...newQuestion, category: e.target.value})
                    }
                    className="form-select"
                    required
                  >
                    <option value="">Select Course Category</option>
                    {courseOptions.map((course, idx) => (
                      <option key={idx} value={course}>{course}</option>
                    ))}
                  </select>
                  <small className="form-hint">
                    This category will be used to match with student's course selection in registration.
                    Once saved, this question will be available to ALL students taking this course.
                  </small>
                </div>

                <div className="form-group">
                  <label>Question Text *</label>
                  <textarea
                    value={editingQuestion?.question || newQuestion.question}
                    onChange={(e) => editingQuestion 
                      ? setEditingQuestion({...editingQuestion, question: e.target.value})
                      : setNewQuestion({...newQuestion, question: e.target.value})
                    }
                    placeholder="Enter your question here..."
                    rows="4"
                    className="form-textarea"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Difficulty</label>
                    <select
                      value={editingQuestion?.difficulty || newQuestion.difficulty}
                      onChange={(e) => editingQuestion 
                        ? setEditingQuestion({...editingQuestion, difficulty: e.target.value})
                        : setNewQuestion({...newQuestion, difficulty: e.target.value})
                      }
                      className="form-select"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Points</label>
                    <input
                      type="number"
                      value={editingQuestion?.points || newQuestion.points}
                      onChange={(e) => editingQuestion 
                        ? setEditingQuestion({...editingQuestion, points: parseInt(e.target.value) || 10})
                        : setNewQuestion({...newQuestion, points: parseInt(e.target.value) || 10})
                      }
                      min="1"
                      max="100"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="options-section">
                  <h4>Options *</h4>
                  <p className="section-hint">Click the radio button to mark the correct answer</p>
                  {(editingQuestion?.options || newQuestion.options).map((option, idx) => (
                    <div key={idx} className="option-item">
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={(editingQuestion?.correctAnswer || newQuestion.correctAnswer) === idx}
                        onChange={() => handleCorrectAnswerChange(idx)}
                        className="option-radio"
                        id={`option-${idx}`}
                      />
                      <label htmlFor={`option-${idx}`} className="option-label">
                        {String.fromCharCode(65 + idx)}
                      </label>
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                        className="option-input"
                        required
                      />
                    </div>
                  ))}
                </div>

                <div className="form-actions">
                  {editingQuestion ? (
                    <>
                      <button 
                        onClick={handleSaveQuestion}
                        className="save-btn"
                      >
                        💾 Save Changes
                      </button>
                      <button 
                        onClick={() => {
                          setEditingQuestion(null);
                          setNewQuestion({
                            question: '', 
                            category: '', 
                            difficulty: 'Medium',
                            points: 10, 
                            options: ['', '', '', ''], 
                            correctAnswer: 0,
                            hint: '', 
                            explanation: ''
                          });
                        }}
                        className="cancel-btn"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={handleAddQuestion}
                      className="add-btn"
                    >
                      ➕ Add Question to "{newQuestion.category || 'Category'}"
                    </button>
                  )}
                </div>
              </div>

              {/* Questions List */}
              <div className="questions-list">
                <h3>📚 Question Bank ({filteredQuestions.length})</h3>
                
                {filteredQuestions.length > 0 ? (
                  <div className="questions-scroll">
                    {filteredQuestions.map((question, idx) => (
                      <div key={idx} className="question-card">
                        <div className="question-header">
                          <div className="question-meta">
                            <span className="question-number">Q{idx + 1}</span>
                            <span className={`difficulty-badge ${question.difficulty?.toLowerCase()}`}>
                              {question.difficulty === 'Easy' ? '🟢' : 
                               question.difficulty === 'Medium' ? '🟡' : '🔴'} {question.difficulty}
                            </span>
                            <span className="points-badge">
                              ⭐ {question.points || 10} points
                            </span>
                            <span className="custom-badge">
                              {question.isCustom ? '✨ Custom' : '📦 Default'}
                            </span>
                          </div>
                          <div className="question-actions">
                            {question.isCustom && (
                              <>
                                <button 
                                  onClick={() => {
                                    setEditingQuestion(question);
                                    setNewQuestion({
                                      question: question.question,
                                      category: question.category,
                                      difficulty: question.difficulty || 'Medium',
                                      points: question.points || 10,
                                      options: question.options,
                                      correctAnswer: question.correctAnswer || 0,
                                      hint: question.hint || '',
                                      explanation: question.explanation || ''
                                    });
                                  }}
                                  className="edit-btn"
                                >
                                  ✏️ Edit
                                </button>
                                <button 
                                  onClick={() => handleDeleteQuestion(question.id)}
                                  className="delete-btn"
                                >
                                  🗑️ Delete
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        
                        <div className="question-body">
                          <p className="question-text">{question.question}</p>
                          
                          <div className="question-category">
                            <span>Category:</span>
                            <span className="category-value">{question.category}</span>
                          </div>
                          
                          <div className="question-options">
                            <h4>Options:</h4>
                            <div className="options-list">
                              {question.options.map((opt, optIdx) => (
                                <div 
                                  key={optIdx} 
                                  className={`option-display ${optIdx === question.correctAnswer ? 'correct' : ''}`}
                                >
                                  <div className="option-letter">
                                    {String.fromCharCode(65 + optIdx)}
                                  </div>
                                  <span className="option-text">{opt}</span>
                                  {optIdx === question.correctAnswer && (
                                    <span className="correct-indicator">
                                      ✓ Correct Answer
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">❓</div>
                    <h3>No Questions Found</h3>
                    <p>{searchTerm ? 'Try a different search term' : 'Add your first question using the form!'}</p>
                    {isMobile && (
                      <div className="mobile-admin-tip">
                        <small>📱 Tip: Questions are synced with server when online</small>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Configuration Tab */}
        {activeTab === 'config' && (
          <div className="config-section">
            <div className="section-header">
              <h2>⚙️ System Configuration</h2>
              <div className="section-subtitle">Customize your quiz experience</div>
            </div>

            <div className="config-grid">
              <div className="config-form">
                <h3>Quiz Settings</h3>
                <div className="config-group">
                  <label>Passing Percentage: <strong>{config.passingPercentage || 60}%</strong></label>
                  <div className="slider-group">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={config.passingPercentage || 60}
                      onChange={(e) => setConfig({...config, passingPercentage: parseInt(e.target.value)})}
                      className="config-slider"
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={config.passingPercentage || 60}
                      onChange={(e) => setConfig({...config, passingPercentage: parseInt(e.target.value) || 60})}
                      className="config-input"
                    />
                  </div>
                  <div className="slider-labels">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="config-group">
                  <label>Time Limit: <strong>{(config.timeLimit || 1800) / 60} minutes</strong></label>
                  <div className="slider-group">
                    <input
                      type="range"
                      min="5"
                      max="120"
                      value={(config.timeLimit || 1800) / 60}
                      onChange={(e) => setConfig({...config, timeLimit: parseInt(e.target.value) * 60})}
                      className="config-slider"
                    />
                    <input
                      type="number"
                      min="5"
                      max="120"
                      value={(config.timeLimit || 1800) / 60}
                      onChange={(e) => setConfig({...config, timeLimit: (parseInt(e.target.value) || 30) * 60})}
                      className="config-input"
                    />
                  </div>
                  <div className="slider-labels">
                    <span>5 min</span>
                    <span>60 min</span>
                    <span>120 min</span>
                  </div>
                </div>

                <div className="config-group">
                  <label>Questions Per Quiz: <strong>{config.questionsPerQuiz || 20}</strong></label>
                  <div className="slider-group">
                    <input
                      type="range"
                      min="5"
                      max="50"
                      value={config.questionsPerQuiz || 20}
                      onChange={(e) => setConfig({...config, questionsPerQuiz: parseInt(e.target.value)})}
                      className="config-slider"
                    />
                    <input
                      type="number"
                      min="5"
                      max="50"
                      value={config.questionsPerQuiz || 20}
                      onChange={(e) => setConfig({...config, questionsPerQuiz: parseInt(e.target.value) || 20})}
                      className="config-input"
                    />
                  </div>
                  <div className="slider-labels">
                    <span>5</span>
                    <span>25</span>
                    <span>50</span>
                  </div>
                </div>

                <div className="config-checkboxes">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={config.showTimer !== false}
                      onChange={(e) => setConfig({...config, showTimer: e.target.checked})}
                      className="checkbox-input"
                    />
                    <div className="checkbox-content">
                      <div className="checkbox-title">Show Live Timer</div>
                      <div className="checkbox-description">Display countdown timer during quiz</div>
                    </div>
                  </label>

                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={config.randomizeQuestions !== false}
                      onChange={(e) => setConfig({...config, randomizeQuestions: e.target.checked})}
                      className="checkbox-input"
                    />
                    <div className="checkbox-content">
                      <div className="checkbox-title">Randomize Questions</div>
                      <div className="checkbox-description">Shuffle questions for each student</div>
                    </div>
                  </label>

                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={config.showResultsImmediately || false}
                      onChange={(e) => setConfig({...config, showResultsImmediately: e.target.checked})}
                      className="checkbox-input"
                    />
                    <div className="checkbox-content">
                      <div className="checkbox-title">Show Results Immediately</div>
                      <div className="checkbox-description">Display results right after quiz completion</div>
                    </div>
                  </label>
                </div>

                <button 
                  onClick={handleSaveConfig}
                  className="save-config-btn"
                >
                  💾 Save Configuration
                </button>
              </div>

              <div className="config-info">
                <h3>System Information</h3>
                <div className="info-card">
                  <div className="info-item">
                    <span>Total Questions:</span>
                    <strong>{allQuestions.length}</strong>
                  </div>
                  <div className="info-item">
                    <span>Custom Questions:</span>
                    <strong>{allQuestions.filter(q => q.isCustom).length}</strong>
                  </div>
                  <div className="info-item">
                    <span>Courses Available:</span>
                    <strong>{[...new Set(allQuestions.map(q => q.category).filter(Boolean))].length}</strong>
                  </div>
                  <div className="info-item">
                    <span>Avg Pass Rate:</span>
                    <strong>
                      {allResults.length > 0 
                        ? Math.round((passedStudents / allResults.length) * 100)
                        : 0}%
                    </strong>
                  </div>
                  <div className="info-item">
                    <span>Backend Status:</span>
                    <span className={`status-value ${backendConnected ? 'connected' : 'disconnected'}`}>
                      {backendConnected ? '✅ Connected' : '⚠️ Disconnected'}
                    </span>
                  </div>
                  {isMobile && (
                    <div className="info-item">
                      <span>Mobile Mode:</span>
                      <span className="status-value connected">✅ Active</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* View Result Details Modal */}
      {viewingResult && (
        <div className="loading-overlay">
          <div className="loading-modal" style={{ maxWidth: '600px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>📊 Result Details</h3>
              <button 
                onClick={() => setViewingResult(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ marginBottom: '0.5rem', color: '#475569' }}>Student Information</h4>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
                <div><strong>Name:</strong> {viewingResult.studentInfo?.name || 'N/A'}</div>
                <div><strong>Roll Number:</strong> {viewingResult.studentInfo?.rollNumber || 'N/A'}</div>
                <div><strong>Course:</strong> {viewingResult.course || 'N/A'}</div>
              </div>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ marginBottom: '0.5rem', color: '#475569' }}>Performance Summary</h4>
              <div style={{ 
                background: calculatePercentage(viewingResult) >= config.passingPercentage ? '#f0fdf4' : '#fef2f2', 
                padding: '1rem', 
                borderRadius: '8px',
                borderLeft: `4px solid ${calculatePercentage(viewingResult) >= config.passingPercentage ? '#22c55e' : '#ef4444'}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <div><strong>Score:</strong> {viewingResult.correctAnswers || 0}/{viewingResult.totalQuestions || 0}</div>
                  <div><strong>Percentage:</strong> <span style={{ 
                    color: calculatePercentage(viewingResult) >= config.passingPercentage ? '#22c55e' : '#ef4444',
                    fontWeight: '600'
                  }}>{calculatePercentage(viewingResult).toFixed(1)}%</span></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div><strong>Time Taken:</strong> {formatTime(viewingResult.timeTaken)}</div>
                  <div><strong>Date:</strong> {formatDate(viewingResult.date)}</div>
                </div>
              </div>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ marginBottom: '0.5rem', color: '#475569' }}>Questions & Answers</h4>
              <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {(viewingResult.questions || []).map((q, idx) => (
                  <div key={idx} style={{ 
                    marginBottom: '1rem', 
                    padding: '1rem', 
                    background: '#f8fafc', 
                    borderRadius: '8px',
                    borderLeft: `4px solid ${
                      viewingResult.selectedAnswers?.[idx] === q.correctAnswer ? '#22c55e' : '#ef4444'
                    }`
                  }}>
                    <div style={{ marginBottom: '0.5rem', fontWeight: '500' }}>
                      Q{idx + 1}: {q.question}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                      <div>Your Answer: {q.options?.[viewingResult.selectedAnswers?.[idx]] || 'Not answered'}</div>
                      <div>Correct Answer: {q.options?.[q.correctAnswer] || 'N/A'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <button 
              onClick={() => setViewingResult(null)}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '500',
                cursor: 'pointer',
                marginTop: '1rem'
              }}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-modal">
            <div className="loading-spinner"></div>
            <div className="loading-info">
              <div className="loading-title">Loading data...</div>
              <div className="loading-subtitle">{syncStatus}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
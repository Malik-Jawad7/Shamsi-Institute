import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import './App.css';
import AdminPanel from './components/AdminPanel';
import QuestionCard from './components/QuestionCard';
import Result from './components/ResultScreen';
import shamsiLogo from './assets/images.jpg';

// ========== MOBILE-FRIENDLY API CONFIGURATION ==========
const getAPIBaseURL = () => {
  // Development environment
  if (process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost') {
    return 'http://localhost:5000/api';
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

// Home Component
const Home = () => {
  const navigate = useNavigate();
  const [studentInfo, setStudentInfo] = useState({
    name: '',
    rollNumber: '',
    course: 'Full Stack Development'
  });
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(isMobileDevice());
  }, []);

  const courseOptions = [
    'HTML/CSS',
    'JavaScript',
    'React JS',
    'Node JS',
    'MongoDB',
    'MERN Stack Development',
    'Full Stack Development'
  ];

  const checkStudentEligibility = () => {
    const attemptedStudents = JSON.parse(localStorage.getItem('attemptedStudents') || '{}');
    const studentKey = `${studentInfo.rollNumber}_${studentInfo.course}`;
    
    if (attemptedStudents[studentKey]) {
      alert('You have already attempted the assessment for this course. Please contact administration for retake requests.');
      return false;
    }
    return true;
  };

  const handleStartQuiz = () => {
    if (!studentInfo.name.trim() || !studentInfo.rollNumber.trim()) {
      alert('Please provide your full name and roll number.');
      return;
    }

    if (!checkStudentEligibility()) {
      return;
    }

    localStorage.setItem('currentStudent', JSON.stringify(studentInfo));
    navigate('/quiz');
  };

  const handleAdminLogin = () => {
    setAdminError('');
    
    if (!adminUsername.trim() || !adminPassword.trim()) {
      setAdminError('Username and password are required.');
      return;
    }
    
    const correctUsername = "admin";
    const correctPassword = "admin123";
    
    if (adminUsername === correctUsername && adminPassword === correctPassword) {
      localStorage.setItem('adminAuth', 'true');
      setShowAdminLoginModal(false);
      setAdminUsername('');
      setAdminPassword('');
      setAdminError('');
      navigate('/admin');
    } else {
      setAdminError('Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="registration-page">
      <div className="registration-wrapper">
        {/* Institute Header */}
        <div className="institution-banner">
          <div className="institution-brand">
            <div className="logo-wrapper">
              <img src={shamsiLogo} alt="Shamsi Institute" className="brand-logo" />
            </div>
            <div className="brand-content">
              <h1 className="institution-title">Shamsi Institute</h1>
              <p className="institution-subtitle">Center for Professional Excellence</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="registration-content">
          <div className="content-header">
            <h2 className="page-title">Student Registration</h2>
            <p className="page-description">
              Complete the registration form to begin your skills assessment.
            </p>
            {isMobile && (
              <div className="mobile-notice">
                <span className="mobile-icon">📱</span>
                <span>Mobile mode detected. Questions will be cached for offline use.</span>
              </div>
            )}
          </div>

          <div className="registration-form">
            <div className="form-section">
              <div className="input-field">
                <label className="field-label">
                  <span className="label-text">Full Name</span>
                  <span className="required-indicator">*</span>
                </label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    placeholder="Enter your complete name"
                    value={studentInfo.name}
                    onChange={(e) => setStudentInfo({...studentInfo, name: e.target.value})}
                    className="text-input"
                    autoComplete="name"
                  />
                </div>
              </div>

              <div className="input-field">
                <label className="field-label">
                  <span className="label-text">Roll Number</span>
                  <span className="required-indicator">*</span>
                </label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    placeholder="Enter your roll number"
                    value={studentInfo.rollNumber}
                    onChange={(e) => setStudentInfo({...studentInfo, rollNumber: e.target.value.toUpperCase()})}
                    className="text-input"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="input-field">
                <label className="field-label">
                  <span className="label-text">Course Selection</span>
                  <span className="required-indicator">*</span>
                </label>
                <div className="select-wrapper">
                  <select
                    value={studentInfo.course}
                    onChange={(e) => setStudentInfo({...studentInfo, course: e.target.value})}
                    className="select-input"
                  >
                    {courseOptions.map((course, idx) => (
                      <option key={idx} value={course}>{course}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="action-buttons">
              <button 
                onClick={handleStartQuiz}
                className="primary-button"
              >
                Begin Assessment
              </button>
              
              <button 
                onClick={() => setShowAdminLoginModal(true)}
                className="secondary-button"
              >
                Administrator Access
              </button>
            </div>

            <div className="form-footer">
              <div className="notice-box">
                <div className="notice-content">
                  <p className="notice-text">
                    By proceeding, you acknowledge that each student is permitted only one attempt per course module.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Login Modal */}
        {showAdminLoginModal && (
          <div className="modal-layer">
            <div className="modal-container">
              <div className="modal-card">
                <div className="modal-header">
                  <h3 className="modal-title">Administrator Access</h3>
                  <button 
                    onClick={() => setShowAdminLoginModal(false)}
                    className="modal-close"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="modal-body">
                  {adminError && (
                    <div className="alert-message error">
                      <p>{adminError}</p>
                    </div>
                  )}
                  
                  <div className="modal-form">
                    <div className="input-field">
                      <label className="field-label">Username</label>
                      <div className="input-wrapper">
                        <input 
                          type="text" 
                          placeholder="Enter administrator username"
                          value={adminUsername}
                          onChange={(e) => setAdminUsername(e.target.value)}
                          className="text-input"
                          autoFocus
                        />
                      </div>
                    </div>
                    
                    <div className="input-field">
                      <label className="field-label">Password</label>
                      <div className="input-wrapper">
                        <input 
                          type="password" 
                          placeholder="Enter administrator password"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className="text-input"
                        />
                      </div>
                    </div>
                    
                    <div className="credentials-info">
                      <div className="info-header">
                        Default Credentials
                      </div>
                      <div className="info-grid">
                        <div className="info-item">
                          <span className="info-label">Username:</span>
                          <span className="info-value">admin</span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Password:</span>
                          <span className="info-value">admin123</span>
                        </div>
                      </div>
                    </div>
                    
                    <button 
                      onClick={handleAdminLogin}
                      className="primary-button full-width"
                    >
                      Authenticate & Continue
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced Assessment Component with Mobile Support
const Assessment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [studentInfo, setStudentInfo] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(1800);
  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [assessmentConfig, setAssessmentConfig] = useState({
    passingPercentage: 60,
    timeLimit: 1800,
    showTimer: true,
    randomizeQuestions: true,
    questionsPerQuiz: 20
  });
  const [isLoading, setIsLoading] = useState(false);
  const [assessmentStatus, setAssessmentStatus] = useState('loading');
  const [categoryHasNoQuestions, setCategoryHasNoQuestions] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [backendConnected, setBackendConnected] = useState(true);
  const [usingCache, setUsingCache] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  useEffect(() => {
    const savedStudent = JSON.parse(localStorage.getItem('currentStudent'));
    
    if (!savedStudent) {
      navigate('/', { 
        state: { 
          message: 'Please register first to start assessment',
          type: 'error'
        } 
      });
      return;
    }
    
    setStudentInfo(savedStudent);
    setIsMobile(isMobileDevice());

    // Load config
    const savedConfig = JSON.parse(localStorage.getItem('quizConfig') || '{}');
    const config = {
      passingPercentage: savedConfig.passingPercentage || 60,
      timeLimit: savedConfig.timeLimit || 1800,
      showTimer: savedConfig.showTimer !== false,
      randomizeQuestions: savedConfig.randomizeQuestions !== false,
      questionsPerQuiz: savedConfig.questionsPerQuiz || 20
    };
    
    setAssessmentConfig(config);
    setTimeLeft(config.timeLimit);

    // Check backend connection first
    checkBackendConnection().then(isConnected => {
      if (isConnected) {
        loadQuestions(savedStudent.course, config);
      } else {
        // Use cached data if backend is not available
        setBackendConnected(false);
        loadCachedQuestions(savedStudent.course, config);
      }
    });
  }, [navigate]);

  // Check backend connection
  const checkBackendConnection = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/mobile/health`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        timeout: 5000
      });
      
      if (response.ok) {
        console.log('✅ Backend connected');
        setBackendConnected(true);
        return true;
      }
    } catch (error) {
      console.log('⚠️ Backend connection failed:', error.message);
    }
    
    return false;
  };

  // ========== ENHANCED LOAD QUESTIONS FUNCTION WITH MOBILE SUPPORT ==========
  const loadQuestions = async (selectedCourse, config) => {
    try {
      setIsLoading(true);
      setCategoryHasNoQuestions(false);
      setUsingCache(false);
      
      console.log('🎯 Loading questions for:', selectedCourse);
      console.log('📱 Mobile:', isMobile);
      
      let allQuestions = [];
      let loadedFrom = '';
      
      // 1. First try backend with mobile-optimized request
      if (backendConnected) {
        try {
          const response = await fetch(`${API_BASE_URL}/quiz/questions?mobile=${isMobile}&category=${encodeURIComponent(selectedCourse)}`, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data) {
              allQuestions = data.data;
              loadedFrom = 'backend';
              console.log('☁️ Loaded from backend:', allQuestions.length);
              
              // Cache questions for offline use
              localStorage.setItem('quizQuestions', JSON.stringify(allQuestions));
              localStorage.setItem('lastQuestionSync', new Date().toISOString());
              setLastSyncTime(new Date());
            }
          }
        } catch (error) {
          console.log('⚠️ Backend request failed, trying cache');
        }
      }
      
      // 2. If backend failed or no questions, try localStorage
      if (allQuestions.length === 0) {
        const localStorageQuestions = JSON.parse(localStorage.getItem('quizQuestions') || '[]');
        if (localStorageQuestions.length > 0) {
          allQuestions = localStorageQuestions;
          loadedFrom = 'cache';
          setUsingCache(true);
          console.log('📦 Using cached questions:', allQuestions.length);
        }
      }
      
      // 3. If still no questions, show coming soon
      if (allQuestions.length === 0) {
        console.log('❌ No questions available');
        setCategoryHasNoQuestions(true);
        setQuestions([]);
        setAssessmentStatus('no_questions');
        setIsLoading(false);
        return;
      }
      
      console.log(`📊 Total questions from ${loadedFrom}:`, allQuestions.length);
      
      // 4. Filter by selected category (flexible matching)
      const filteredQuestions = allQuestions.filter(q => {
        if (!q.category) return false;
        
        const questionCategory = q.category.toString().trim().toLowerCase();
        const selectedCategory = selectedCourse.toString().trim().toLowerCase();
        
        // Flexible matching for mobile
        return questionCategory.includes(selectedCategory) || 
               selectedCategory.includes(questionCategory) ||
               questionCategory === selectedCategory;
      });
      
      console.log(`📚 Questions for "${selectedCourse}":`, filteredQuestions.length);
      
      // Show available categories for debugging
      const allCategories = [...new Set(allQuestions.map(q => q.category).filter(Boolean))];
      console.log('📋 Available categories:', allCategories);
      
      // 5. If NO questions for this category
      if (filteredQuestions.length === 0) {
        console.log(`No questions found for "${selectedCourse}"`);
        
        // For mobile, show cached questions from any category as fallback
        if (isMobile && allQuestions.length > 0) {
          console.log('📱 Mobile fallback: Using all available questions');
          
          let finalQuestions = [...allQuestions];
          
          // Randomize if needed
          if (config.randomizeQuestions) {
            finalQuestions = shuffleArray(finalQuestions);
          }
          
          // Limit number of questions
          const questionLimit = Math.min(config.questionsPerQuiz || 20, finalQuestions.length);
          finalQuestions = finalQuestions.slice(0, questionLimit);
          
          setQuestions(finalQuestions);
          setAssessmentStarted(true);
          setAssessmentStatus('ready');
          setIsLoading(false);
          return;
        } else {
          setCategoryHasNoQuestions(true);
          setQuestions([]);
          setAssessmentStatus('no_questions');
          setIsLoading(false);
          return;
        }
      }
      
      let finalQuestions = [...filteredQuestions];
      
      // 6. Randomize if needed
      if (config.randomizeQuestions) {
        finalQuestions = shuffleArray(finalQuestions);
      }
      
      // 7. Limit number of questions
      const questionLimit = Math.min(config.questionsPerQuiz || 20, finalQuestions.length);
      finalQuestions = finalQuestions.slice(0, questionLimit);
      
      console.log(`🎯 Final quiz: ${finalQuestions.length} questions`);
      
      setQuestions(finalQuestions);
      setAssessmentStarted(true);
      setAssessmentStatus('ready');
      
    } catch (error) {
      console.error('❌ Error loading questions:', error);
      setAssessmentStatus('error');
      setCategoryHasNoQuestions(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Load cached questions
  const loadCachedQuestions = async (selectedCourse, config) => {
    try {
      setIsLoading(true);
      setUsingCache(true);
      
      console.log('📱 Loading cached questions for mobile');
      
      const localStorageQuestions = JSON.parse(localStorage.getItem('quizQuestions') || '[]');
      
      if (localStorageQuestions.length === 0) {
        setCategoryHasNoQuestions(true);
        setQuestions([]);
        setAssessmentStatus('no_questions');
        setIsLoading(false);
        return;
      }
      
      // For mobile, use all cached questions
      let finalQuestions = [...localStorageQuestions];
      
      // Randomize if needed
      if (config.randomizeQuestions) {
        finalQuestions = shuffleArray(finalQuestions);
      }
      
      // Limit number of questions
      const questionLimit = Math.min(config.questionsPerQuiz || 20, finalQuestions.length);
      finalQuestions = finalQuestions.slice(0, questionLimit);
      
      setQuestions(finalQuestions);
      setAssessmentStarted(true);
      setAssessmentStatus('ready');
      console.log('📱 Using cached questions:', finalQuestions.length);
      
    } catch (error) {
      console.error('❌ Error loading cached questions:', error);
      setAssessmentStatus('error');
      setCategoryHasNoQuestions(true);
    } finally {
      setIsLoading(false);
    }
  };

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  useEffect(() => {
    if (!assessmentStarted || timeLeft <= 0 || questions.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleCompleteAssessment();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [assessmentStarted, timeLeft, questions.length]);

  const handleAnswerSelect = (questionIndex, answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionIndex]: answerIndex
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleCompleteAssessment();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleCompleteAssessment = async () => {
    try {
      let correctAnswers = 0;
      questions.forEach((q, index) => {
        if (selectedAnswers[index] === q.correctAnswer) {
          correctAnswers++;
        }
      });

      const totalQuestions = questions.length;
      const score = (correctAnswers / totalQuestions) * 100;
      const isPassed = score >= assessmentConfig.passingPercentage;

      const studentKey = `${studentInfo.rollNumber}_${studentInfo.course}`;
      const attemptedStudents = JSON.parse(localStorage.getItem('attemptedStudents') || '{}');
      attemptedStudents[studentKey] = {
        name: studentInfo.name,
        date: new Date().toISOString(),
        score: score,
        passed: isPassed
      };
      localStorage.setItem('attemptedStudents', JSON.stringify(attemptedStudents));

      const resultData = {
        studentInfo: studentInfo,
        score: score,
        correctAnswers: correctAnswers,
        totalQuestions: totalQuestions,
        percentage: score,
        timeTaken: assessmentConfig.timeLimit - timeLeft,
        date: new Date().toISOString(),
        course: studentInfo.course,
        passed: isPassed,
        selectedAnswers: selectedAnswers,
        questions: questions,
        config: assessmentConfig
      };

      // Try to save to backend, but fallback to localStorage if offline
      try {
        if (backendConnected) {
          await fetch(`${API_BASE_URL}/quiz/results`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(resultData)
          });
          console.log('✅ Result saved to backend');
        } else {
          throw new Error('Backend offline');
        }
      } catch (error) {
        console.log('📦 Saving result to localStorage');
        const allResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
        allResults.push(resultData);
        localStorage.setItem('quizResults', JSON.stringify(allResults));
        localStorage.setItem('pendingResults', JSON.stringify([...JSON.parse(localStorage.getItem('pendingResults') || '[]'), resultData]));
      }

      localStorage.removeItem('currentStudent');
      navigate('/result', { 
        state: { 
          result: resultData,
          fromAssessment: true,
          offline: !backendConnected
        } 
      });
    } catch (error) {
      console.error('Error completing assessment:', error);
      alert('Unable to submit assessment. Please try again.');
    }
  };

  const handleExitAssessment = () => {
    localStorage.removeItem('currentStudent');
    navigate('/', { 
      state: { 
        message: 'Assessment exited. Your progress has been lost.',
        type: 'warning'
      } 
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ========== RENDER LOGIC ==========
  if (isLoading || assessmentStatus === 'loading') {
    return (
      <div className="loading-overlay">
        <div className="loading-content">
          <div className="loading-spinner"></div>
          <div className="loading-text">
            <h3>Preparing Assessment</h3>
            <p>Loading questions for {studentInfo?.course || 'your course'}...</p>
            {isMobile && <p className="mobile-hint">Mobile mode: Using cached data if available</p>}
          </div>
        </div>
      </div>
    );
  }

  // ========== COMING SOON PAGE ==========
  if (assessmentStatus === 'no_questions' || categoryHasNoQuestions || questions.length === 0) {
    return (
      <div className="coming-soon-container">
        <div className="coming-soon-content">
          <div className="coming-soon-icon">🚧</div>
          <h3 className="coming-soon-title">Quiz Coming Soon!</h3>
          <p className="coming-soon-message">
            The quiz for <strong>{studentInfo?.course}</strong> is currently under development.
          </p>
          
          <div className="coming-soon-details">
            <div className="coming-soon-info">
              <div className="info-card">
                <h4>📝 Course Details</h4>
                <p><strong>Selected Course:</strong> {studentInfo?.course}</p>
                <p><strong>Student:</strong> {studentInfo?.name}</p>
                <p><strong>Roll Number:</strong> {studentInfo?.rollNumber}</p>
              </div>
              
              <div className="info-card">
                <h4>ℹ️ Information</h4>
                <p>Our team is working hard to prepare assessment questions for this course.</p>
                <p>Questions will be available soon for this specific category.</p>
                <p>Each course has its own unique set of questions.</p>
              </div>
            </div>
            
            <div className="coming-soon-actions">
              <button 
                onClick={() => navigate('/')}
                className="coming-soon-button primary"
              >
                ← Choose Another Course
              </button>
              <button 
                onClick={() => {
                  localStorage.removeItem('currentStudent');
                  navigate('/');
                }}
                className="coming-soon-button secondary"
              >
                Back to Home
              </button>
            </div>
            
            <div className="coming-soon-status">
              <span className="status-badge upcoming">UPCOMING</span>
              <span className="status-text">Expected Soon</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (assessmentStatus === 'error') {
    return (
      <div className="error-overlay">
        <div className="error-content">
          <svg className="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3>Unable to Load Assessment</h3>
          <p>There was an error loading your assessment questions.</p>
          {isMobile && (
            <div className="mobile-tips">
              <p><strong>Mobile Tips:</strong></p>
              <ul>
                <li>Check your internet connection</li>
                <li>Try again in a few minutes</li>
                <li>Make sure you have cached questions</li>
              </ul>
            </div>
          )}
          <button 
            onClick={() => navigate('/')}
            className="primary-button"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  if (!studentInfo || !assessmentStarted) {
    return (
      <div className="loading-overlay">
        <div className="loading-content">
          <div className="loading-spinner"></div>
          <div className="loading-text">
            <h3>Setting Up Assessment</h3>
            <p>Please wait while we prepare your test...</p>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  
  const questionDataForCard = {
    question: currentQ.question,
    options: currentQ.options,
    category: currentQ.category || studentInfo.course,
    difficulty: currentQ.difficulty || 'Medium',
    points: currentQ.points || 10,
    hint: currentQ.hint || ''
  };

  return (
    <div className="assessment-page">
      {/* Connection Status Banner */}
      {!backendConnected && (
        <div className="offline-banner">
          <div className="offline-content">
            <span className="offline-icon">📶</span>
            <span className="offline-text">Offline Mode - Using cached questions</span>
          </div>
        </div>
      )}

      {/* Using Cache Notice */}
      {usingCache && (
        <div className="cache-notice">
          <div className="cache-content">
            <span className="cache-icon">📦</span>
            <span className="cache-text">Using cached questions from {lastSyncTime ? lastSyncTime.toLocaleTimeString() : 'previous session'}</span>
          </div>
        </div>
      )}

      {/* Assessment Header */}
      <div className="assessment-header">
        <div className="header-brand">
          <div className="brand-logo-container">
            <img src={shamsiLogo} alt="Shamsi Institute" className="assessment-logo" />
          </div>
          <div className="brand-text">
            <h2 className="assessment-institution">Shamsi Institute</h2>
            <p className="assessment-subject">Professional Skills Assessment</p>
            <p className="assessment-course-badge">
              Course: <strong>{studentInfo.course}</strong>
              <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                ({questions.length} questions)
              </span>
            </p>
          </div>
        </div>

        <div className="header-details">
          <div className="detail-card">
            <div className="detail-content">
              <div className="detail-label">Candidate</div>
              <div className="detail-value">{studentInfo.name}</div>
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-content">
              <div className="detail-label">Roll Number</div>
              <div className="detail-value">{studentInfo.rollNumber}</div>
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-content">
              <div className="detail-label">Course</div>
              <div className="detail-value">{studentInfo.course}</div>
            </div>
          </div>
        </div>

        <div className="header-actions">
          {assessmentConfig.showTimer && (
            <div className="timer-container">
              <div className="timer-display">
                <div className="timer-label">Time Remaining</div>
                <div className="timer-value">{formatTime(timeLeft)}</div>
              </div>
            </div>
          )}

          <button
            onClick={handleExitAssessment}
            className="exit-assessment-button"
            style={{
              padding: '10px 20px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Exit Assessment
          </button>
        </div>
      </div>

      {/* Main Content - QuestionCard */}
      <div className="assessment-main">
        <QuestionCard
          data={questionDataForCard}
          onSelectAnswer={(answerIndex) => handleAnswerSelect(currentQuestion, answerIndex)}
          selectedAnswer={selectedAnswers[currentQuestion]}
          currentQuestion={currentQuestion}
          totalQuestions={questions.length}
          studentInfo={studentInfo}
          timeLeft={timeLeft}
          config={assessmentConfig}
        />

        {/* Navigation Buttons */}
        <div className="assessment-navigation">
          <button
            onClick={handlePreviousQuestion}
            disabled={currentQuestion === 0}
            className={`nav-button prev ${currentQuestion === 0 ? 'disabled' : ''}`}
          >
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>

          <div className="question-progress-indicator">
            <div className="progress-info">
              <span className="current-q">{currentQuestion + 1}</span>
              <span className="total-q">/{questions.length}</span>
              <span className="progress-percent">
                ({Math.round(((currentQuestion + 1) / questions.length) * 100)}% Complete)
              </span>
            </div>
            <div className="category-info">
              <span className="category-badge">{studentInfo.course} Questions Only</span>
            </div>
          </div>

          <button
            onClick={handleNextQuestion}
            className={`nav-button next ${currentQuestion === questions.length - 1 ? 'submit' : ''}`}
          >
            {currentQuestion === questions.length - 1 ? (
              <>
                <span>Submit Assessment</span>
                <svg className="submit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </>
            ) : (
              <>
                Next
                <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>

        {/* Question Progress Dots */}
        <div className="question-progress-dots">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`progress-dot ${index === currentQuestion ? 'active' : ''} ${
                selectedAnswers[index] !== undefined ? 'answered' : 'unanswered'
              }`}
              title={`Question ${index + 1}${selectedAnswers[index] !== undefined ? ' - Answered' : ''}`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Enhanced Protected Route Component
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const isAuthenticated = localStorage.getItem('adminAuth') === 'true';
  
  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location.pathname }} replace />;
  }
  
  return children;
};

// Route State Handler Component
const RouteStateHandler = () => {
  const location = useLocation();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('');

  useEffect(() => {
    if (location.state?.message) {
      setToastMessage(location.state.message);
      setToastType(location.state.type || 'info');
      setShowToast(true);
      
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 5000);

      // Clear state to prevent showing again on refresh
      window.history.replaceState({}, document.title);

      return () => clearTimeout(timer);
    }
  }, [location.state]);

  return showToast ? (
    <div className={`route-toast ${toastType}`}>
      <div className="toast-content">
        <svg className="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          {toastType === 'success' && <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />}
          {toastType === 'error' && <path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />}
          {toastType === 'warning' && <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.694-.833-2.464 0L4.332 16.5c-.77.833.192 2.5 1.732 2.5z" />}
          {toastType === 'info' && <path d="M13 16h-1v-4h1m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
        </svg>
        <span>{toastMessage}</span>
      </div>
      <button 
        onClick={() => setShowToast(false)}
        className="toast-close"
      >
        ×
      </button>
    </div>
  ) : null;
};

// Main App Component
function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(isMobileDevice());
    
    // Initialize mobile-specific settings
    if (isMobileDevice()) {
      console.log('📱 Mobile device detected');
      
      // Check for pending results and sync if online
      syncPendingResults();
    }
  }, []);

  // Sync pending results when online
  const syncPendingResults = async () => {
    const pendingResults = JSON.parse(localStorage.getItem('pendingResults') || '[]');
    
    if (pendingResults.length > 0) {
      try {
        // Try to sync each pending result
        for (const result of pendingResults) {
          await fetch(`${API_BASE_URL}/quiz/results`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(result)
          });
        }
        
        // Clear pending results after successful sync
        localStorage.removeItem('pendingResults');
        console.log('✅ Synced pending results');
      } catch (error) {
        console.log('⚠️ Could not sync pending results, will try later');
      }
    }
  };

  return (
    <Router>
      <div className="App">
        <RouteStateHandler />
        {isMobile && (
          <div className="mobile-indicator">
            <span className="mobile-indicator-text">📱 Mobile Mode</span>
          </div>
        )}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/quiz" element={<Assessment />} />
          <Route path="/result" element={<Result />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminPanel />
              </ProtectedRoute>
            } 
          />
          {/* Redirect unknown routes to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
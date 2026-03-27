import React, { Suspense, lazy, useMemo, useState } from 'react';
import { 
  BookOpen, 
  BrainCircuit, 
  Calendar, 
  HelpCircle, 
  Layers, 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  XCircle,
  RefreshCw,
  Sparkles,
  GraduationCap,
  MessageSquare,
  Code2,
  Terminal,
  Play,
  KeyRound
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
const Editor = lazy(() => import('@monaco-editor/react'));
import { 
  tutorAgent, 
  quizAgent, 
  plannerAgent, 
  doubtSolverAgent, 
  flashcardAgent,
  codeMentorAgent,
  LearningStyle,
  QuizQuestion,
  StudyPlanItem,
  Flashcard
} from './services/gemini';
import { clearStoredApiKey, getStoredApiKey, setStoredApiKey } from './services/apiKey';

type AgentType = 'tutor' | 'quiz' | 'planner' | 'doubt' | 'flashcards' | 'code' | 'apikey';

export default function App() {
  const [activeAgent, setActiveAgent] = useState<AgentType>('tutor');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [style, setStyle] = useState<LearningStyle>('intermediate');
  
  // Tutor State
  const [explanation, setExplanation] = useState<string | null>(null);
  
  // Quiz State
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // Planner State
  const [plan, setPlan] = useState<StudyPlanItem[] | null>(null);

  // Doubt State
  const [solution, setSolution] = useState<string | null>(null);

  // Flashcards State
  const [flashcards, setFlashcards] = useState<Flashcard[] | null>(null);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Code Lab State
  const [code, setCode] = useState('// Write your code here...\nfunction helloWorld() {\n  console.log("Hello, World!");\n}');
  const [language, setLanguage] = useState('javascript');
  const [codeFeedback, setCodeFeedback] = useState<string | null>(null);
  
  // API Key State
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isApiTabAuthenticated, setIsApiTabAuthenticated] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(getStoredApiKey());
  const [apiKeySaved, setApiKeySaved] = useState(Boolean(getStoredApiKey()));

  const hasQuizQuestions = useMemo(() => Array.isArray(quiz) && quiz.length > 0, [quiz]);
  const hasFlashcards = useMemo(() => Array.isArray(flashcards) && flashcards.length > 0, [flashcards]);

  const handleAction = async () => {
    if (activeAgent !== 'code' && !input.trim()) return;
    setErrorMessage(null);
    setLoading(true);
    
    try {
      switch (activeAgent) {
        case 'tutor':
          const exp = await tutorAgent.explainConcept(input, style);
          setExplanation(exp || "No explanation generated.");
          break;
        case 'quiz':
          const q = await quizAgent.generateQuiz(input);
          if (!q.length) throw new Error('No quiz questions generated. Try a more specific topic.');
          setQuiz(q);
          setCurrentQuestion(0);
          setScore(0);
          setQuizFinished(false);
          setSelectedOption(null);
          setShowExplanation(false);
          break;
        case 'planner':
          const p = await plannerAgent.generatePlan(input);
          if (!p.length) throw new Error('No study plan generated. Try again with a clearer topic.');
          setPlan(p);
          break;
        case 'doubt':
          const sol = await doubtSolverAgent.solve(input);
          setSolution(sol || "No solution generated.");
          break;
        case 'flashcards':
          const f = await flashcardAgent.generateFlashcards(input);
          if (!f.length) throw new Error('No flashcards generated. Try a more specific topic.');
          setFlashcards(f);
          setCurrentCard(0);
          setIsFlipped(false);
          break;
        case 'code':
          const feedback = await codeMentorAgent.reviewCode(code, language);
          setCodeFeedback(feedback || "No feedback generated.");
          break;
      }
    } catch (error) {
      console.error("Agent error:", error);
      const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizAnswer = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    if (index === quiz![currentQuestion].correctAnswer) {
      setScore(s => s + 1);
    }
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentQuestion + 1 < quiz!.length) {
      setCurrentQuestion(c => c + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      setQuizFinished(true);
    }
  };

  const handleApiTabLogin = () => {
    if (authUsername === 'nimda' && authPassword === 'admin') {
      setIsApiTabAuthenticated(true);
      setErrorMessage(null);
      return;
    }
    setErrorMessage('Invalid credentials for API Key tab.');
  };

  const handleSaveApiKey = () => {
    const cleaned = apiKeyInput.trim();
    if (!cleaned) {
      setErrorMessage('API key cannot be empty.');
      return;
    }
    setStoredApiKey(cleaned);
    setApiKeySaved(true);
    setErrorMessage(null);
  };

  const handleClearApiKey = () => {
    clearStoredApiKey();
    setApiKeyInput('');
    setApiKeySaved(false);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <GraduationCap size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">IntelliStudy</h1>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <nav className="flex items-center gap-1">
              {[
                { id: 'tutor', icon: BookOpen, label: 'Tutor' },
                { id: 'quiz', icon: BrainCircuit, label: 'Quiz' },
                { id: 'planner', icon: Calendar, label: 'Planner' },
                { id: 'doubt', icon: HelpCircle, label: 'Doubt Solver' },
                { id: 'flashcards', icon: Layers, label: 'Flashcards' },
                { id: 'code', icon: Code2, label: 'Code Lab' },
                  { id: 'apikey', icon: KeyRound, label: 'API Key' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveAgent(item.id as AgentType)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                    activeAgent === item.id 
                      ? 'bg-indigo-50 text-indigo-700' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  }`}
                >
                  <item.icon size={16} />
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Input Section */}
        <section className="mb-12">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <Sparkles className="text-indigo-500" size={24} />
              {activeAgent === 'tutor' && "What concept should I simplify for you?"}
              {activeAgent === 'quiz' && "What topic should I quiz you on?"}
              {activeAgent === 'planner' && "What subject are you planning to master?"}
              {activeAgent === 'doubt' && "What's your specific doubt?"}
              {activeAgent === 'flashcards' && "Generate flashcards for..."}
              {activeAgent === 'code' && "Welcome to the Code Lab"}
              {activeAgent === 'apikey' && "Manage your Gemini API key"}
            </h2>
            <p className="text-slate-500 mb-6">
              {activeAgent === 'tutor' && "I'll explain complex ideas in a way that's easy to understand."}
              {activeAgent === 'quiz' && "Test your knowledge with AI-generated questions."}
              {activeAgent === 'planner' && "Get a personalized roadmap for your learning journey."}
              {activeAgent === 'doubt' && "Paste your problem or question for a step-by-step solution."}
              {activeAgent === 'flashcards' && "Quickly create study cards for active recall."}
              {activeAgent === 'code' && "Write code and get instant AI feedback on your implementation."}
              {activeAgent === 'apikey' && "Login and keep exactly one active API key for all requests."}
            </p>

            {activeAgent !== 'code' && activeAgent !== 'apikey' ? (
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      activeAgent === 'tutor' ? "e.g. Quantum Entanglement, Photosynthesis..." :
                      activeAgent === 'quiz' ? "e.g. World War II, Python Basics..." :
                      activeAgent === 'planner' ? "e.g. Data Science in 30 days..." :
                      "Type your topic or question here..."
                    }
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    onKeyDown={(e) => e.key === 'Enter' && handleAction()}
                  />
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                </div>
                
                {activeAgent === 'tutor' && (
                  <select 
                    value={style}
                    onChange={(e) => setStyle(e.target.value as LearningStyle)}
                    className="px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="story-teller">Story Teller</option>
                    <option value="visual-learner">Visual Concepts</option>
                  </select>
                )}

                <button
                  onClick={handleAction}
                  disabled={loading || !input.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-8 py-4 rounded-xl font-semibold shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 min-w-[160px]"
                >
                  {loading ? <RefreshCw className="animate-spin" size={20} /> : "Generate"}
                </button>
              </div>
            ) : activeAgent === 'code' ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-4">
                    <select 
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm font-medium"
                    >
                      <option value="javascript">JavaScript</option>
                      <option value="typescript">TypeScript</option>
                      <option value="python">Python</option>
                      <option value="html">HTML</option>
                      <option value="css">CSS</option>
                      <option value="cpp">C++</option>
                      <option value="java">Java</option>
                    </select>
                  </div>
                  <button
                    onClick={handleAction}
                    disabled={loading}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-6 py-2 rounded-lg font-semibold shadow-md shadow-indigo-100 transition-all flex items-center gap-2"
                  >
                    {loading ? <RefreshCw className="animate-spin" size={18} /> : <><Play size={18} /> Review Code</>}
                  </button>
                </div>
                <div className="h-[400px] rounded-xl overflow-hidden border border-slate-200 shadow-inner">
                  <Suspense
                    fallback={
                      <div className="h-full bg-slate-900 text-slate-200 text-sm flex items-center justify-center">
                        Loading editor...
                      </div>
                    }
                  >
                    <Editor
                      height="100%"
                      language={language}
                      theme="vs-dark"
                      value={code}
                      onChange={(value) => setCode(value || '')}
                      options={{
                        fontSize: 14,
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                      }}
                    />
                  </Suspense>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                {!isApiTabAuthenticated ? (
                  <>
                    <p className="text-sm text-slate-600">Login required to view/edit API key settings.</p>
                    <div className="grid md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        placeholder="Username"
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <input
                        type="password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <button
                      onClick={handleApiTabLogin}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all"
                    >
                      Login
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-slate-600">
                      Only one key can be active at a time. Saving a new key replaces the previous key.
                    </p>
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder="Paste Gemini API key"
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleSaveApiKey}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-semibold transition-all"
                      >
                        Save Key
                      </button>
                      <button
                        onClick={handleClearApiKey}
                        className="bg-white border border-slate-300 text-slate-700 px-5 py-2.5 rounded-lg font-semibold hover:bg-slate-100 transition-all"
                      >
                        Clear Key
                      </button>
                      <span className={`text-sm font-medium ${apiKeySaved ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {apiKeySaved ? 'Active key saved' : 'No active key'}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          <motion.section
            key={activeAgent + (loading ? '-loading' : '-ready')}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Tutor Result */}
            {activeAgent === 'tutor' && explanation && !loading && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 prose prose-slate max-w-none">
                <div className="flex items-center gap-2 mb-6 text-indigo-600 font-semibold uppercase tracking-wider text-xs">
                  <BookOpen size={16} />
                  Tutor Explanation
                </div>
                <div className="markdown-body">
                  <Markdown>{explanation}</Markdown>
                </div>
              </div>
            )}

            {/* Quiz Result */}
            {activeAgent === 'quiz' && hasQuizQuestions && !loading && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                {!quizFinished ? (
                  <div>
                    <div className="flex items-center justify-between mb-8">
                      <span className="text-sm font-medium text-slate-500">Question {currentQuestion + 1} of {quiz.length}</span>
                      <div className="h-2 w-32 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 transition-all duration-500" 
                          style={{ width: `${((currentQuestion + 1) / quiz.length) * 100}%` }}
                        />
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-bold mb-8 text-slate-800">{quiz![currentQuestion].question}</h3>
                    
                    <div className="grid gap-4 mb-8">
                      {quiz![currentQuestion].options.map((option, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleQuizAnswer(idx)}
                          className={`p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                            selectedOption === null 
                              ? 'border-slate-100 hover:border-indigo-200 hover:bg-indigo-50' 
                              : idx === quiz![currentQuestion].correctAnswer
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                : selectedOption === idx
                                  ? 'border-rose-500 bg-rose-50 text-rose-700'
                                  : 'border-slate-100 opacity-50'
                          }`}
                        >
                          <span className="font-medium">{option}</span>
                          {selectedOption !== null && idx === quiz![currentQuestion].correctAnswer && <CheckCircle2 className="text-emerald-500" size={20} />}
                          {selectedOption === idx && idx !== quiz![currentQuestion].correctAnswer && <XCircle className="text-rose-500" size={20} />}
                        </button>
                      ))}
                    </div>

                    {showExplanation && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-slate-50 rounded-xl p-6 mb-8 border border-slate-200"
                      >
                        <p className="text-sm text-slate-600 leading-relaxed">
                          <span className="font-bold text-slate-800 block mb-1">Explanation:</span>
                          {quiz![currentQuestion].explanation}
                        </p>
                      </motion.div>
                    )}

                    {selectedOption !== null && (
                      <button
                        onClick={nextQuestion}
                        className="w-full bg-slate-900 text-white py-4 rounded-xl font-semibold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                      >
                        {currentQuestion + 1 === quiz.length ? "Finish Quiz" : "Next Question"}
                        <ChevronRight size={20} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 size={40} />
                    </div>
                    <h3 className="text-3xl font-bold mb-2">Quiz Completed!</h3>
                    <p className="text-slate-500 mb-8 text-lg">You scored {score} out of {quiz.length}</p>
                    <button
                      onClick={() => handleAction()}
                      className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all"
                    >
                      Retake Quiz
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Planner Result */}
            {activeAgent === 'planner' && plan && !loading && (
              <div className="space-y-6">
                {plan.map((item, idx) => (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    key={idx}
                    className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex gap-6"
                  >
                    <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex flex-col items-center justify-center text-indigo-600 shrink-0">
                      <span className="text-xs font-bold uppercase">Day</span>
                      <span className="text-2xl font-black">{item.day.replace(/\D/g, '')}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-slate-800 mb-3">{item.topic}</h4>
                      <ul className="space-y-2">
                        {item.activities.map((act, i) => (
                          <li key={i} className="flex items-start gap-2 text-slate-600 text-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                            {act}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Doubt Result */}
            {activeAgent === 'doubt' && solution && !loading && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                <div className="flex items-center gap-2 mb-6 text-indigo-600 font-semibold uppercase tracking-wider text-xs">
                  <MessageSquare size={16} />
                  Solution
                </div>
                <div className="markdown-body">
                  <Markdown>{solution}</Markdown>
                </div>
              </div>
            )}

            {/* Flashcards Result */}
            {activeAgent === 'flashcards' && hasFlashcards && !loading && (
              <div className="flex flex-col items-center">
                <div className="w-full max-w-md perspective-1000 mb-8">
                  <motion.div
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
                    className="relative w-full aspect-[3/2] cursor-pointer preserve-3d"
                    onClick={() => setIsFlipped(!isFlipped)}
                  >
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden bg-white border-2 border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-xl">
                      <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-4">Question</span>
                      <h3 className="text-xl font-bold text-slate-800">{flashcards![currentCard].front}</h3>
                      <p className="absolute bottom-4 text-xs text-slate-400">Click to flip</p>
                    </div>
                    {/* Back */}
                    <div 
                      className="absolute inset-0 backface-hidden bg-indigo-600 text-white rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-xl"
                      style={{ transform: 'rotateY(180deg)' }}
                    >
                      <span className="text-xs font-bold text-indigo-200 uppercase tracking-widest mb-4">Answer</span>
                      <p className="text-lg font-medium">{flashcards![currentCard].back}</p>
                      <p className="absolute bottom-4 text-xs text-indigo-300">Click to flip back</p>
                    </div>
                  </motion.div>
                </div>

                <div className="flex items-center gap-8">
                  <button
                    disabled={currentCard === 0}
                    onClick={() => { setCurrentCard(c => c - 1); setIsFlipped(false); }}
                    className="p-3 rounded-full border border-slate-200 hover:bg-slate-50 disabled:opacity-30 transition-all"
                  >
                    <ChevronRight className="rotate-180" size={24} />
                  </button>
                  <span className="font-bold text-slate-500">{currentCard + 1} / {flashcards!.length}</span>
                  <button
                    disabled={currentCard === flashcards!.length - 1}
                    onClick={() => { setCurrentCard(c => c + 1); setIsFlipped(false); }}
                    className="p-3 rounded-full border border-slate-200 hover:bg-slate-50 disabled:opacity-30 transition-all"
                  >
                    <ChevronRight size={24} />
                  </button>
                </div>
              </div>
            )}

            {/* Code Lab Result */}
            {activeAgent === 'code' && codeFeedback && !loading && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                <div className="flex items-center gap-2 mb-6 text-indigo-600 font-semibold uppercase tracking-wider text-xs">
                  <Terminal size={16} />
                  Code Review & Feedback
                </div>
                <div className="markdown-body">
                  <Markdown>{codeFeedback}</Markdown>
                </div>
              </div>
            )}

            {/* Error State */}
            {!loading && errorMessage && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm font-medium">
                {errorMessage}
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                <p className="text-slate-500 font-medium animate-pulse">
                  {activeAgent === 'tutor' && "Simplifying concepts..."}
                  {activeAgent === 'quiz' && "Crafting questions..."}
                  {activeAgent === 'planner' && "Mapping your journey..."}
                  {activeAgent === 'doubt' && "Analyzing your doubt..."}
                  {activeAgent === 'flashcards' && "Creating flashcards..."}
                  {activeAgent === 'code' && "Reviewing your code..."}
                </p>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-slate-200 mt-20">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <GraduationCap size={20} />
            <span className="font-bold">IntelliStudy</span>
          </div>
          <p className="text-slate-400 text-sm">Powered by Gemini AI • Your Personal Learning Companion</p>
        </div>
      </footer>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        
        .markdown-body h1 { font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem; color: #1e293b; }
        .markdown-body h2 { font-size: 1.25rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.75rem; color: #334155; }
        .markdown-body p { margin-bottom: 1rem; line-height: 1.6; color: #475569; }
        .markdown-body ul, .markdown-body ol { margin-bottom: 1rem; padding-left: 1.5rem; }
        .markdown-body li { margin-bottom: 0.5rem; }
        .markdown-body code { background: #f1f5f9; padding: 0.2rem 0.4rem; border-radius: 0.25rem; font-family: monospace; font-size: 0.9em; }
        .markdown-body pre { background: #1e293b; color: #f8fafc; padding: 1rem; border-radius: 0.5rem; overflow-x: auto; margin-bottom: 1rem; }
        .markdown-body blockquote { border-left: 4px solid #e2e8f0; padding-left: 1rem; font-style: italic; color: #64748b; margin-bottom: 1rem; }
      `}</style>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { 
  LayoutTemplate, BarChart3, MessageSquare, Plus, 
  Settings, ChevronRight, Share2, ArrowLeft, MicIcon,
  AlignLeft, Type, List, Star, Trash2, Eye
} from './components/Icons';
import { generateQuestionsFromTopic } from './services/geminiService';
import { VoiceRecorder } from './components/VoiceRecorder';
import { INITIAL_FORM } from './constants';
import { Form, Question, QuestionType, ViewMode, FormResponse } from './types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// --- SUB-COMPONENTS ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
      active 
        ? 'bg-indigo-50 text-indigo-600' 
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <Icon className="w-5 h-5" />
    {label}
  </button>
);

const QuestionTypeIcon = ({ type }: { type: QuestionType }) => {
  switch (type) {
    case QuestionType.LONG_TEXT: return <AlignLeft className="w-4 h-4" />;
    case QuestionType.SHORT_TEXT: return <Type className="w-4 h-4" />;
    case QuestionType.MULTIPLE_CHOICE: return <List className="w-4 h-4" />;
    case QuestionType.RATING: return <Star className="w-4 h-4" />;
    case QuestionType.VOICE: return <MicIcon className="w-4 h-4" />;
    default: return <AlignLeft className="w-4 h-4" />;
  }
};

// --- VIEWS ---

const Dashboard = ({ forms, onCreateNew, onOpenForm }: { forms: Form[], onCreateNew: (topic: string) => void, onOpenForm: (id: string) => void }) => {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleCreate = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    await onCreateNew(topic);
    setIsGenerating(false);
    setTopic('');
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Create a new form</h1>
        <p className="text-slate-500 mb-6">Describe what you want to ask, and we'll build a template for you.</p>
        
        <div className="flex gap-4 max-w-2xl">
          <input 
            type="text" 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., 'Customer satisfaction', 'Hiring process', or 'Event registration'"
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
          />
          <button 
            onClick={handleCreate}
            disabled={isGenerating || !topic}
            className={`px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg hover:shadow-indigo-200 ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Building...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                Create
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {forms.map(form => (
          <div 
            key={form.id}
            onClick={() => onOpenForm(form.id)}
            className="group bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md cursor-pointer transition-all hover:-translate-y-1"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                <LayoutTemplate className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-slate-400">{new Date(form.createdAt).toLocaleDateString()}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">{form.title}</h3>
            <p className="text-sm text-slate-500 line-clamp-2">{form.description}</p>
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2 text-xs text-slate-400">
              <span>{form.questions.length} Questions</span>
              <span>•</span>
              <span>{form.responses.length} Responses</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const FormEditor = ({ form, onUpdate, onPreview, onPublish }: { form: Form, onUpdate: (f: Form) => void, onPreview: () => void, onPublish: () => void }) => {
  const [activeQuestionId, setActiveQuestionId] = useState<string>(form.questions[0]?.id || '');

  const activeQuestion = form.questions.find(q => q.id === activeQuestionId);

  const updateQuestion = (updates: Partial<Question>) => {
    if (!activeQuestion) return;
    const newQuestions = form.questions.map(q => 
      q.id === activeQuestionId ? { ...q, ...updates } : q
    );
    onUpdate({ ...form, questions: newQuestions });
  };

  const addQuestion = () => {
    const newQ: Question = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Question',
      type: QuestionType.SHORT_TEXT,
      required: false
    };
    onUpdate({ ...form, questions: [...form.questions, newQ] });
    setActiveQuestionId(newQ.id);
  };

  const deleteQuestion = (id: string) => {
    const newQs = form.questions.filter(q => q.id !== id);
    onUpdate({ ...form, questions: newQs });
    if (activeQuestionId === id && newQs.length > 0) setActiveQuestionId(newQs[0].id);
  };

  return (
    <div className="flex h-full bg-slate-50">
      {/* Left Sidebar: Question List */}
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col h-full">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Structure</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {form.questions.map((q, idx) => (
            <div 
              key={q.id}
              onClick={() => setActiveQuestionId(q.id)}
              className={`p-3 rounded-lg text-sm flex items-center gap-3 cursor-pointer transition-colors ${
                activeQuestionId === q.id ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="font-mono text-xs opacity-50 w-4">{idx + 1}</span>
              <QuestionTypeIcon type={q.type} />
              <span className="truncate flex-1">{q.title}</span>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={addQuestion}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Question
          </button>
        </div>
      </div>

      {/* Main: Preview/Editor */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6">
           <input 
             value={form.title}
             onChange={(e) => onUpdate({...form, title: e.target.value})}
             className="text-lg font-bold bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 -ml-2 text-slate-800"
           />
           <div className="flex items-center gap-2">
            <button 
              onClick={onPreview}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 bg-white border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 hover:border-indigo-200 transition-colors"
            >
              <Eye className="w-4 h-4" /> View
            </button>
            <button 
              onClick={onPublish}
              className="flex items-center gap-2 text-sm font-medium text-white bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Share2 className="w-4 h-4" /> Publish
            </button>
           </div>
        </div>

        <div className="flex-1 p-8 overflow-y-auto flex items-center justify-center bg-slate-50/50">
          {activeQuestion ? (
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
              <input 
                value={activeQuestion.title}
                onChange={(e) => updateQuestion({ title: e.target.value })}
                className="w-full text-2xl font-semibold text-slate-900 placeholder:text-slate-300 focus:outline-none border-b-2 border-transparent focus:border-indigo-500 pb-2 mb-6 transition-all"
                placeholder="Question Text..."
              />
              
              {/* Type Specific Visuals (Mock) */}
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 min-h-[120px] flex items-center justify-center text-slate-400">
                {activeQuestion.type === QuestionType.LONG_TEXT && (
                  <div className="w-full space-y-3">
                    <div className="h-4 bg-slate-200 rounded w-full"/>
                    <div className="h-4 bg-slate-200 rounded w-2/3"/>
                  </div>
                )}
                {activeQuestion.type === QuestionType.VOICE && (
                   <div className="flex flex-col items-center gap-2">
                     <MicIcon className="w-8 h-8 opacity-50" />
                     <span className="text-sm">Voice Recorder Component</span>
                   </div>
                )}
                 {activeQuestion.type === QuestionType.MULTIPLE_CHOICE && (
                   <div className="w-full space-y-2">
                      {(activeQuestion.options || []).map(opt => (
                        <div key={opt.id} className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg">
                          <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                          <span>{opt.label}</span>
                        </div>
                      ))}
                      <button className="text-xs text-indigo-600 font-medium ml-1">+ Add Option (Config on right)</button>
                   </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-slate-400">Select a question to edit</div>
          )}
        </div>
      </div>

      {/* Right Sidebar: Settings */}
      <div className="w-72 bg-white border-l border-slate-200 flex flex-col h-full overflow-y-auto">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Properties</h2>
        </div>
        {activeQuestion && (
          <div className="p-6 space-y-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Question Type</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(QuestionType).map(t => (
                  <button
                    key={t}
                    onClick={() => updateQuestion({ type: t })}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                      activeQuestion.type === t 
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    <QuestionTypeIcon type={t} />
                    <span className="capitalize">{t.replace('_', ' ')}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">Required</label>
              <button 
                onClick={() => updateQuestion({ required: !activeQuestion.required })}
                className={`w-11 h-6 rounded-full transition-colors relative ${activeQuestion.required ? 'bg-indigo-600' : 'bg-slate-200'}`}
              >
                <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${activeQuestion.required ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            {activeQuestion.type === QuestionType.MULTIPLE_CHOICE && (
               <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Options</label>
                  <div className="space-y-2">
                    {activeQuestion.options?.map((opt, idx) => (
                      <div key={opt.id} className="flex gap-2">
                        <input 
                          value={opt.label}
                          onChange={(e) => {
                            const newOpts = [...(activeQuestion.options || [])];
                            newOpts[idx].label = e.target.value;
                            updateQuestion({ options: newOpts });
                          }}
                          className="flex-1 text-sm border border-slate-200 rounded px-2 py-1"
                        />
                        <button 
                          onClick={() => {
                             const newOpts = activeQuestion.options?.filter(o => o.id !== opt.id);
                             updateQuestion({ options: newOpts });
                          }}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => {
                        const newOpt = { id: Math.random().toString(), label: 'Option ' + ((activeQuestion.options?.length || 0) + 1) };
                        updateQuestion({ options: [...(activeQuestion.options || []), newOpt] });
                      }}
                      className="text-xs text-indigo-600 hover:underline"
                    >
                      + Add Option
                    </button>
                  </div>
               </div>
            )}

            <div className="pt-6 border-t border-slate-100">
               <button 
                 onClick={() => deleteQuestion(activeQuestion.id)}
                 className="w-full py-2 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
               >
                 <Trash2 className="w-4 h-4" /> Delete Question
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const PublicViewer = ({ form, onComplete, onExit }: { form: Form, onComplete: (answers: any) => void, onExit: () => void }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [direction, setDirection] = useState(1);

  const question = form.questions[currentIndex];
  const progress = ((currentIndex + 1) / form.questions.length) * 100;

  const handleAnswer = (val: any) => {
    setAnswers(prev => ({ ...prev, [question.id]: val }));
  };

  const next = () => {
    if (currentIndex < form.questions.length - 1) {
      setDirection(1);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150); // Small delay for visual feedback
    } else {
      onComplete(answers);
    }
  };

  // Auto-advance for multiple choice if not multiselect (assumed single select for simplicity here)
  const handleChoiceSelect = (optionLabel: string) => {
    handleAnswer(optionLabel);
    // Auto advance
    next();
  };

  // Key press listener for Enter
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && question.type !== QuestionType.MULTIPLE_CHOICE && answers[question.id]) {
        next();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [answers, currentIndex, question]);

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Header */}
      <div className="h-1 bg-slate-100 w-full">
        <div className="h-full bg-indigo-600 transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
      </div>
      <div className="p-6 flex justify-between items-center">
         <div className="text-sm font-bold text-slate-400">InstaShortlist AI</div>
         <button onClick={onExit} className="text-slate-400 hover:text-slate-800">
           <ArrowLeft className="w-6 h-6" />
         </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <div key={question.id} className="w-full max-w-3xl slide-in-up">
          <div className="flex items-start gap-4 mb-8">
            <span className="text-indigo-600 font-mono text-sm mt-1">{currentIndex + 1} <span className="text-slate-300">/</span> {form.questions.length}</span>
            <div className="flex-1">
              <h2 className="text-2xl md:text-4xl font-light text-slate-900 leading-tight mb-4">
                {question.title} <span className="text-red-400 text-lg align-top">{question.required && '*'}</span>
              </h2>
              {question.description && (
                <p className="text-lg text-slate-500 font-light mb-8">{question.description}</p>
              )}
            </div>
          </div>

          <div className="ml-0 md:ml-12 w-full max-w-xl">
             {/* INPUT RENDERERS */}
             {question.type === QuestionType.LONG_TEXT && (
               <div className="relative group">
                 <textarea 
                   autoFocus
                   rows={3}
                   className="w-full text-2xl md:text-3xl text-indigo-900 border-b border-slate-300 focus:border-indigo-600 bg-transparent focus:outline-none py-2 resize-none placeholder:text-slate-200 transition-colors"
                   placeholder="Type your answer..."
                   value={answers[question.id] || ''}
                   onChange={(e) => handleAnswer(e.target.value)}
                 />
                 <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 opacity-0 group-focus-within:opacity-100 transition-opacity">
                    <span className="bg-slate-100 px-2 py-1 rounded border border-slate-200 font-bold">Shift + Enter</span> to make a line break
                 </div>
               </div>
             )}

             {question.type === QuestionType.SHORT_TEXT && (
                <input 
                  autoFocus
                  className="w-full text-3xl md:text-4xl text-indigo-900 border-b border-slate-300 focus:border-indigo-600 bg-transparent focus:outline-none py-2 placeholder:text-slate-200 transition-colors"
                  placeholder="Type here..."
                  value={answers[question.id] || ''}
                  onChange={(e) => handleAnswer(e.target.value)}
                />
             )}

             {question.type === QuestionType.MULTIPLE_CHOICE && (
               <div className="flex flex-col gap-3">
                 {question.options?.map((opt, i) => (
                   <button
                    key={opt.id}
                    onClick={() => handleChoiceSelect(opt.label)}
                    className={`text-left px-6 py-4 rounded-lg border-2 text-lg font-medium transition-all hover:bg-indigo-50 hover:border-indigo-300 flex items-center gap-4 group ${
                      answers[question.id] === opt.label ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-slate-100 bg-slate-50 text-slate-700'
                    }`}
                   >
                     <span className={`w-6 h-6 flex items-center justify-center text-xs border border-slate-300 rounded text-slate-400 group-hover:border-indigo-400 group-hover:text-indigo-500 ${answers[question.id] === opt.label ? 'bg-indigo-600 text-white border-transparent' : ''}`}>
                       {String.fromCharCode(65 + i)}
                     </span>
                     {opt.label}
                   </button>
                 ))}
               </div>
             )}

             {question.type === QuestionType.RATING && (
                <div className="flex flex-wrap gap-2">
                   {[...Array(10)].map((_, i) => (
                     <button 
                       key={i}
                       onClick={() => { handleAnswer(i + 1); next(); }}
                       className={`w-12 h-12 md:w-16 md:h-16 rounded-lg text-xl font-medium border-2 transition-all hover:-translate-y-1 ${
                         answers[question.id] === i + 1 
                           ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' 
                           : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                       }`}
                     >
                       {i + 1}
                     </button>
                   ))}
                </div>
             )}

             {question.type === QuestionType.VOICE && (
                <div className="w-full">
                  <VoiceRecorder 
                    maxDuration={question.maxDuration} 
                    onRecordingComplete={(blob) => handleAnswer("Voice Recording (Blob)")}
                  />
                </div>
             )}

             {/* Navigation Buttons */}
             {question.type !== QuestionType.MULTIPLE_CHOICE && (
               <div className="mt-12 flex items-center gap-4">
                 <button 
                   onClick={next}
                   disabled={question.required && !answers[question.id]}
                   className={`px-8 py-4 rounded text-xl font-bold text-white transition-all ${
                      question.required && !answers[question.id] 
                        ? 'bg-slate-300 cursor-not-allowed' 
                        : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-105 shadow-xl shadow-indigo-200'
                   }`}
                 >
                   OK <span className="text-sm font-normal opacity-70 ml-2">✓</span>
                 </button>
                 {!question.required && !answers[question.id] && (
                    <button onClick={next} className="px-6 py-4 text-slate-400 font-medium hover:text-slate-600 text-sm">
                      Skip
                    </button>
                 )}
               </div>
             )}
          </div>
        </div>
      </div>
      
      {/* Footer Navigation Hints */}
      <div className="p-6 flex justify-end gap-2 text-xs font-mono text-slate-300">
         <span className="hidden md:inline bg-slate-100 px-2 py-1 rounded border border-slate-200">Enter ↵</span>
         <span className="hidden md:inline bg-slate-100 px-2 py-1 rounded border border-slate-200">Cmd + Enter</span>
      </div>
    </div>
  );
};

const InsightsView = ({ form }: { form: Form }) => {
  if (!form || form.responses.length === 0) {
     return (
       <div className="flex-1 flex flex-col items-center justify-center p-8 text-center h-full">
         <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
           <BarChart3 className="w-12 h-12 text-slate-300" />
         </div>
         <h3 className="text-xl font-bold text-slate-900">No responses yet</h3>
         <p className="text-slate-500 mt-2">Share your form to start collecting data.</p>
       </div>
     )
  }

  // Simple aggregation for charts
  const ratingQuestion = form.questions.find(q => q.type === QuestionType.RATING);
  const choiceQuestion = form.questions.find(q => q.type === QuestionType.MULTIPLE_CHOICE);

  const ratingData: {name: string, count: number}[] = ratingQuestion ? Array.from({length: 10}, (_, i) => ({
     name: (i + 1).toString(),
     count: form.responses.filter(r => Number(r.answers[ratingQuestion.id]) === i + 1).length
  })) : [];

  const choiceData: {name: string, fullLabel: string, count: number}[] = choiceQuestion && choiceQuestion.options ? choiceQuestion.options.map(opt => ({
    name: opt.label.split(' ')[0], // truncate for chart
    fullLabel: opt.label,
    count: form.responses.filter(r => r.answers[choiceQuestion.id] === opt.label).length
  })) : [];

  // Manual Text Analysis (Frequency)
  const calculateWordFrequency = (): { word: string; count: number }[] => {
    const textQuestions = form.questions.filter(q => q.type === QuestionType.LONG_TEXT || q.type === QuestionType.SHORT_TEXT);
    const allText: string[] = [];
    
    textQuestions.forEach(q => {
      form.responses.forEach(r => {
        if (typeof r.answers[q.id] === 'string') {
          allText.push(r.answers[q.id] as string);
        }
      });
    });

    const words: string[] = allText.join(' ').toLowerCase().match(/\b\w+\b/g) || [];
    const stopWords = new Set(['the', 'and', 'a', 'to', 'of', 'in', 'i', 'is', 'that', 'it', 'for', 'you', 'was', 'with', 'on', 'as', 'have', 'but', 'be', 'my', 'at', 'this']);
    const counts: Record<string, number> = {};

    words.forEach(w => {
      if (!stopWords.has(w) && w.length > 2) {
        counts[w] = (counts[w] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word, count]) => ({ word, count }));
  };

  const topKeywords = calculateWordFrequency();

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex items-end justify-between border-b border-slate-200 pb-6">
         <div>
            <h1 className="text-3xl font-bold text-slate-900">{form.title}</h1>
            <p className="text-slate-500 mt-1">Insights & Analytics</p>
         </div>
         <div className="text-right">
            <div className="text-3xl font-bold text-indigo-600">{form.responses.length}</div>
            <div className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total Responses</div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Rating Chart */}
        {ratingQuestion && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <h3 className="text-lg font-bold text-slate-800 mb-6">{ratingQuestion.title}</h3>
             <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={ratingData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                       {ratingData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={index > 6 ? '#4f46e5' : '#94a3b8'} />
                       ))}
                    </Bar>
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
        )}

        {/* Choice Chart */}
        {choiceQuestion && (
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <h3 className="text-lg font-bold text-slate-800 mb-6">{choiceQuestion.title}</h3>
             <div className="space-y-4">
                {choiceData.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                     <div className="flex justify-between text-sm">
                       <span className="font-medium text-slate-700">{item.fullLabel}</span>
                       <span className="text-slate-400">{item.count}</span>
                     </div>
                     <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-emerald-500 rounded-full transition-all duration-1000" 
                         style={{ width: `${(item.count / form.responses.length) * 100}%` }}
                       />
                     </div>
                  </div>
                ))}
             </div>
           </div>
        )}

        {/* Manual Analysis: Top Keywords */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <h3 className="text-lg font-bold text-slate-800 mb-6">Top Keywords (Manual Analysis)</h3>
           <div className="flex flex-wrap gap-2">
             {topKeywords.length > 0 ? topKeywords.map(({word, count}) => (
               <div key={word} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium flex items-center gap-2">
                 {word} <span className="w-5 h-5 rounded-full bg-white text-xs flex items-center justify-center text-indigo-900">{count}</span>
               </div>
             )) : (
               <p className="text-slate-400 text-sm">Not enough data for text analysis</p>
             )}
           </div>
        </div>

        {/* Recent Text Responses */}
        <div className="col-span-1 lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Recent Responses</h3>
          <div className="space-y-4">
             {form.responses.slice(0, 5).map(resp => (
                <div key={resp.id} className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                   <div className="text-xs text-slate-400 font-mono mb-2">{new Date(resp.date).toLocaleString()}</div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      {Object.entries(resp.answers).slice(0, 4).map(([qId, val]) => {
                         const q = form.questions.find(qu => qu.id === qId);
                         if (!q || q.type === QuestionType.VOICE) return null;
                         return (
                           <div key={qId}>
                             <span className="block text-slate-500 text-xs mb-1">{q.title}</span>
                             <span className="font-medium text-slate-800">{val}</span>
                           </div>
                         )
                      })}
                   </div>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

const App = () => {
  // Initialize state from localStorage if available to support new tab persistence
  const [forms, setForms] = useState<Form[]>(() => {
    try {
      const saved = localStorage.getItem('instaShortlist_forms');
      return saved ? JSON.parse(saved) : [INITIAL_FORM];
    } catch (e) {
      return [INITIAL_FORM];
    }
  });
  
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.DASHBOARD);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);

  // Persist forms to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('instaShortlist_forms', JSON.stringify(forms));
  }, [forms]);

  // Handle routing for shared links (e.g., opened in new tab)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const id = params.get('id');

    if (mode === 'viewer' && id) {
       const exists = forms.find(f => f.id === id);
       if (exists) {
           setSelectedFormId(id);
           setCurrentView(ViewMode.VIEWER);
       }
    }
  }, []); // Run once on mount. 'forms' dependency omitted as we rely on initial state or synchronous load.

  const activeForm = forms.find(f => f.id === selectedFormId);

  // Handlers
  const createNewForm = async (topic: string) => {
    try {
      const generatedQuestions = await generateQuestionsFromTopic(topic);
      const newForm: Form = {
        id: Math.random().toString(36).substr(2, 9),
        title: topic.charAt(0).toUpperCase() + topic.slice(1) + " Form",
        description: `Manually generated template about ${topic}`,
        createdAt: new Date().toISOString(),
        questions: generatedQuestions,
        responses: []
      };
      setForms([newForm, ...forms]);
      setSelectedFormId(newForm.id);
      setCurrentView(ViewMode.EDITOR);
    } catch (e) {
      alert("Failed to generate form. Please try again.");
    }
  };

  const updateForm = (updated: Form) => {
    setForms(forms.map(f => f.id === updated.id ? updated : f));
  };

  const handlePublish = (formId: string) => {
    const url = `${window.location.origin}${window.location.pathname}?mode=viewer&id=${formId}`;
    window.open(url, '_blank');
  };

  const handleFormSubmit = (answers: any) => {
    if (!selectedFormId) return;
    const response: FormResponse = {
      id: Math.random().toString(),
      date: new Date().toISOString(),
      answers
    };
    const updatedForm = { 
      ...activeForm!, 
      responses: [response, ...activeForm!.responses] 
    };
    updateForm(updatedForm);
    alert("Response saved! Returning to dashboard.");
    setCurrentView(ViewMode.DASHBOARD);
    
    // Clear URL params if we were in standalone viewer mode
    if (window.location.search.includes('mode=viewer')) {
       window.history.pushState({}, '', window.location.pathname);
    }
  };

  // Rendering
  if (currentView === ViewMode.VIEWER && activeForm) {
    return <PublicViewer form={activeForm} onComplete={handleFormSubmit} onExit={() => setCurrentView(ViewMode.EDITOR)} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col z-10">
        <div className="p-6">
           <div className="flex items-center gap-2 font-bold text-xl text-indigo-600 mb-8">
             <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
               <MessageSquare className="w-5 h-5" />
             </div>
             InstaShortlist
           </div>
           
           <nav className="space-y-1">
             <SidebarItem 
               icon={LayoutTemplate} 
               label="Forms" 
               active={currentView === ViewMode.DASHBOARD || currentView === ViewMode.EDITOR} 
               onClick={() => setCurrentView(ViewMode.DASHBOARD)} 
             />
             <SidebarItem 
               icon={BarChart3} 
               label="Insights" 
               active={currentView === ViewMode.INSIGHTS} 
               onClick={() => {
                 if (forms.length > 0 && !selectedFormId) setSelectedFormId(forms[0].id);
                 setCurrentView(ViewMode.INSIGHTS);
               }} 
             />
             {/*<SidebarItem 
               icon={Settings} 
               label="Settings" 
               active={false} 
               onClick={() => {}} 
             />*/}
           </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500 text-xs">AI</div>
             <div className="text-xs">
               <div className="font-bold text-slate-700">User Account</div>
               <div className="text-slate-400">Pro Plan</div>
             </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        {currentView === ViewMode.DASHBOARD && (
          <Dashboard 
            forms={forms} 
            onCreateNew={createNewForm}
            onOpenForm={(id) => { setSelectedFormId(id); setCurrentView(ViewMode.EDITOR); }}
          />
        )}
        
        {currentView === ViewMode.EDITOR && activeForm && (
           <FormEditor 
             form={activeForm} 
             onUpdate={updateForm} 
             onPreview={() => setCurrentView(ViewMode.VIEWER)} 
             onPublish={() => handlePublish(activeForm.id)}
           />
        )}

        {currentView === ViewMode.INSIGHTS && activeForm && (
           <InsightsView form={activeForm} />
        )}

        {/* Empty state for Insights if no form selected */}
        {currentView === ViewMode.INSIGHTS && !activeForm && (
           <div className="flex h-full items-center justify-center text-slate-400">Select a form to view insights</div>
        )}
      </main>
    </div>
  );
};

export default App;
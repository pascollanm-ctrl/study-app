
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Plus, 
  Stethoscope, 
  Calendar, 
  Search, 
  Activity, 
  Clock, 
  ChevronRight,
  ClipboardList,
  // Fix: Add missing AlertCircle import for dashboard summary icons
  AlertCircle
} from 'lucide-react';
import SubjectContainer from './components/SubjectContainer';
import NotificationSystem from './components/NotificationSystem';
import RecallPanel from './components/RecallPanel';
import { Subject, Topic, AppState, VIDAMBU_INTERVALS } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('vidambu_med_data');
    if (saved) return JSON.parse(saved);
    return { subjects: [], topics: [] };
  });

  const [newSubjectName, setNewSubjectName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'DUE_TODAY'>('ALL');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('vidambu_med_data', JSON.stringify(state));
  }, [state]);

  const addSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    const newSubject: Subject = {
      id: Math.random().toString(36).substr(2, 9),
      name: newSubjectName.trim()
    };
    setState(prev => ({
      ...prev,
      subjects: [...prev.subjects, newSubject]
    }));
    setNewSubjectName('');
  };

  const addTopic = (subjectId: string, name: string) => {
    const newTopic: Topic = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      subjectId,
      notes: '',
      marks: [false, false, false, false],
      markTimestamps: [null, null, null, null]
    };
    setState(prev => ({
      ...prev,
      topics: [...prev.topics, newTopic]
    }));
  };

  const toggleMark = (topicId: string, markIndex: number) => {
    setState(prev => ({
      ...prev,
      topics: prev.topics.map(t => {
        if (t.id === topicId) {
          const newMarks = [...t.marks] as [boolean, boolean, boolean, boolean];
          const newTimestamps = [...t.markTimestamps];
          
          newMarks[markIndex] = !newMarks[markIndex];
          newTimestamps[markIndex] = newMarks[markIndex] ? Date.now() : null;

          return { ...t, marks: newMarks, markTimestamps: newTimestamps };
        }
        return t;
      })
    }));
  };

  const updateNotes = (topicId: string, notes: string) => {
    setState(prev => ({
      ...prev,
      topics: prev.topics.map(t => t.id === topicId ? { ...t, notes } : t)
    }));
  };

  const deleteSubject = (id: string) => {
    if (window.confirm('Delete subject and all related topics?')) {
      setState(prev => ({
        subjects: prev.subjects.filter(s => s.id !== id),
        topics: prev.topics.filter(t => t.subjectId !== id)
      }));
    }
  };

  const deleteTopic = (id: string) => {
    setState(prev => ({
      ...prev,
      topics: prev.topics.filter(t => t.id !== id)
    }));
  };

  const isDueToday = (topic: Topic) => {
    const now = Date.now();
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    const endOfToday = new Date().setHours(23, 59, 59, 999);
    
    let nextDueDate: number | null = null;
    if (topic.marks[0] && !topic.marks[1] && topic.markTimestamps[0]) {
      nextDueDate = topic.markTimestamps[0] + VIDAMBU_INTERVALS[1];
    } else if (topic.marks[1] && !topic.marks[2] && topic.markTimestamps[1]) {
      nextDueDate = topic.markTimestamps[1] + VIDAMBU_INTERVALS[2];
    }

    return nextDueDate !== null && nextDueDate >= startOfToday && nextDueDate <= endOfToday;
  };

  const isOverdue = (topic: Topic) => {
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    let nextDueDate: number | null = null;
    if (topic.marks[0] && !topic.marks[1] && topic.markTimestamps[0]) {
      nextDueDate = topic.markTimestamps[0] + VIDAMBU_INTERVALS[1];
    } else if (topic.marks[1] && !topic.marks[2] && topic.markTimestamps[1]) {
      nextDueDate = topic.markTimestamps[1] + VIDAMBU_INTERVALS[2];
    }
    return nextDueDate !== null && nextDueDate < startOfToday;
  };

  const filteredTopics = state.topics.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterMode === 'ALL' || isDueToday(t);
    return matchesSearch && matchesFilter;
  });

  const displaySubjects = state.subjects.filter(s => 
    filteredTopics.some(t => t.subjectId === s.id) || (filterMode === 'ALL' && s.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const selectedTopic = state.topics.find(t => t.id === selectedTopicId) || null;

  const overdueCount = state.topics.filter(isOverdue).length;
  const dueTodayCount = state.topics.filter(isDueToday).length;

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header Nav */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-100">
              <Stethoscope size={22} />
            </div>
            <span className="font-black text-xl tracking-tight">MASTERY<span className="text-indigo-600">MED</span></span>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex items-center space-x-1 p-1 bg-slate-100 rounded-2xl">
              <button 
                onClick={() => setFilterMode('ALL')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${filterMode === 'ALL' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                All Subjects
              </button>
              <button 
                onClick={() => setFilterMode('DUE_TODAY')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${filterMode === 'DUE_TODAY' ? 'bg-white shadow-sm text-amber-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Review Today {dueTodayCount > 0 && `(${dueTodayCount})`}
              </button>
            </nav>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search topics..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-2xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 w-48 focus:w-64 transition-all"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Sidebar Stats */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-slate-900 text-white p-6 rounded-[2.5rem] shadow-2xl shadow-slate-200">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Dashboard Summary</h4>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300">Overdue Tasks</span>
                    <AlertCircle size={14} className="text-rose-500" />
                  </div>
                  <div className="text-3xl font-black">{overdueCount}</div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300">Due for Review</span>
                    <Clock size={14} className="text-amber-400" />
                  </div>
                  <div className="text-3xl font-black">{dueTodayCount}</div>
                </div>
                <div className="pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300">Total Progress</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-1000" 
                      style={{ width: `${state.topics.length ? (state.topics.filter(t => t.marks.every(m => m)).length / state.topics.length) * 100 : 0}%` }} 
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Quick Actions</h4>
              <button 
                onClick={() => document.getElementById('new-subject-input')?.focus()}
                className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <Plus size={18} className="text-indigo-600" />
                  <span className="text-xs font-bold text-slate-700">New Subject</span>
                </div>
                <ChevronRight size={14} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Main List */}
          <div className="lg:col-span-9">
            <div className="mb-10">
              <h2 className="text-3xl font-black tracking-tight mb-2">
                {filterMode === 'ALL' ? 'My Curriculum' : 'Daily Review Queue'}
              </h2>
              <p className="text-slate-500 font-medium">Sam Vidambu's Spaced Repetition Mastery</p>
            </div>

            {filterMode === 'ALL' && (
              <form onSubmit={addSubject} className="mb-10 group">
                <div className="flex items-center space-x-4 p-2 bg-white rounded-3xl border border-slate-100 shadow-sm group-focus-within:border-indigo-200 transition-all">
                  <input
                    id="new-subject-input"
                    type="text"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="E.g. Anatomy, Biochemistry, Clinical Nursing..."
                    className="flex-1 bg-transparent px-6 py-4 text-sm font-bold focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-slate-900 text-white px-8 py-4 rounded-[1.25rem] font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-200"
                  >
                    Create Subject
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {displaySubjects.map(subject => (
                <SubjectContainer
                  key={subject.id}
                  subject={subject}
                  topics={state.topics.filter(t => t.subjectId === subject.id && (filterMode === 'ALL' || isDueToday(t)))}
                  onAddTopic={addTopic}
                  onDeleteTopic={deleteTopic}
                  onDeleteSubject={deleteSubject}
                  onToggleMark={toggleMark}
                  onSelectTopic={(t) => setSelectedTopicId(t.id)}
                />
              ))}

              {displaySubjects.length === 0 && (
                <div className="text-center py-24 bg-white rounded-[3rem] border border-slate-100">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ClipboardList className="text-slate-300" size={32} />
                  </div>
                  <h3 className="text-xl font-black text-slate-800 mb-2">Nothing to see here</h3>
                  <p className="text-slate-400 font-medium text-sm px-10">
                    {filterMode === 'ALL' ? 'Start by adding your first subject to your curriculum.' : 'Excellent work! You have no reviews due today.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Overlays */}
      <NotificationSystem topics={state.topics} />
      <RecallPanel 
        topic={selectedTopic} 
        onClose={() => setSelectedTopicId(null)}
        onUpdateNotes={updateNotes}
      />
    </div>
  );
};

export default App;

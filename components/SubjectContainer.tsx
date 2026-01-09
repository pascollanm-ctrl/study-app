
import React, { useState } from 'react';
import { Plus, BookOpen, Trash2, ChevronDown, ChevronRight, GraduationCap } from 'lucide-react';
import TopicRow from './TopicRow';
import { Subject, Topic } from '../types';

interface SubjectContainerProps {
  subject: Subject;
  topics: Topic[];
  onAddTopic: (subjectId: string, name: string) => void;
  onDeleteTopic: (topicId: string) => void;
  onDeleteSubject: (subjectId: string) => void;
  onToggleMark: (topicId: string, markIndex: number) => void;
  onSelectTopic: (topic: Topic) => void;
}

const SubjectContainer: React.FC<SubjectContainerProps> = ({ 
  subject, 
  topics, 
  onAddTopic, 
  onDeleteTopic, 
  onDeleteSubject,
  onToggleMark,
  onSelectTopic
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [newTopicName, setNewTopicName] = useState('');

  const calculateProgress = () => {
    if (topics.length === 0) return 0;
    const totalPossibleMarks = topics.length * 4;
    const earnedMarks = topics.reduce((acc, t) => acc + t.marks.filter(m => m).length, 0);
    return Math.round((earnedMarks / totalPossibleMarks) * 100);
  };

  const progress = calculateProgress();

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    onAddTopic(subject.id, newTopicName);
    setNewTopicName('');
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 mb-8 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
            <div className={`p-3 rounded-2xl ${progress === 100 ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
              <GraduationCap size={24} />
            </div>
            <div>
              <h3 className="font-black text-slate-800 text-xl tracking-tight leading-tight uppercase">{subject.name}</h3>
              <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">{topics.length} Units Covered</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => onDeleteSubject(subject.id)}
              className="p-2 text-slate-300 hover:text-rose-600 transition-colors"
            >
              <Trash2 size={20} />
            </button>
            <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 text-slate-400 bg-slate-50 rounded-full">
              {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-slate-400">
            <span>Syllabus Mastery</span>
            <span className={progress === 100 ? 'text-emerald-500' : 'text-indigo-600'}>{progress}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${progress === 100 ? 'bg-emerald-500' : 'bg-indigo-600'}`} 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="p-6 bg-slate-50/50">
          <form onSubmit={handleAddTopic} className="mb-6 flex space-x-3">
            <input
              type="text"
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              placeholder="Add a new medical unit (e.g., Physiology of Heart)..."
              className="flex-1 px-5 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 text-sm font-medium transition-all"
            />
            <button
              type="submit"
              className="bg-slate-900 text-white px-6 py-3 rounded-2xl hover:bg-black transition-all flex items-center space-x-2 shadow-xl shadow-slate-200"
            >
              <Plus size={20} />
              <span className="font-bold">Add</span>
            </button>
          </form>

          <div className="space-y-1">
            {topics.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                <BookOpen className="mx-auto text-slate-200 mb-2" size={32} />
                <p className="text-slate-400 font-bold text-sm">No topics added to this subject yet.</p>
              </div>
            ) : (
              topics.map(topic => (
                <TopicRow 
                  key={topic.id} 
                  topic={topic} 
                  onToggleMark={onToggleMark}
                  onDelete={onDeleteTopic}
                  onSelect={onSelectTopic}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectContainer;

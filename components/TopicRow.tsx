
import React from 'react';
import { Calendar, Trash2, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Topic, TopicStatus, VIDAMBU_INTERVALS } from '../types';

interface TopicRowProps {
  topic: Topic;
  onToggleMark: (topicId: string, markIndex: number) => void;
  onDelete: (topicId: string) => void;
  onSelect: (topic: Topic) => void;
}

const TopicRow: React.FC<TopicRowProps> = ({ topic, onToggleMark, onDelete, onSelect }) => {
  const getStatus = (): { type: TopicStatus; label: string; color: string } => {
    if (topic.marks.every(m => m)) return { type: 'COMPLETED', label: 'Mastered', color: 'bg-emerald-500' };

    const now = Date.now();
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    const endOfToday = new Date().setHours(23, 59, 59, 999);

    // Logic: If Mark N is done, Mark N+1 is due after an interval.
    let nextDueDate: number | null = null;
    
    if (topic.marks[0] && !topic.marks[1] && topic.markTimestamps[0]) {
      nextDueDate = topic.markTimestamps[0] + VIDAMBU_INTERVALS[1];
    } else if (topic.marks[1] && !topic.marks[2] && topic.markTimestamps[1]) {
      nextDueDate = topic.markTimestamps[1] + VIDAMBU_INTERVALS[2];
    }

    if (nextDueDate) {
      if (nextDueDate < startOfToday) return { type: 'OVERDUE', label: 'Overdue', color: 'bg-rose-500' };
      if (nextDueDate >= startOfToday && nextDueDate <= endOfToday) return { type: 'DUE_TODAY', label: 'Due Today', color: 'bg-amber-400' };
    }

    return { type: 'IN_PROGRESS', label: 'In Progress', color: 'bg-indigo-400' };
  };

  const status = getStatus();

  return (
    <div className={`group flex flex-col sm:flex-row sm:items-center justify-between p-4 mb-3 border rounded-2xl transition-all shadow-sm bg-white hover:shadow-md ${status.type === 'OVERDUE' ? 'border-rose-200' : 'border-slate-100'}`}>
      <div className="flex items-center flex-1 min-w-0 mr-4 cursor-pointer" onClick={() => onSelect(topic)}>
        <div className={`w-3 h-3 rounded-full mr-4 shrink-0 ${status.color} animate-pulse`} />
        <div className="truncate">
          <h4 className={`font-bold text-sm truncate ${status.type === 'OVERDUE' ? 'text-rose-900' : 'text-slate-800'}`}>
            {topic.name}
          </h4>
          <div className="flex items-center space-x-2 mt-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{status.label}</span>
            {topic.notes && <span className="w-1 h-1 rounded-full bg-slate-300" />}
            {topic.notes && <span className="text-[10px] text-indigo-500 font-medium">Active Recall Added</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end mt-4 sm:mt-0 space-x-6">
        <div className="flex items-center space-x-1.5">
          {topic.marks.map((checked, idx) => (
            <button
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                onToggleMark(topic.id, idx);
              }}
              className={`
                w-10 h-10 rounded-xl border-2 flex flex-col items-center justify-center transition-all
                ${checked 
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' 
                  : 'bg-slate-50 border-slate-200 text-slate-300 hover:border-indigo-300 hover:bg-white'}
              `}
              title={idx === 3 ? 'Exam Ready' : `Repetition ${idx + 1}`}
            >
              <span className="text-[10px] font-black">{idx + 1}</span>
              {checked && <CheckCircle2 size={10} className="mt-0.5" />}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={(e) => { e.stopPropagation(); onSelect(topic); }}
            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
          >
            <ChevronRight size={20} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(topic.id); }}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopicRow;

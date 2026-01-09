
import React from 'react';
import { X, BrainCircuit, Save } from 'lucide-react';
import { Topic } from '../types';

interface RecallPanelProps {
  topic: Topic | null;
  onClose: () => void;
  onUpdateNotes: (topicId: string, notes: string) => void;
}

const RecallPanel: React.FC<RecallPanelProps> = ({ topic, onClose, onUpdateNotes }) => {
  if (!topic) return null;

  return (
    <div className={`fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-l border-slate-200 ${topic ? 'translate-x-0' : 'translate-x-full'}`}>
      <div className="flex flex-col h-full">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-50">
          <div className="flex items-center space-x-2">
            <BrainCircuit className="text-indigo-600" size={24} />
            <div>
              <h3 className="font-bold text-slate-800 leading-tight">Active Recall</h3>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider">Internalize & Write</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Topic: <span className="text-indigo-600 font-bold">{topic.name}</span>
          </label>
          <p className="text-xs text-slate-500 mb-6 italic">
            "Read it, internalize it, then write what you remember without looking back."
          </p>

          <textarea
            value={topic.notes}
            onChange={(e) => onUpdateNotes(topic.id, e.target.value)}
            className="w-full h-96 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-medium leading-relaxed bg-slate-50"
            placeholder="Type your summary here..."
          />
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100">
          <button
            onClick={onClose}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            <Save size={18} />
            <span>Close & Save Progress</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecallPanel;


import React, { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
// Fix: Import VIDAMBU_INTERVALS instead of missing REPETITION_THRESHOLD_MS member
import { Topic, VIDAMBU_INTERVALS } from '../types';

interface NotificationSystemProps {
  topics: Topic[];
}

const NotificationSystem: React.FC<NotificationSystemProps> = ({ topics }) => {
  const [overdueTopics, setOverdueTopics] = useState<Topic[]>([]);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const checkOverdue = () => {
      const now = Date.now();
      // Fix: Use markTimestamps[0] instead of non-existent checkbox1Timestamp
      // Fix: Use VIDAMBU_INTERVALS[1] (3 days / 72 hours) for the repetition threshold
      const overdue = topics.filter(t => 
        t.marks[0] && 
        !t.marks[1] && 
        t.markTimestamps[0] !== null && 
        (now - (t.markTimestamps[0] as number)) > VIDAMBU_INTERVALS[1]
      );
      setOverdueTopics(overdue);
      if (overdue.length > 0) setShowPopup(true);
    };

    checkOverdue();
    const interval = setInterval(checkOverdue, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [topics]);

  if (overdueTopics.length === 0 || !showPopup) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-bounce-in">
      <div className="bg-red-600 text-white p-4 rounded-xl shadow-2xl flex items-start space-x-3 max-w-sm border border-red-400">
        <div className="bg-red-500 p-2 rounded-lg">
          <AlertCircle size={20} />
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-sm">Review Reminders</h4>
          <p className="text-xs text-red-100 mt-1">
            {overdueTopics.length} topic(s) have passed the 72-hour repetition window.
          </p>
          <div className="mt-2 max-h-24 overflow-y-auto space-y-1">
            {overdueTopics.slice(0, 3).map(t => (
              <div key={t.id} className="text-[10px] bg-red-700/30 px-2 py-1 rounded truncate">
                • {t.name}
              </div>
            ))}
            {overdueTopics.length > 3 && <p className="text-[10px]">...and {overdueTopics.length - 3} more</p>}
          </div>
        </div>
        <button 
          onClick={() => setShowPopup(false)}
          className="text-red-200 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default NotificationSystem;

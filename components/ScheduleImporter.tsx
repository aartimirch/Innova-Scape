import React, { useState } from 'react';
import { parseScheduleText } from '../services/geminiService';
import { Cleaner, Site } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { FileText, Loader2, ArrowRight } from 'lucide-react';

interface ScheduleImporterProps {
  onImport: (cleaners: Cleaner[]) => void;
  existingCleaners: Cleaner[];
}

const ScheduleImporter: React.FC<ScheduleImporterProps> = ({ onImport, existingCleaners }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImport = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const result = await parseScheduleText(text);
      
      const newCleaners: Cleaner[] = result.staff.map((s: any) => ({
        id: uuidv4(),
        name: s.name,
        isAvailable: s.isAvailable,
        currentSite: s.assignedSite ? (s.assignedSite as Site) : undefined,
        assignedRooms: []
      }));

      // Merge logic could go here, but for now we just callback
      onImport(newCleaners);
      setText(''); // Clear
    } catch (e) {
      alert("Failed to parse schedule.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <div className="flex items-center space-x-3 mb-4">
        <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
          <FileText size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-800">Update Availability from Schedule</h3>
          <p className="text-xs text-gray-500">Paste text from your subcontractor PDF schedule.</p>
        </div>
      </div>
      
      <textarea
        className="w-full h-32 p-3 border border-gray-300 rounded-lg text-sm mb-4 focus:ring-2 focus:ring-purple-500 outline-none resize-none"
        placeholder="e.g. CleanTeam Alpha is available on Monday at Merivale. Jane Doe is off sick."
        value={text}
        onChange={e => setText(e.target.value)}
      />

      <button
        onClick={handleImport}
        disabled={loading || !text.trim()}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-medium flex justify-center items-center transition-all disabled:opacity-70"
      >
        {loading ? <Loader2 className="animate-spin mr-2" size={18} /> : <span className="flex items-center">Process Schedule <ArrowRight size={16} className="ml-2"/></span>}
      </button>
    </div>
  );
};

export default ScheduleImporter;

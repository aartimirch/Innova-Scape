import React, { useState, useRef } from 'react';
import { parseRoomImport, RoomImportInput } from '../services/geminiService';
import { Room, Site, RoomStatus, ImportResult } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight, 
  Loader2, 
  Image as ImageIcon, 
  Type as TextIcon, 
  UploadCloud,
  X
} from 'lucide-react';

interface RoomImporterProps {
  existingRooms: Room[];
  onImport: (newRooms: Room[]) => void;
  onCancel: () => void;
}

const RoomImporter: React.FC<RoomImporterProps> = ({ existingRooms, onImport, onCancel }) => {
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('image');
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewData, setPreviewData] = useState<ImportResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle Image Selection
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (activeTab === 'text' && !inputText.trim()) return;
    if (activeTab === 'image' && !selectedImage) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      let input: RoomImportInput;

      if (activeTab === 'text') {
        input = { type: 'text', content: inputText };
      } else {
        // Strip the data URL prefix to get raw base64
        const base64Data = selectedImage!.split(',')[1];
        const mimeType = selectedImage!.split(';')[0].split(':')[1];
        input = { type: 'image', mimeType, data: base64Data };
      }

      const result = await parseRoomImport(input);
      
      const processed: ImportResult[] = result.requests.map((req: any) => {
        // Normalization
        let site = Site.MERIVALE;
        if (req.site.toLowerCase().includes('south')) site = Site.SOUTH_BANK;
        if (req.site.toLowerCase().includes('tribune')) site = Site.TRIBUNE;

        // Check for duplicates
        const existing = existingRooms.find(
          r => r.number.toLowerCase() === req.roomNumber.toLowerCase() && r.site === site
        );

        return {
          room: {
            id: existing ? existing.id : uuidv4(),
            number: req.roomNumber,
            site: site,
            status: existing ? existing.status : RoomStatus.PENDING,
            lastUpdated: new Date().toISOString(),
          },
          isDuplicate: !!existing,
          existingStatus: existing?.status
        };
      });

      if (processed.length === 0) {
        setError("We couldn't find any rooms in that file. Please try a clearer image or text.");
      } else {
        setPreviewData(processed);
      }
    } catch (err) {
      setError("Something went wrong reading the file. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirmImport = () => {
    if (!previewData) return;
    const newRooms = previewData
      .filter(item => !item.isDuplicate)
      .map(item => item.room);
    
    onImport(newRooms);
  };

  // --- RESULT VIEW ---
  if (previewData) {
    const newRooms = previewData.filter(d => !d.isDuplicate);
    const duplicates = previewData.filter(d => d.isDuplicate);

    return (
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-8 animate-fade-in max-w-5xl mx-auto mt-6">
        <div className="flex items-center justify-between mb-8">
           <h3 className="text-2xl font-bold text-slate-800 flex items-center">
             <CheckCircle className="text-green-500 mr-3" size={32} /> 
             Scan Complete
           </h3>
           <button onClick={() => setPreviewData(null)} className="text-slate-400 hover:text-slate-600 font-medium">
             Start Over
           </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Column 1: New Rooms (GOOD) */}
          <div className="border border-green-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-green-50 p-4 border-b border-green-100 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-green-800 text-lg">New Rooms</h4>
                <p className="text-green-600 text-sm">Safe to add to your list</p>
              </div>
              <span className="bg-white text-green-700 font-bold px-3 py-1 rounded-full border border-green-200">
                {newRooms.length}
              </span>
            </div>
            <div className="bg-white p-4 max-h-[400px] overflow-y-auto">
              {newRooms.length === 0 ? (
                <p className="text-gray-400 text-center py-8 italic">No new rooms found.</p>
              ) : (
                <ul className="space-y-2">
                  {newRooms.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="font-bold text-slate-700 text-lg">{item.room.number}</span>
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wide bg-white px-2 py-1 rounded border">
                        {item.room.site}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Column 2: Duplicates (BAD) */}
          <div className="border border-orange-200 rounded-xl overflow-hidden shadow-sm opacity-80">
            <div className="bg-orange-50 p-4 border-b border-orange-100 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-orange-800 text-lg">Already on List</h4>
                <p className="text-orange-600 text-sm">These will be ignored</p>
              </div>
              <span className="bg-white text-orange-700 font-bold px-3 py-1 rounded-full border border-orange-200">
                {duplicates.length}
              </span>
            </div>
            <div className="bg-white p-4 max-h-[400px] overflow-y-auto">
              {duplicates.length === 0 ? (
                <p className="text-gray-400 text-center py-8 italic">No duplicates found.</p>
              ) : (
                <ul className="space-y-2">
                  {duplicates.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between p-3 bg-orange-50/50 rounded-lg border border-orange-100">
                      <div className="flex flex-col">
                         <span className="font-bold text-slate-600 strike-through decoration-slate-400">{item.room.number}</span>
                         <span className="text-xs text-orange-500 font-medium">Currently: {item.existingStatus}</span>
                      </div>
                      <span className="text-xs text-slate-400">{item.room.site}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

        </div>

        <div className="mt-8 flex justify-end">
          <button 
            onClick={handleConfirmImport}
            disabled={newRooms.length === 0}
            className={`px-8 py-4 rounded-xl text-white font-bold text-lg flex items-center shadow-lg transform transition-all hover:-translate-y-1 ${
              newRooms.length === 0 ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-xl'
            }`}
          >
            {newRooms.length === 0 ? 'Nothing to Add' : `Add ${newRooms.length} Rooms to Dashboard`}
            {newRooms.length > 0 && <ArrowRight size={24} className="ml-3" />}
          </button>
        </div>
      </div>
    );
  }

  // --- UPLOAD VIEW ---
  return (
    <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-8 animate-fade-in max-w-3xl mx-auto mt-6 relative">
      <button onClick={onCancel} className="absolute top-4 right-4 text-slate-300 hover:text-slate-500 p-2">
        <X size={24} />
      </button>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Import New Rooms</h2>
        <p className="text-slate-500 text-lg">How would you like to add the rooms?</p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center space-x-4 mb-8">
        <button
          onClick={() => setActiveTab('image')}
          className={`flex items-center px-6 py-3 rounded-full font-bold transition-all ${
            activeTab === 'image' 
              ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500 ring-offset-2' 
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ImageIcon size={20} className="mr-2" /> Upload Screenshot
        </button>
        <button
          onClick={() => setActiveTab('text')}
          className={`flex items-center px-6 py-3 rounded-full font-bold transition-all ${
            activeTab === 'text' 
              ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500 ring-offset-2' 
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <TextIcon size={20} className="mr-2" /> Paste Text
        </button>
      </div>

      {/* Input Area */}
      <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300 p-8 min-h-[300px] flex flex-col items-center justify-center transition-all hover:border-blue-400 hover:bg-slate-100">
        
        {activeTab === 'image' ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer w-full flex flex-col items-center"
          >
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImageUpload}
            />
            
            {selectedImage ? (
              <div className="relative group w-full max-w-md">
                <img src={selectedImage} alt="Preview" className="rounded-lg shadow-md max-h-64 mx-auto object-contain" />
                <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <p className="text-white font-bold flex items-center"><UploadCloud className="mr-2"/> Change Image</p>
                </div>
              </div>
            ) : (
              <>
                <div className="bg-white p-6 rounded-full shadow-sm mb-4 text-blue-500">
                  <UploadCloud size={48} />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">Tap to upload Screenshot</h3>
                <p className="text-slate-400">or drag and drop the image here</p>
              </>
            )}
          </div>
        ) : (
          <textarea
            className="w-full h-64 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none text-slate-700 text-lg"
            placeholder="Paste the email text here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-xl flex items-center font-medium border border-red-100">
          <AlertTriangle size={24} className="mr-3 shrink-0" />
          {error}
        </div>
      )}

      {/* Action Button */}
      <div className="mt-8">
        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing || (activeTab === 'text' && !inputText) || (activeTab === 'image' && !selectedImage)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-xl flex justify-center items-center shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl hover:-translate-y-0.5"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="animate-spin mr-3" size={24} />
              Scanning for Rooms...
            </>
          ) : (
            <>
              Find Rooms & Check Duplicates <ArrowRight size={24} className="ml-3" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default RoomImporter;
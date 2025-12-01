import React, { useState, useEffect } from 'react';
import { Cleaner, Room, RoomStatus } from '../types';
import { LogIn, LogOut, CheckCircle, Search, AlertTriangle, HardHat, Clock, Play, MapPin } from 'lucide-react';

interface CleanerPortalProps {
  cleaners: Cleaner[];
  rooms: Room[];
  onSignInOut: (cleanerId: string, isSignedIn: boolean) => void;
  onLogRoom: (cleanerId: string, roomNumber: string) => void; // "Finish"
  onStartRoom?: (cleanerId: string, roomNumber: string) => void; // New "Start"
}

const CleanerPortal: React.FC<CleanerPortalProps> = ({ cleaners, rooms, onSignInOut, onLogRoom, onStartRoom }) => {
  const [selectedCleanerId, setSelectedCleanerId] = useState<string>('');
  const [roomInput, setRoomInput] = useState('');
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const currentCleaner = cleaners.find(c => c.id === selectedCleanerId);
  
  // Filter rooms assigned to this cleaner
  const myAssignedRooms = currentCleaner 
    ? rooms.filter(r => r.assignedTo === currentCleaner.id && r.status !== RoomStatus.VERIFIED && r.status !== RoomStatus.CLEANED)
    : [];

  // Auto-clear messages
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const validateAndAction = (roomNum: string, action: 'start' | 'finish') => {
    if (!currentCleaner) return;

    const roomExists = rooms.find(r => r.number.toLowerCase() === roomNum.toLowerCase());
    
    if (!roomExists) {
        setMessage({ text: `Room ${roomNum} not found in system.`, type: 'error' });
        return;
    }

    if (action === 'start') {
       if (roomExists.status === RoomStatus.IN_PROGRESS && roomExists.assignedTo !== currentCleaner.id) {
         setMessage({ text: `Room ${roomNum} is already in progress by someone else.`, type: 'error' });
         return;
       }
       if (onStartRoom) onStartRoom(currentCleaner.id, roomExists.number);
       setMessage({ text: `Started Room ${roomExists.number}.`, type: 'success' });
    } 
    else if (action === 'finish') {
      if (roomExists.status === RoomStatus.VERIFIED || roomExists.status === RoomStatus.CLEANED) {
          setMessage({ text: `Room ${roomNum} is already marked as cleaned.`, type: 'error' });
          return;
      }
      onLogRoom(currentCleaner.id, roomExists.number);
      setMessage({ text: `Completed Room ${roomExists.number}!`, type: 'success' });
    }
    
    setRoomInput('');
  };

  if (!selectedCleanerId) {
    return (
      <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-lg border border-gray-200 text-center animate-fade-in">
        <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
          <HardHat size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Cleaner Portal</h2>
        <p className="text-gray-500 mb-6">Select your name to start your shift.</p>
        
        <div className="space-y-3">
          {cleaners.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCleanerId(c.id)}
              className="w-full p-4 text-left border rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all flex items-center justify-between group"
            >
              <span className="font-medium text-gray-700 group-hover:text-blue-700">{c.name}</span>
              {c.isSignedIn && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Active</span>}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-6 animate-fade-in pb-20">
      {/* Header Profile */}
      <div className="bg-slate-800 text-white p-6 rounded-t-xl shadow-lg flex justify-between items-center">
        <div>
           <h2 className="text-xl font-bold">{currentCleaner?.name}</h2>
           <p className="text-slate-400 text-sm flex items-center mt-1">
             <div className={`w-2 h-2 rounded-full mr-2 ${currentCleaner?.isSignedIn ? 'bg-green-500' : 'bg-red-500'}`}></div>
             {currentCleaner?.isSignedIn ? 'SIGNED IN' : 'SIGNED OUT'}
           </p>
        </div>
        <button 
          onClick={() => setSelectedCleanerId('')}
          className="text-xs text-slate-400 hover:text-white underline"
        >
          Change User
        </button>
      </div>

      <div className="bg-white p-6 rounded-b-xl shadow-lg border-x border-b border-gray-200 space-y-6">
        
        {/* Sign In / Out Controls */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => onSignInOut(currentCleaner!.id, true)}
            disabled={currentCleaner?.isSignedIn}
            className={`p-4 rounded-xl flex flex-col items-center justify-center space-y-2 transition-all ${
               currentCleaner?.isSignedIn 
               ? 'bg-gray-50 text-gray-300 cursor-not-allowed border border-gray-100' 
               : 'bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg'
            }`}
          >
            <Clock size={24} />
            <span className="font-bold">Start Shift</span>
          </button>

          <button
             onClick={() => onSignInOut(currentCleaner!.id, false)}
             disabled={!currentCleaner?.isSignedIn}
             className={`p-4 rounded-xl flex flex-col items-center justify-center space-y-2 transition-all ${
                !currentCleaner?.isSignedIn 
                ? 'bg-gray-50 text-gray-300 cursor-not-allowed border border-gray-100' 
                : 'bg-red-500 hover:bg-red-600 text-white shadow-md hover:shadow-lg'
             }`}
          >
            <LogOut size={24} />
            <span className="font-bold">End Shift</span>
          </button>
        </div>

        {/* Global Message Alert */}
        {message && (
          <div className={`p-4 rounded-lg text-sm font-bold flex items-center animate-bounce-short shadow-sm ${
             message.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success' ? <CheckCircle size={20} className="mr-3"/> : <AlertTriangle size={20} className="mr-3"/>}
            {message.text}
          </div>
        )}

        {currentCleaner?.isSignedIn ? (
          <>
             {/* My Assignments List */}
             {myAssignedRooms.length > 0 && (
               <div className="space-y-3">
                 <h3 className="font-bold text-gray-800 flex items-center border-b border-gray-100 pb-2">
                    <ClipboardList size={20} className="mr-2 text-blue-500"/> 
                    My Assignments ({myAssignedRooms.length})
                 </h3>
                 <div className="max-h-60 overflow-y-auto space-y-2">
                   {myAssignedRooms.map(room => (
                     <div key={room.id} className="p-3 border rounded-lg flex justify-between items-center hover:bg-slate-50 transition">
                       <div>
                         <span className="font-bold text-lg text-slate-800">{room.number}</span>
                         <span className="text-xs block text-slate-500 flex items-center"><MapPin size={10} className="mr-1"/> {room.site}</span>
                       </div>
                       <div className="flex space-x-2">
                         {room.status === RoomStatus.IN_PROGRESS ? (
                           <button 
                             onClick={() => validateAndAction(room.number, 'finish')}
                             className="bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-bold hover:bg-green-700 flex items-center"
                           >
                             <CheckCircle size={16} className="mr-1"/> Finish
                           </button>
                         ) : (
                           <button 
                             onClick={() => validateAndAction(room.number, 'start')}
                             className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 flex items-center"
                           >
                             <Play size={16} className="mr-1"/> Start
                           </button>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             )}

             {/* Manual Entry */}
             <div className="space-y-3 pt-4 border-t border-gray-100">
               <h3 className="font-bold text-gray-800 flex items-center">
                  <Play size={20} className="mr-2 text-indigo-500"/> 
                  Manual Room Entry
               </h3>
               <p className="text-xs text-gray-500">Working on a room not in your list? Enter it below.</p>
               
               <div className="flex gap-2">
                 <input 
                   type="text" 
                   className="flex-1 p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-indigo-500 outline-none uppercase tracking-widest font-mono"
                   placeholder="ROOM #"
                   value={roomInput}
                   onChange={(e) => setRoomInput(e.target.value)}
                 />
                 <button 
                   onClick={() => validateAndAction(roomInput, 'start')}
                   disabled={!roomInput.trim()}
                   className="bg-indigo-100 text-indigo-700 px-3 rounded-lg font-bold hover:bg-indigo-200 transition"
                 >
                   Start
                 </button>
                 <button 
                   onClick={() => validateAndAction(roomInput, 'finish')}
                   disabled={!roomInput.trim()}
                   className="bg-green-600 text-white px-4 rounded-lg font-bold hover:bg-green-700 transition"
                 >
                   Finish
                 </button>
               </div>
             </div>
          </>
        ) : (
           <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-100 flex flex-col items-center text-center">
             <AlertTriangle className="text-yellow-600 mb-2" size={32}/>
             <p className="text-yellow-800 font-bold">Shift Paused</p>
             <p className="text-yellow-700 text-sm mt-1">You must start your shift to view assignments or log rooms.</p>
           </div>
        )}

        {/* History Footer */}
        <div className="pt-4 border-t border-gray-100">
           <h4 className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Completed Today</h4>
           <div className="bg-slate-50 rounded-lg p-2 max-h-40 overflow-y-auto">
              {rooms.filter(r => r.cleanedBy === currentCleaner?.id).length === 0 ? (
                  <p className="text-gray-400 text-xs text-center py-2">No rooms logged yet today.</p>
              ) : (
                  <ul className="space-y-2">
                      {rooms.filter(r => r.cleanedBy === currentCleaner?.id).map(r => (
                          <li key={r.id} className="text-sm flex justify-between items-center px-3 py-2 bg-white rounded border border-gray-200 shadow-sm">
                              <span className="font-bold text-slate-700">Room {r.number}</span>
                              <span className="text-green-600 text-xs font-medium flex items-center">
                                <CheckCircle size={12} className="mr-1"/>
                                {r.cleanedAt ? new Date(r.cleanedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Done'}
                              </span>
                          </li>
                      ))}
                  </ul>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};

// Helper for icons
import { ClipboardList } from 'lucide-react';

export default CleanerPortal;
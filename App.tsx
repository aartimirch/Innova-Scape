import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import RoomList from './components/RoomList';
import RoomImporter from './components/RoomImporter';
import ScheduleImporter from './components/ScheduleImporter';
import CleanerPortal from './components/CleanerPortal';
import { Room, Cleaner, RoomStatus } from './types';
import { getRooms, saveRooms, getCleaners, saveCleaners } from './services/storage';
import { User, CalendarCheck } from 'lucide-react';

const App: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [cleaners, setCleaners] = useState<Cleaner[]>([]);
  const [showImport, setShowImport] = useState(false);

  useEffect(() => {
    // Load initial data
    setRooms(getRooms());
    setCleaners(getCleaners());
  }, []);

  useEffect(() => {
    // Persist changes
    saveRooms(rooms);
  }, [rooms]);

  useEffect(() => {
    saveCleaners(cleaners);
  }, [cleaners]);

  const handleRoomImport = (newRooms: Room[]) => {
    setRooms(prev => [...prev, ...newRooms]);
    setShowImport(false);
  };

  const handleScheduleImport = (importedCleaners: Cleaner[]) => {
    const updatedCleaners = [...cleaners];
    
    importedCleaners.forEach(imp => {
      const idx = updatedCleaners.findIndex(c => c.name.toLowerCase() === imp.name.toLowerCase());
      if (idx >= 0) {
        updatedCleaners[idx].isAvailable = imp.isAvailable;
        if (imp.currentSite) updatedCleaners[idx].currentSite = imp.currentSite;
      } else {
        updatedCleaners.push(imp);
      }
    });
    
    setCleaners(updatedCleaners);
  };

  const updateRoomStatus = (id: string, status: RoomStatus) => {
    setRooms(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };

  const assignCleaner = (roomId: string, cleanerId: string) => {
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, assignedTo: cleanerId, status: r.status === RoomStatus.PENDING ? RoomStatus.ASSIGNED : r.status } : r));
  };

  const deleteRoom = (id: string) => {
    if (confirm('Are you sure you want to remove this room?')) {
      setRooms(prev => prev.filter(r => r.id !== id));
    }
  };

  // Cleaner Portal Logic
  const handleCleanerSignInOut = (cleanerId: string, isSignedIn: boolean) => {
    setCleaners(prev => prev.map(c => 
      c.id === cleanerId 
        ? { ...c, isSignedIn, lastSignIn: isSignedIn ? new Date().toISOString() : c.lastSignIn } 
        : c
    ));
  };

  const handleStartRoom = (cleanerId: string, roomNumber: string) => {
    setRooms(prev => prev.map(r => {
      if (r.number.toLowerCase() === roomNumber.toLowerCase()) {
        return {
          ...r,
          status: RoomStatus.IN_PROGRESS,
          assignedTo: cleanerId 
        };
      }
      return r;
    }));
  };

  const handleLogRoomCompletion = (cleanerId: string, roomNumber: string) => {
    setRooms(prev => prev.map(r => {
      // Find matching room (case insensitive)
      if (r.number.toLowerCase() === roomNumber.toLowerCase()) {
        return {
          ...r,
          status: RoomStatus.CLEANED, // "Awaiting Supervisor Confirmation"
          cleanedBy: cleanerId,
          cleanedAt: new Date().toISOString(),
          // If it wasn't assigned to this person, we re-assign it to reflect reality
          assignedTo: cleanerId 
        };
      }
      return r;
    }));
  };

  return (
    <HashRouter>
      <div className="flex bg-gray-50 min-h-screen">
        <Sidebar />
        
        <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard rooms={rooms} cleaners={cleaners} />} />
              <Route path="/rooms" element={
                <>
                  {showImport ? (
                    <RoomImporter 
                      existingRooms={rooms} 
                      onImport={handleRoomImport} 
                      onCancel={() => setShowImport(false)} 
                    />
                  ) : (
                    <RoomList 
                      rooms={rooms} 
                      cleaners={cleaners} 
                      onUpdateStatus={updateRoomStatus} 
                      onAssignCleaner={assignCleaner}
                      onDelete={deleteRoom}
                      onOpenImport={() => setShowImport(true)}
                    />
                  )}
                </>
              } />
              <Route path="/schedule" element={
                <div className="space-y-6 animate-fade-in">
                  <header>
                    <h2 className="text-3xl font-bold text-gray-800">Cleaner Schedule</h2>
                    <p className="text-gray-500">Manage subcontractor availability.</p>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                       <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                         <div className="p-4 border-b border-gray-200 bg-slate-50 font-medium text-slate-700 flex justify-between items-center">
                            <span>Roster</span>
                            <span className="text-xs font-normal bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{cleaners.length} Subcontractors</span>
                         </div>
                         <div className="divide-y divide-gray-100">
                           {cleaners.map(cleaner => (
                             <div key={cleaner.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
                               <div className="flex items-center space-x-3">
                                  <div className={`p-2 rounded-full ${cleaner.isSignedIn ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                    <User size={20} />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-800">{cleaner.name}</p>
                                    <p className="text-xs text-gray-500">
                                      {cleaner.isSignedIn 
                                        ? 'Currently Signed In' 
                                        : cleaner.isAvailable ? 'Available but Offline' : 'Unavailable'}
                                    </p>
                                  </div>
                               </div>
                               <div className="flex items-center space-x-4">
                                  <span className={`px-2 py-1 rounded text-xs font-bold ${cleaner.isAvailable ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                    {cleaner.isAvailable ? 'ROSTERED' : 'OFF'}
                                  </span>
                                  <button 
                                    onClick={() => {
                                       setCleaners(prev => prev.map(c => c.id === cleaner.id ? {...c, isAvailable: !c.isAvailable} : c))
                                    }}
                                    className="text-gray-400 hover:text-blue-600"
                                    title="Toggle Roster Availability"
                                  >
                                    <CalendarCheck size={18}/>
                                  </button>
                               </div>
                             </div>
                           ))}
                           {cleaners.length === 0 && (
                             <div className="p-8 text-center text-gray-400">No cleaners found. Import schedule.</div>
                           )}
                         </div>
                       </div>
                    </div>
                    <div>
                      <ScheduleImporter onImport={handleScheduleImport} existingCleaners={cleaners} />
                    </div>
                  </div>
                </div>
              } />
              <Route path="/cleaner-portal" element={
                <CleanerPortal 
                   cleaners={cleaners} 
                   rooms={rooms}
                   onSignInOut={handleCleanerSignInOut}
                   onLogRoom={handleLogRoomCompletion}
                   onStartRoom={handleStartRoom}
                />
              } />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;
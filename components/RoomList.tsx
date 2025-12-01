import React, { useState } from 'react';
import { Room, RoomStatus, Site, Cleaner } from '../types';
import { Search, Filter, Mail, Trash2, CheckSquare, ImagePlus } from 'lucide-react';

interface RoomListProps {
  rooms: Room[];
  cleaners: Cleaner[];
  onUpdateStatus: (id: string, status: RoomStatus) => void;
  onAssignCleaner: (id: string, cleanerId: string) => void;
  onDelete: (id: string) => void;
  onOpenImport: () => void;
}

const RoomList: React.FC<RoomListProps> = ({ rooms, cleaners, onUpdateStatus, onAssignCleaner, onDelete, onOpenImport }) => {
  const [filterSite, setFilterSite] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filteredRooms = rooms.filter(room => {
    const matchesSite = filterSite === 'All' || room.site === filterSite;
    const matchesStatus = filterStatus === 'All' || room.status === filterStatus;
    const matchesSearch = room.number.toLowerCase().includes(search.toLowerCase());
    return matchesSite && matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: RoomStatus) => {
    switch (status) {
      case RoomStatus.PENDING: return 'bg-gray-100 text-gray-600';
      case RoomStatus.ASSIGNED: return 'bg-blue-100 text-blue-600';
      case RoomStatus.IN_PROGRESS: return 'bg-yellow-100 text-yellow-700';
      case RoomStatus.CLEANED: return 'bg-indigo-100 text-indigo-700';
      case RoomStatus.VERIFIED: return 'bg-green-100 text-green-700 border border-green-200';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Room Management</h2>
          <p className="text-gray-500">Track and assign pending cleaning tasks.</p>
        </div>
        <button 
          onClick={onOpenImport}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center shadow-md transition-all font-medium text-lg"
        >
          <ImagePlus size={20} className="mr-2" /> Import Rooms (Text / Screenshot)
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search room number..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <select 
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            value={filterSite}
            onChange={(e) => setFilterSite(e.target.value)}
          >
            <option value="All">All Sites</option>
            {Object.values(Site).map(site => <option key={site} value={site}>{site}</option>)}
          </select>

          <select 
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {Object.values(RoomStatus).map(status => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-gray-200 text-gray-500 text-sm uppercase tracking-wider">
              <th className="px-6 py-4 font-medium">Room</th>
              <th className="px-6 py-4 font-medium">Site</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Assigned To</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredRooms.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                  No rooms found matching your criteria.
                </td>
              </tr>
            ) : (
              filteredRooms.map((room) => (
                <tr key={room.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-gray-800">{room.number}</td>
                  <td className="px-6 py-4 text-gray-600">{room.site}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(room.status)}`}>
                      {room.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select 
                      className="text-sm border-gray-200 rounded p-1 bg-transparent hover:bg-white focus:ring-1 focus:ring-blue-500 cursor-pointer"
                      value={room.assignedTo || ''}
                      onChange={(e) => onAssignCleaner(room.id, e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {cleaners.map(c => (
                        <option key={c.id} value={c.id}>{c.name} {c.isAvailable ? '' : '(Away)'}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    {room.status !== RoomStatus.VERIFIED && (
                      <button 
                        onClick={() => {
                          const nextStatus = 
                            room.status === RoomStatus.PENDING ? RoomStatus.ASSIGNED :
                            room.status === RoomStatus.ASSIGNED ? RoomStatus.IN_PROGRESS :
                            room.status === RoomStatus.IN_PROGRESS ? RoomStatus.CLEANED :
                            RoomStatus.VERIFIED;
                          onUpdateStatus(room.id, nextStatus);
                        }}
                        className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition"
                        title="Advance Status"
                      >
                        <CheckSquare size={18} />
                      </button>
                    )}
                    <button 
                      onClick={() => onDelete(room.id)}
                      className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RoomList;
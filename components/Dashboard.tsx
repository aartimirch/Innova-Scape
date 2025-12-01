import React from 'react';
import { Room, RoomStatus, Cleaner } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { CheckCircle2, Clock, Users, ClipboardList, HardHat, AlertCircle, PlayCircle } from 'lucide-react';

interface DashboardProps {
  rooms: Room[];
  cleaners: Cleaner[];
}

const COLORS = ['#94a3b8', '#3b82f6', '#eab308', '#8b5cf6', '#22c55e'];

const Dashboard: React.FC<DashboardProps> = ({ rooms, cleaners }) => {
  const totalTarget = 1500;
  
  // Specific Categories requested by user
  const awaitingAssignment = rooms.filter(r => r.status === RoomStatus.PENDING).length;
  const assignedNotStarted = rooms.filter(r => r.status === RoomStatus.ASSIGNED).length;
  const inProgress = rooms.filter(r => r.status === RoomStatus.IN_PROGRESS).length;
  const awaitingSupervisor = rooms.filter(r => r.status === RoomStatus.CLEANED).length;
  const completed = rooms.filter(r => r.status === RoomStatus.VERIFIED).length;
  
  const currentTotal = rooms.length;
  const progressPercentage = Math.round((completed / totalTarget) * 100);

  // Status Distribution Data for Chart
  const statusData = [
    { name: 'Pending', value: awaitingAssignment },
    { name: 'Assigned', value: assignedNotStarted },
    { name: 'In Progress', value: inProgress },
    { name: 'Review', value: awaitingSupervisor },
    { name: 'Done', value: completed },
  ].filter(d => d.value > 0);

  // Active Cleaners
  const activeCleaners = cleaners.filter(c => c.isSignedIn);

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Overview</h2>
          <p className="text-gray-500 mt-2">Real-time status of 1,500 room contract.</p>
        </div>
        <div className="text-right hidden md:block">
           <p className="text-sm font-medium text-gray-500">Contract Completion</p>
           <p className="text-3xl font-bold text-blue-600">{progressPercentage}%</p>
        </div>
      </header>

      {/* Main Status Grid - 5 Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Awaiting Assignment */}
        <div className="bg-white p-4 rounded-xl shadow-sm border-t-4 border-gray-400 flex flex-col justify-between h-36 relative overflow-hidden">
          <div className="flex justify-between items-start z-10">
            <h3 className="text-gray-500 text-sm font-bold uppercase tracking-wider">Awaiting Assignment</h3>
            <ClipboardList className="text-gray-400" size={20} />
          </div>
          <p className="text-4xl font-bold text-gray-700 z-10">{awaitingAssignment}</p>
          <div className="absolute -bottom-4 -right-4 text-gray-100 transform rotate-12">
            <ClipboardList size={80} />
          </div>
        </div>

        {/* Card 2: Assigned - Not Started */}
        <div className="bg-white p-4 rounded-xl shadow-sm border-t-4 border-blue-500 flex flex-col justify-between h-36 relative overflow-hidden">
          <div className="flex justify-between items-start z-10">
            <h3 className="text-blue-600 text-sm font-bold uppercase tracking-wider">Assigned - Not Started</h3>
            <Users className="text-blue-500" size={20} />
          </div>
          <p className="text-4xl font-bold text-gray-700 z-10">{assignedNotStarted}</p>
          <div className="absolute -bottom-4 -right-4 text-blue-50 transform rotate-12">
            <Users size={80} />
          </div>
        </div>

        {/* Card 3: In Progress */}
        <div className="bg-white p-4 rounded-xl shadow-sm border-t-4 border-yellow-500 flex flex-col justify-between h-36 relative overflow-hidden">
          <div className="flex justify-between items-start z-10">
            <h3 className="text-yellow-600 text-sm font-bold uppercase tracking-wider">In Progress</h3>
            <PlayCircle className="text-yellow-500" size={20} />
          </div>
          <p className="text-4xl font-bold text-gray-700 z-10">{inProgress}</p>
          <div className="absolute -bottom-4 -right-4 text-yellow-50 transform rotate-12">
            <PlayCircle size={80} />
          </div>
        </div>

        {/* Card 4: Awaiting Supervisor Confirmation */}
        <div className="bg-white p-4 rounded-xl shadow-sm border-t-4 border-purple-500 flex flex-col justify-between h-36 relative overflow-hidden">
          <div className="flex justify-between items-start z-10">
            <h3 className="text-purple-600 text-sm font-bold uppercase tracking-wider">Awaiting Supervisor Confirmation</h3>
            <AlertCircle className="text-purple-500" size={20} />
          </div>
          <p className="text-4xl font-bold text-gray-700 z-10">{awaitingSupervisor}</p>
          <div className="absolute -bottom-4 -right-4 text-purple-50 transform rotate-12">
            <AlertCircle size={80} />
          </div>
        </div>

        {/* Card 5: Completed */}
        <div className="bg-white p-4 rounded-xl shadow-sm border-t-4 border-green-500 flex flex-col justify-between h-36 relative overflow-hidden">
          <div className="flex justify-between items-start z-10">
            <h3 className="text-green-600 text-sm font-bold uppercase tracking-wider">Completed</h3>
            <CheckCircle2 className="text-green-500" size={20} />
          </div>
          <p className="text-4xl font-bold text-gray-700 z-10">{completed}</p>
          <div className="absolute -bottom-4 -right-4 text-green-50 transform rotate-12">
            <CheckCircle2 size={80} />
          </div>
        </div>
      </div>

      {/* Middle Section: Live Cleaners & Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Live Cleaner Status */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-1">
          <div className="flex items-center space-x-2 mb-6">
            <div className="relative">
              <HardHat className="text-indigo-600" size={24} />
              {activeCleaners.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
              )}
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Live Cleaner Status</h3>
          </div>

          <div className="space-y-4 max-h-[300px] overflow-y-auto">
            {activeCleaners.length === 0 ? (
              <p className="text-gray-400 text-sm italic">No cleaners are currently signed in.</p>
            ) : (
              activeCleaners.map(c => {
                const activeRoom = rooms.find(r => r.assignedTo === c.id && r.status === RoomStatus.IN_PROGRESS);
                return (
                  <div key={c.id} className="flex flex-col p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                    <div className="flex justify-between items-center mb-1">
                      <p className="font-semibold text-gray-800 text-sm">{c.name}</p>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase">Working</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <p className="text-xs text-indigo-600">
                         {c.lastSignIn ? `In at ${new Date(c.lastSignIn).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : 'Online'}
                       </p>
                       {activeRoom && (
                         <span className="text-xs font-medium text-orange-600 flex items-center bg-orange-50 px-2 py-0.5 rounded">
                           <PlayCircle size={10} className="mr-1"/> Room {activeRoom.number}
                         </span>
                       )}
                    </div>
                  </div>
                );
              })
            )}
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Available (Offline)</h4>
              <div className="space-y-2">
                {cleaners.filter(c => c.isAvailable && !c.isSignedIn).map(c => (
                  <div key={c.id} className="flex items-center text-sm text-gray-600">
                    <div className="w-2 h-2 rounded-full bg-gray-300 mr-2"></div>
                    {c.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Contract Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
import { useState } from 'react';
import { BarChart3, TrendingUp, Clock, Download, Calendar, Users } from 'lucide-react';

interface ReportsProps {
  accessToken: string;
}

export function Reports({ accessToken }: ReportsProps) {
  const [dateRange, setDateRange] = useState('week');
  const [serviceType, setServiceType] = useState('all');
  const [staff, setStaff] = useState('all');

  const stats = {
    avgTurnaroundTime: 12.5,
    totalRequests: 342,
    completedRequests: 298,
    avgWaitTime: 8.3,
    slaCompliance: 87,
  };

  const serviceData = [
    { service: 'Document Request', count: 145, avgTime: 10 },
    { service: 'Enrollment Inquiry', count: 89, avgTime: 15 },
    { service: 'Academic Consultation', count: 65, avgTime: 20 },
    { service: 'ID Replacement', count: 43, avgTime: 8 },
  ];

  const turnaroundData = [
    { day: 'Mon', time: 11 },
    { day: 'Tue', time: 13 },
    { day: 'Wed', time: 12 },
    { day: 'Thu', time: 14 },
    { day: 'Fri', time: 11 },
  ];

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Service Performance Reports</h2>
          <p className="text-gray-600 mt-1">
            ITIL 4 aligned analytics and performance monitoring
          </p>
          <p className="text-sm text-gray-500 mt-1">TRAIL Service Request Management System</p>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent text-sm"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent text-sm"
            >
              <option value="all">All Services</option>
              <option value="document">Document Request</option>
              <option value="enrollment">Enrollment Inquiry</option>
              <option value="academic">Academic Consultation</option>
              <option value="id">ID Replacement</option>
              <option value="transcript">Transcript Request</option>
            </select>
            <select
              value={staff}
              onChange={(e) => setStaff(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent text-sm"
            >
              <option value="all">All Staff</option>
              <option value="maria">Maria Santos</option>
              <option value="juan">Juan Dela Cruz</option>
              <option value="pedro">Pedro Garcia</option>
              <option value="ana">Ana Lopez</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-2 rounded-lg transition-colors text-sm">
              <Download className="w-4 h-4" />
              Export PDF
            </button>
            <button className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors text-sm">
              <Download className="w-4 h-4" />
              Export Excel
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.avgTurnaroundTime}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Avg. Turnaround (min)</h3>
          <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
            <TrendingUp className="w-4 h-4" />
            <span>{stats.slaCompliance}% within SLA</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.totalRequests}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Total Requests</h3>
          <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
            <TrendingUp className="w-4 h-4" />
            <span>8% increase</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.completedRequests}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Completed Requests</h3>
          <div className="text-sm text-gray-500 mt-2">
            {((stats.completedRequests / stats.totalRequests) * 100).toFixed(1)}% completion rate
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.avgWaitTime}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Avg. Wait Time (min)</h3>
          <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
            <TrendingUp className="w-4 h-4" />
            <span>15% improved</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-900">Turnaround Time Trends</h3>
          </div>

          <div className="space-y-4">
            {turnaroundData.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-700 font-medium">{item.day}</span>
                  <span className="text-gray-900 font-semibold">{item.time} min</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-[#8B0000] h-3 rounded-full transition-all"
                    style={{ width: `${(item.time / 20) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Best Performance:</span>
              <span className="font-semibold text-green-600">Monday (11 min)</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-900">Service Demand Analytics</h3>
          </div>

          <div className="space-y-4">
            {serviceData.map((item, index) => (
              <div key={index} className="border-b border-gray-100 pb-4 last:border-0">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.service}</h4>
                    <p className="text-sm text-gray-600">Avg. {item.avgTime} min turnaround</p>
                  </div>
                  <span className="text-lg font-bold text-[#8B0000]">{item.count}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(item.count / 150) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-900">Recent Activity Log</h3>
          </div>
          <button className="text-sm text-[#8B0000] hover:text-[#A00000] font-medium">
            View All
          </button>
        </div>

        <div className="space-y-3">
          {[
            {
              time: '10 min ago',
              event: 'Document Request completed',
              user: 'Maria Santos',
              duration: '8 min',
            },
            {
              time: '25 min ago',
              event: 'Enrollment Inquiry completed',
              user: 'Juan Dela Cruz',
              duration: '12 min',
            },
            {
              time: '45 min ago',
              event: 'Academic Consultation completed',
              user: 'Pedro Garcia',
              duration: '18 min',
            },
          ].map((activity, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
            >
              <div className="flex-1">
                <p className="font-medium text-gray-900">{activity.event}</p>
                <p className="text-sm text-gray-600">{activity.user}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{activity.duration}</p>
                <p className="text-xs text-gray-500">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

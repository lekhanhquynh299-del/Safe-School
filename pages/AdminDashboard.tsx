import React, { useState, useEffect } from 'react';
import { mockApi } from '../services/mockApi';
import { Report, ReportType, UserSession, ContactRequest } from '../types';

interface AdminDashboardProps {
  userSession: UserSession;
}

type TabType = 'DASHBOARD' | 'EMERGENCY' | 'REPORTS' | 'OPINIONS' | 'ROBOT_MODE' | 'CONTACTS';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ userSession }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalReports: 0, emergencyCount: 0, counselingCount: 0, resolvedCount: 0, robotInteractions: 0 });
  const [replyContent, setReplyContent] = useState<{ [key: string]: string }>({});
  
  // Set default tab based on role
  const [activeTab, setActiveTab] = useState<TabType>(userSession.role === 'ADMIN' ? 'DASHBOARD' : 'EMERGENCY');

  const isAdmin = userSession.role === 'ADMIN';

  useEffect(() => {
    const fetchData = async () => {
      const r = await mockApi.getReports();
      const s = await mockApi.getStats();
      const c = await mockApi.getContactRequests();
      setReports(r);
      setStats(s);
      setContactRequests(c);
    };
    fetchData();
    const interval = setInterval(fetchData, 5000); 
    return () => clearInterval(interval);
  }, []);

  const handleReply = async (reportId: string, asRobot: boolean = false) => {
    const content = replyContent[reportId];
    if (!content) return;
    
    // Determine Author Name based on mode
    const author = asRobot ? 'Robot' : (isAdmin ? 'Admin' : 'Teacher');
    
    await mockApi.resolveReport(reportId, content, author);
    
    const updatedReports = await mockApi.getReports();
    setReports(updatedReports);
    setReplyContent(prev => ({...prev, [reportId]: ''}));
  };
  
  const handleAcceptContact = async (id: string) => {
      await mockApi.acceptContactRequest(id);
      const c = await mockApi.getContactRequests();
      setContactRequests(c);
  };

  // Helper to filter reports based on active tab
  const getFilteredReports = () => {
    switch (activeTab) {
      case 'EMERGENCY':
        return reports.filter(r => r.type === ReportType.EMERGENCY);
      case 'REPORTS':
        return reports.filter(r => r.type === ReportType.BULLYING);
      case 'OPINIONS':
        return reports.filter(r => r.type === ReportType.COUNSELING);
      case 'ROBOT_MODE':
        // In Robot Mode, show counseling questions or any non-emergency that needs a "soft" touch
        return reports.filter(r => r.type === ReportType.COUNSELING);
      default:
        return [];
    }
  };

  const filteredReports = getFilteredReports();
  // Filter pending contact requests for the contacts tab
  const pendingContacts = contactRequests.filter(c => c.status === 'PENDING');

  // Simple Chart Calculation
  const totalCases = stats.totalReports || 1;
  const emergencyPct = (stats.emergencyCount / totalCases) * 100;
  const resolvedPct = (stats.resolvedCount / totalCases) * 100;

  return (
    <div className={`flex flex-col h-full ${activeTab === 'ROBOT_MODE' ? 'bg-purple-50' : 'bg-gray-50'}`}>
      
      {/* Top Navigation Bar */}
      <div className={`shadow-md px-4 py-3 flex overflow-x-auto no-scrollbar space-x-2 ${activeTab === 'ROBOT_MODE' ? 'bg-purple-700' : 'bg-white'}`}>
         
         {/* Admin Only Tab */}
         {isAdmin && (
            <button 
              onClick={() => setActiveTab('DASHBOARD')}
              className={`whitespace-nowrap px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'DASHBOARD' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              📊 Thống Kê Số Liệu
            </button>
         )}

         {/* Teacher Tabs (Hidden for Admin if they only need stats) */}
         {!isAdmin && (
           <>
             <button 
                onClick={() => setActiveTab('EMERGENCY')}
                className={`whitespace-nowrap px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center ${activeTab === 'EMERGENCY' ? 'bg-red-600 text-white' : (activeTab === 'ROBOT_MODE' ? 'text-white/80 hover:bg-purple-600' : 'text-gray-600 hover:bg-gray-100')}`}
             >
                🚨 Khẩn Cấp
                {stats.emergencyCount > 0 && <span className="ml-2 bg-white text-red-600 text-xs px-1.5 rounded-full">{stats.emergencyCount}</span>}
             </button>
             <button 
                onClick={() => setActiveTab('REPORTS')}
                className={`whitespace-nowrap px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'REPORTS' ? 'bg-orange-500 text-white' : (activeTab === 'ROBOT_MODE' ? 'text-white/80 hover:bg-purple-600' : 'text-gray-600 hover:bg-gray-100')}`}
             >
                📢 Vụ Việc
             </button>
             <button 
                onClick={() => setActiveTab('OPINIONS')}
                className={`whitespace-nowrap px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'OPINIONS' ? 'bg-green-500 text-white' : (activeTab === 'ROBOT_MODE' ? 'text-white/80 hover:bg-purple-600' : 'text-gray-600 hover:bg-gray-100')}`}
             >
                💌 Ý Kiến
             </button>
             <button 
                onClick={() => setActiveTab('CONTACTS')}
                className={`whitespace-nowrap px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center ${activeTab === 'CONTACTS' ? 'bg-blue-500 text-white' : (activeTab === 'ROBOT_MODE' ? 'text-white/80 hover:bg-purple-600' : 'text-gray-600 hover:bg-gray-100')}`}
             >
                📞 Liên Hệ
                {pendingContacts.length > 0 && <span className="ml-2 bg-red-500 text-white text-xs px-1.5 rounded-full animate-pulse">{pendingContacts.length}</span>}
             </button>
             <button 
                onClick={() => setActiveTab('ROBOT_MODE')}
                className={`whitespace-nowrap px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center ${activeTab === 'ROBOT_MODE' ? 'bg-white text-purple-700 shadow-lg scale-105' : 'text-purple-600 bg-purple-50 hover:bg-purple-100 border border-purple-200'}`}
             >
                🤖 Nhập Vai Robot
             </button>
           </>
         )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 max-w-6xl mx-auto w-full">
        
        {/* DASHBOARD VIEW - ADMIN ONLY */}
        {activeTab === 'DASHBOARD' && (
          <div className="animate-fadeIn space-y-6">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
               <h1 className="text-2xl font-bold text-blue-800">THỐNG KÊ TOÀN TRƯỜNG</h1>
               <p className="text-gray-500">Dữ liệu tổng quan hệ thống SAFE SCHOOL</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-500 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
                   <div className="relative z-10">
                      <div className="text-blue-100 text-sm font-bold uppercase mb-1">Người dùng</div>
                      <div className="text-4xl font-bold">{stats.totalUsers}</div>
                      <div className="mt-2 text-xs opacity-80">Học sinh & Giáo viên</div>
                   </div>
                   <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-4 translate-y-4">
                      <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
                   </div>
                </div>

                <div className="bg-red-500 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
                   <div className="relative z-10">
                      <div className="text-red-100 text-sm font-bold uppercase mb-1">Cảnh báo khẩn cấp</div>
                      <div className="text-4xl font-bold">{stats.emergencyCount}</div>
                      <div className="mt-2 text-xs opacity-80">Cần lưu ý đặc biệt</div>
                   </div>
                   <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-4 translate-y-4">
                      <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                   </div>
                </div>

                <div className="bg-purple-600 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
                   <div className="relative z-10">
                      <div className="text-purple-100 text-sm font-bold uppercase mb-1">Tương tác Robot AI</div>
                      <div className="text-4xl font-bold">{stats.robotInteractions}</div>
                      <div className="mt-2 text-xs opacity-80">Lượt trò chuyện tự động</div>
                   </div>
                   <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-4 translate-y-4">
                       <span className="text-9xl">🤖</span>
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-600 font-bold mb-4">Trạng thái xử lý</h3>
                    <div className="space-y-4">
                       <div>
                          <div className="flex justify-between text-sm mb-1">
                             <span className="text-gray-600">Tổng báo cáo</span>
                             <span className="font-bold">{stats.totalReports}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                             <div className="bg-blue-600 h-2.5 rounded-full" style={{width: '100%'}}></div>
                          </div>
                       </div>
                       <div>
                          <div className="flex justify-between text-sm mb-1">
                             <span className="text-gray-600">Đã giải quyết</span>
                             <span className="font-bold text-green-600">{stats.resolvedCount}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                             <div className="bg-green-500 h-2.5 rounded-full" style={{width: `${stats.totalReports ? (stats.resolvedCount / stats.totalReports) * 100 : 0}%`}}></div>
                          </div>
                       </div>
                    </div>
                </div>
                
                {/* Visual Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                    <h3 className="text-gray-600 font-bold mb-6 self-start">Biểu đồ tổng quan</h3>
                    <div className="flex items-end space-x-8 h-32 w-full justify-center px-4">
                       <div className="flex flex-col items-center group">
                          <div className="text-xs text-gray-500 mb-1 group-hover:scale-110 transition-transform">{emergencyPct.toFixed(0)}%</div>
                          <div className="w-12 bg-red-400 rounded-t-lg transition-all duration-500 hover:bg-red-500" style={{height: `${Math.max(emergencyPct, 10)}%`}}></div>
                          <div className="text-xs font-bold text-gray-600 mt-2">Khẩn cấp</div>
                       </div>
                       <div className="flex flex-col items-center group">
                          <div className="text-xs text-gray-500 mb-1 group-hover:scale-110 transition-transform">{resolvedPct.toFixed(0)}%</div>
                          <div className="w-12 bg-green-400 rounded-t-lg transition-all duration-500 hover:bg-green-500" style={{height: `${Math.max(resolvedPct, 10)}%`}}></div>
                          <div className="text-xs font-bold text-gray-600 mt-2">Đã xong</div>
                       </div>
                       <div className="flex flex-col items-center group">
                          <div className="text-xs text-gray-500 mb-1 group-hover:scale-110 transition-transform">100%</div>
                          <div className="w-12 bg-blue-400 rounded-t-lg transition-all duration-500 hover:bg-blue-500" style={{height: '80%'}}></div>
                          <div className="text-xs font-bold text-gray-600 mt-2">Tổng</div>
                       </div>
                    </div>
                </div>
             </div>
          </div>
        )}

        {/* LIST VIEWS - TEACHER ONLY */}
        {activeTab === 'CONTACTS' && (
           <div className="animate-fadeIn space-y-4">
              <h2 className="text-xl font-bold text-blue-800 mb-4 flex items-center">
                 <span className="mr-2">📞</span> Yêu Cầu Liên Hệ Từ Học Sinh
              </h2>
              {contactRequests.length === 0 && (
                <div className="bg-white p-8 rounded-xl text-center text-gray-400 shadow-sm border border-gray-100">
                   Chưa có yêu cầu liên hệ nào.
                </div>
              )}
              {contactRequests.map((req) => (
                 <div key={req.id} className={`bg-white p-5 rounded-xl shadow-sm border flex justify-between items-center transition-all ${req.status === 'PENDING' ? 'border-red-200 bg-red-50' : 'border-gray-200 opacity-75'}`}>
                    <div>
                       <div className="flex items-center gap-2">
                          <span className="font-bold text-lg text-gray-800">{req.studentName}</span>
                          <span className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full font-bold">{req.studentClass}</span>
                       </div>
                       <div className="text-sm text-gray-500 mt-1">
                          Đã gửi yêu cầu tới: <span className="font-bold text-gray-700">{req.teacherName}</span>
                       </div>
                       <div className="text-xs text-gray-400 mt-1">
                          {new Date(req.timestamp).toLocaleString()}
                       </div>
                    </div>
                    {req.status === 'PENDING' ? (
                       <button 
                         onClick={() => handleAcceptContact(req.id)}
                         className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold shadow-md transform active:scale-95 transition-all"
                       >
                         Tiếp nhận
                       </button>
                    ) : (
                       <span className="bg-green-100 text-green-600 px-3 py-1 rounded-lg font-bold text-sm">Đã liên hệ</span>
                    )}
                 </div>
              ))}
           </div>
        )}

        {activeTab !== 'DASHBOARD' && activeTab !== 'CONTACTS' && (
          <div className="space-y-4 animate-fadeIn">
            
            {activeTab === 'ROBOT_MODE' && (
               <div className="bg-purple-600 text-white p-6 rounded-2xl shadow-lg mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center"><span className="text-3xl mr-3">🤖</span> Chế độ Nhập Vai Robot</h2>
                    <p className="opacity-90 mt-1">Bạn đang đóng vai <span className="font-bold bg-white text-purple-600 px-2 py-0.5 rounded">AI (Nhí Nhố)</span>. Hãy trả lời các tâm sự thật nhẹ nhàng và thân thiện.</p>
                  </div>
               </div>
            )}

            {filteredReports.length === 0 && (
               <div className="text-center py-20 text-gray-400">
                  <p className="text-xl">Không có dữ liệu trong mục này.</p>
               </div>
            )}

            {filteredReports.map(report => (
               <div key={report.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden transition-all hover:shadow-md ${
                  report.type === ReportType.EMERGENCY ? 'border-red-200' : 'border-gray-200'
               }`}>
                  {/* Report Header */}
                  <div className={`px-6 py-4 border-b flex justify-between items-start ${
                    report.type === ReportType.EMERGENCY ? 'bg-red-50' : 'bg-gray-50'
                  }`}>
                     <div>
                        <div className="flex items-center gap-2 mb-1">
                           <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                             report.type === ReportType.EMERGENCY ? 'bg-red-600 text-white' : 
                             report.type === ReportType.BULLYING ? 'bg-orange-500 text-white' : 'bg-green-500 text-white'
                           }`}>
                             {report.type === ReportType.EMERGENCY ? 'SOS' : report.type === ReportType.BULLYING ? 'VỤ VIỆC' : 'GÓP Ý'}
                           </span>
                           <span className="font-bold text-gray-800">{report.studentName}</span>
                           <span className="text-gray-400 text-xs">ID: {report.studentId || 'N/A'}</span>
                        </div>
                        <div className="text-xs text-gray-500">{new Date(report.timestamp).toLocaleString()}</div>
                     </div>
                     {report.isResolved ? (
                        <span className="text-green-600 bg-green-100 px-3 py-1 rounded-full text-xs font-bold">Đã trả lời</span>
                     ) : (
                        <span className="text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full text-xs font-bold">Chờ xử lý</span>
                     )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                     <p className="text-gray-800 text-base font-medium mb-4 whitespace-pre-wrap">{report.content}</p>
                     
                     {report.location && (
                        <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm flex items-center">
                           <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                           Vị trí: {report.location}
                        </div>
                     )}

                     {/* Conversation History */}
                     {report.replies.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-3">
                           {report.replies.map(rep => (
                              <div key={rep.id} className={`flex ${rep.author === 'Student' ? 'justify-end' : 'justify-start'}`}>
                                 <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
                                    rep.author === 'Student' ? 'bg-gray-200 text-gray-800' : 
                                    (rep.author === 'Robot' ? 'bg-purple-100 text-purple-800 border border-purple-200' : 'bg-blue-100 text-blue-800 border border-blue-200')
                                 }`}>
                                    <div className="font-bold text-xs mb-1 opacity-70">
                                       {rep.author === 'Robot' ? '🤖 Nhí Nhố (AI)' : (rep.author === 'Student' ? 'Học sinh' : 'Giáo viên')}
                                    </div>
                                    <div className="whitespace-pre-wrap">{rep.content}</div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     )}

                     {/* Reply Box */}
                     <div className="mt-4">
                        <textarea
                           value={replyContent[report.id] || ''}
                           onChange={(e) => setReplyContent({...replyContent, [report.id]: e.target.value})}
                           placeholder={activeTab === 'ROBOT_MODE' ? "Tớ (Robot) sẽ trả lời là..." : "Nhập phản hồi của giáo viên..."}
                           className={`w-full border rounded-lg p-3 text-sm focus:ring-2 outline-none resize-none h-24 ${
                              activeTab === 'ROBOT_MODE' ? 'border-purple-300 focus:ring-purple-400 bg-purple-50/50' : 'border-gray-300 focus:ring-blue-400'
                           }`}
                        />
                        <div className="flex justify-end mt-2">
                           <button
                              onClick={() => handleReply(report.id, activeTab === 'ROBOT_MODE')}
                              className={`px-6 py-2 rounded-lg font-bold text-white shadow-md transition-transform transform active:scale-95 ${
                                 activeTab === 'ROBOT_MODE' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'
                              }`}
                           >
                              {activeTab === 'ROBOT_MODE' ? '🤖 Gửi (Tư cách Robot)' : 'Gửi Phản Hồi'}
                           </button>
                        </div>
                     </div>
                  </div>
               </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
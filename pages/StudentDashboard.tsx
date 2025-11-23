import React, { useState, useEffect } from 'react';
import { UserSession, ReportType, Report, Teacher } from '../types';
import { mockApi } from '../services/mockApi';
import { Chatbot } from './Chatbot';

interface StudentDashboardProps {
  user: UserSession;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'HOME' | 'CHAT_AI' | 'REPORT' | 'OPINION' | 'CONTACT'>('HOME');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [contentInput, setContentInput] = useState('');
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    loadReports();
    loadTeachers();
  }, [activeTab]);

  const loadReports = async () => {
    if (user.student) {
      const data = await mockApi.getReports(user.student.id);
      setReports(data);
    }
  };

  const loadTeachers = async () => {
    const data = await mockApi.getTeachers();
    setTeachers(data);
  };

  const handleEmergency = () => {
    if (!navigator.geolocation) {
      alert('Thiết bị không hỗ trợ định vị');
      return;
    }
    setIsEmergencyActive(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const location = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      
      await mockApi.submitReport(user.student || null, "KHẨN CẤP: Cần hỗ trợ ngay!", ReportType.EMERGENCY, location);
      
      setNotification("⚠️ ĐÃ GỬI TÍN HIỆU KHẨN CẤP!");
      setTimeout(() => {
        setIsEmergencyActive(false);
        setNotification(null);
        loadReports();
      }, 3000);
    });
  };

  const handleSubmit = async () => {
    if (!contentInput.trim()) return;
    
    const author = isAnonymous ? null : user.student || null;
    const type = activeTab === 'OPINION' ? ReportType.COUNSELING : ReportType.BULLYING;
    
    await mockApi.submitReport(author, contentInput, type);
    
    setContentInput('');
    loadReports();
    setNotification("Đã gửi thành công! Chờ phản hồi nhé.");
    setTimeout(() => setNotification(null), 3000);
  };

  const handleRequestCallback = async (teacherName: string) => {
    if (!user.student) return;
    setNotification(`Đang gửi yêu cầu tới ${teacherName}...`);
    await mockApi.submitContactRequest(user.student, teacherName);
    setNotification("Đã gửi yêu cầu gọi lại! Giáo viên sẽ liên hệ sớm.");
    setTimeout(() => setNotification(null), 3000);
  };

  // UI: Letter Style for Opinions (Emails)
  const renderLetterStyle = (r: Report) => (
    <div key={r.id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden mb-6 relative animate-fadeIn">
       <div className="bg-[#f8f9fa] p-4 border-b border-gray-200 flex justify-between items-center bg-[url('https://www.transparenttextures.com/patterns/lined-paper.png')]">
          <div>
            <div className="font-bold text-gray-800 text-sm">To: <span className="text-blue-600">Ban Tư Vấn</span></div>
            <div className="font-bold text-gray-800 text-sm">From: <span className="text-gray-500">{r.studentId ? 'Học sinh' : 'Ẩn danh'}</span></div>
            <div className="text-xs text-gray-400 mt-1">{new Date(r.timestamp).toLocaleString()}</div>
          </div>
          <div className="text-4xl opacity-20">📧</div>
       </div>
       
       <div className="p-6 bg-white min-h-[80px]">
          <p className="text-gray-700 whitespace-pre-wrap font-serif leading-relaxed break-words">{r.content}</p>
       </div>

       {r.replies.length > 0 && (
         <div className="bg-blue-50/50 p-4 border-t border-blue-100">
           <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wide mb-3">Thư Trả Lời</h4>
           {r.replies.map(rep => (
             <div key={rep.id} className="bg-white border border-blue-100 rounded-lg p-4 mb-3 shadow-sm relative">
                <div className="flex items-center mb-2">
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white mr-2 ${rep.author === 'Robot' ? 'bg-purple-500' : 'bg-blue-600'}`}>
                      {rep.author === 'Robot' ? '🤖' : 'GV'}
                   </div>
                   <div>
                     <span className="font-bold text-sm block">
                       {rep.author === 'Robot' ? 'Nhí Nhố (AI)' : 'Giáo viên tư vấn'}
                     </span>
                     <span className="text-[10px] text-gray-400">{new Date(rep.timestamp).toLocaleDateString()}</span>
                   </div>
                </div>
                <p className="text-gray-700 text-sm font-serif italic break-words whitespace-pre-wrap">{rep.content}</p>
             </div>
           ))}
         </div>
       )}
    </div>
  );

  // UI: Chat Message Style for Reports (Bullying)
  const renderChatStyle = (r: Report) => (
    <div key={r.id} className="bg-gray-100 rounded-2xl p-4 shadow-inner mb-4 animate-fadeIn">
        {/* Student Message (Right) */}
        <div className="flex justify-end mb-4">
           <div className="max-w-[85%]">
              <div className={`p-3 rounded-2xl rounded-tr-none text-white text-sm shadow-md break-words whitespace-pre-wrap ${r.type === ReportType.EMERGENCY ? 'bg-red-500' : 'bg-blue-500'}`}>
                 {r.type === ReportType.EMERGENCY && <div className="font-bold text-xs text-red-100 mb-1">⚠️ KHẨN CẤP</div>}
                 {r.content}
              </div>
              <div className="text-[10px] text-gray-400 text-right mt-1">{new Date(r.timestamp).toLocaleString()}</div>
           </div>
        </div>

        {/* Teacher/Robot Replies (Left) */}
        {r.replies.map(rep => (
          <div key={rep.id} className="flex justify-start mb-2">
             <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white mr-2 self-end mb-1 ${rep.author === 'Robot' ? 'bg-purple-500' : 'bg-gray-600'}`}>
                 {rep.author === 'Robot' ? '🤖' : 'GV'}
             </div>
             <div className="max-w-[85%]">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none text-gray-800 text-sm shadow-sm border border-gray-200 break-words whitespace-pre-wrap">
                   {rep.content}
                </div>
                <div className="text-[10px] text-gray-400 mt-1 flex items-center">
                  {rep.author === 'Robot' ? 'Nhí Nhố' : 'Thầy Cô'} • {new Date(rep.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
             </div>
          </div>
        ))}
        {r.replies.length === 0 && (
          <div className="text-center text-xs text-gray-400 italic py-2">Đang chờ phản hồi từ nhà trường...</div>
        )}
    </div>
  );

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full bg-[#EAF6FF]">
      {/* Emergency Overlay */}
      {isEmergencyActive && (
        <div className="fixed inset-0 bg-red-500 z-[60] flex flex-col items-center justify-center text-white animate-pulse">
          <div className="bg-white p-4 rounded-full mb-6">
             <svg className="w-20 h-20 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h1 className="text-3xl font-bold uppercase tracking-widest">Đang Gửi SOS</h1>
          <p className="mt-2 text-lg opacity-90">Giữ nguyên vị trí của bạn...</p>
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-2xl shadow-xl z-50 font-bold flex items-center animate-bounce text-sm text-center w-max max-w-[90%]">
          <span className="mr-2">✅</span> {notification}
        </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Welcome Screen */}
        {activeTab === 'HOME' && (
          <div className="p-6 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-lg text-center relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 to-purple-400"></div>
               <h2 className="text-2xl font-bold text-gray-800 mb-1">Xin chào, {user.student?.name}! 👋</h2>
               <p className="text-gray-500 text-sm">Bạn đang cảm thấy thế nào hôm nay?</p>
            </div>

            <div className="space-y-4">
               {/* Emergency Button */}
               <button
                  onClick={handleEmergency}
                  className="w-full bg-[#FF6B6B] hover:bg-[#ff5252] text-white p-5 rounded-3xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-between group"
               >
                  <div className="flex items-center">
                    <div className="bg-white/20 p-3 rounded-2xl mr-4">
                       <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold">Báo cáo khẩn cấp</h3>
                       <p className="text-white/80 text-xs">Cần sự giúp đỡ ngay lập tức</p>
                    </div>
                  </div>
               </button>

               {/* Report Button */}
               <button
                  onClick={() => setActiveTab('REPORT')}
                  className="w-full bg-[#FF9F43] hover:bg-[#feca57] text-white p-5 rounded-3xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-between group"
               >
                  <div className="flex items-center">
                    <div className="bg-white/20 p-3 rounded-2xl mr-4">
                       <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold">Báo cáo vụ việc</h3>
                       <p className="text-white/80 text-xs">Bạo lực, bắt nạt, đánh nhau</p>
                    </div>
                  </div>
               </button>

               {/* Opinion Button */}
               <button
                  onClick={() => setActiveTab('OPINION')}
                  className="w-full bg-[#1DD1A1] hover:bg-[#10ac84] text-white p-5 rounded-3xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-between group"
               >
                   <div className="flex items-center">
                    <div className="bg-white/20 p-3 rounded-2xl mr-4">
                       <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold">Gửi ý kiến / Tâm sự</h3>
                       <p className="text-white/80 text-xs">Hòm thư góp ý, tư vấn tâm lý</p>
                    </div>
                  </div>
               </button>

               {/* Contact Button */}
               <button
                  onClick={() => setActiveTab('CONTACT')}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white p-5 rounded-3xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-between group"
               >
                   <div className="flex items-center">
                    <div className="bg-white/20 p-3 rounded-2xl mr-4">
                       <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold">Liên hệ Giáo Viên</h3>
                       <p className="text-white/80 text-xs">Danh sách thầy cô tư vấn</p>
                    </div>
                  </div>
               </button>
            </div>
          </div>
        )}

        {/* Chat AI Tab */}
        {activeTab === 'CHAT_AI' && (
          <div className="h-[calc(100vh-150px)] p-2">
             <Chatbot />
          </div>
        )}

        {/* Report Tab (Incidents) */}
        {activeTab === 'REPORT' && (
          <div className="p-6 space-y-6">
             <div className="bg-white p-6 rounded-3xl shadow-lg border-2 border-orange-100 relative">
               <h2 className="font-bold text-xl text-gray-800 flex items-center mb-4">
                  <span className="text-2xl mr-2">📢</span> Báo Cáo Vụ Việc
               </h2>
               
               <div className="flex justify-end mb-2">
                 <button 
                    onClick={() => setIsAnonymous(!isAnonymous)}
                    className={`text-xs font-bold px-3 py-1 rounded-full ${isAnonymous ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-600'}`}
                 >
                    {isAnonymous ? 'Đang ẩn danh' : 'Đang hiện tên'}
                 </button>
               </div>

               <textarea
                  value={contentInput}
                  onChange={(e) => setContentInput(e.target.value)}
                  placeholder="Mô tả sự việc: Ai? Ở đâu? Khi nào?..."
                  className="w-full h-32 p-3 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-300 outline-none text-gray-700 text-sm resize-none mb-4"
                />
               
               <button
                   onClick={handleSubmit}
                   className="w-full py-3 rounded-xl shadow-md font-bold text-white bg-orange-500 hover:bg-orange-600 transition-all"
               >
                   Gửi Báo Cáo
               </button>
             </div>

             <div className="space-y-4">
                <h3 className="font-bold text-gray-700 ml-2">Lịch sử báo cáo</h3>
                {reports.filter(r => r.type !== ReportType.COUNSELING).length === 0 && <p className="text-center text-gray-400 italic text-sm">Chưa có báo cáo nào.</p>}
                {reports.filter(r => r.type !== ReportType.COUNSELING).map(renderChatStyle)}
             </div>
          </div>
        )}

        {/* Opinion Tab (Counseling) */}
        {activeTab === 'OPINION' && (
          <div className="p-6 space-y-6">
             <div className="bg-white p-6 rounded-3xl shadow-lg border-2 border-green-100 relative">
               <h2 className="font-bold text-xl text-gray-800 flex items-center mb-4">
                  <span className="text-2xl mr-2">💌</span> Hòm Thư Tư Vấn
               </h2>
               
               <div className="flex justify-end mb-2">
                 <button 
                    onClick={() => setIsAnonymous(!isAnonymous)}
                    className={`text-xs font-bold px-3 py-1 rounded-full ${isAnonymous ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-600'}`}
                 >
                    {isAnonymous ? 'Đang ẩn danh' : 'Đang hiện tên'}
                 </button>
               </div>

               <textarea
                  value={contentInput}
                  onChange={(e) => setContentInput(e.target.value)}
                  placeholder="Nhập nội dung tâm sự..."
                  className="w-full h-40 p-4 bg-[#FEF9E7] rounded-xl border border-[#F5E6CA] focus:ring-2 focus:ring-yellow-300 outline-none text-gray-700 font-serif leading-relaxed resize-none mb-4 placeholder-gray-400"
               />
               
               <button
                   onClick={handleSubmit}
                   className="w-full py-3 rounded-xl shadow-md font-bold text-white bg-green-500 hover:bg-green-600 transition-all"
               >
                   Gửi Thư
               </button>
             </div>

             <div className="space-y-4">
                <h3 className="font-bold text-gray-700 ml-2">Hộp thư đã gửi</h3>
                {reports.filter(r => r.type === ReportType.COUNSELING).length === 0 && <p className="text-center text-gray-400 italic text-sm">Chưa có thư nào.</p>}
                {reports.filter(r => r.type === ReportType.COUNSELING).map(renderLetterStyle)}
             </div>
          </div>
        )}

        {/* Contact Tab */}
        {activeTab === 'CONTACT' && (
           <div className="p-6 space-y-6">
              <div className="bg-white p-6 rounded-3xl shadow-lg border border-blue-100">
                <h2 className="font-bold text-xl text-blue-800 mb-6 flex items-center">
                   <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                   Danh Sách Giáo Viên Tư Vấn
                </h2>
                <div className="space-y-4">
                   {teachers.map((teacher, index) => (
                      <div key={index} className="flex items-start p-4 bg-blue-50/50 rounded-xl border border-blue-100 transition-all hover:bg-blue-50 hover:shadow-md">
                         <div className="w-12 h-12 rounded-full bg-blue-200 flex items-center justify-center text-blue-600 font-bold text-lg mr-4 flex-shrink-0">
                            {teacher.name.charAt(0)}
                         </div>
                         <div className="flex-1">
                            <h3 className="font-bold text-gray-800">{teacher.name}</h3>
                            <div className="text-sm text-gray-600 flex items-center mt-1">
                               <svg className="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                               {teacher.phone}
                            </div>
                            {/* Hidden Email as requested */}
                            
                            <div className="flex gap-2 mt-3">
                                <a 
                                   href={`tel:${teacher.phone}`}
                                   className="flex-1 text-center bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600 font-bold text-xs shadow-sm flex items-center justify-center"
                                >
                                   <span className="text-sm mr-1">📞</span> Gọi Ngay
                                </a>
                                <button 
                                   onClick={() => handleRequestCallback(teacher.name)}
                                   className="flex-1 text-center bg-white border border-blue-300 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-50 font-bold text-xs shadow-sm"
                                >
                                   👋 Yêu cầu gọi lại
                                </button>
                            </div>
                         </div>
                      </div>
                   ))}
                </div>
              </div>
           </div>
        )}
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-2xl flex justify-around py-2 z-40 rounded-t-3xl pb-4">
        <button onClick={() => setActiveTab('HOME')} className={`flex flex-col items-center px-2 ${activeTab === 'HOME' ? 'text-blue-600' : 'text-gray-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          <span className="text-[10px] font-bold mt-1">Trang chủ</span>
        </button>

        <button onClick={() => setActiveTab('REPORT')} className={`flex flex-col items-center px-2 ${activeTab === 'REPORT' ? 'text-orange-500' : 'text-gray-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          <span className="text-[10px] font-bold mt-1">Báo cáo</span>
        </button>
        
        <button onClick={() => setActiveTab('CHAT_AI')} className="relative -top-6 bg-gradient-to-r from-purple-500 to-indigo-500 p-3 rounded-full shadow-lg text-white transform hover:scale-105 transition-all border-4 border-[#EAF6FF]">
          <span className="text-xl">🤖</span>
        </button>

        <button onClick={() => setActiveTab('OPINION')} className={`flex flex-col items-center px-2 ${activeTab === 'OPINION' ? 'text-green-500' : 'text-gray-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          <span className="text-[10px] font-bold mt-1">Góp ý</span>
        </button>

        <button onClick={() => setActiveTab('CONTACT')} className={`flex flex-col items-center px-2 ${activeTab === 'CONTACT' ? 'text-blue-500' : 'text-gray-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
          <span className="text-[10px] font-bold mt-1">Liên hệ</span>
        </button>
      </div>
    </div>
  );
};
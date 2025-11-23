import React, { useState } from 'react';
import { mockApi } from '../services/mockApi';
import { UserSession } from '../types';

interface LoginProps {
  onLogin: (session: UserSession) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [role, setRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN'>('STUDENT');
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (role === 'STUDENT') {
        const student = await mockApi.verifyStudent(id, password);
        if (student) {
          onLogin({ role: 'STUDENT', student, token: 'mock-token' });
        } else {
          setError('Mã học sinh hoặc mật khẩu không đúng.');
        }
      } else if (role === 'TEACHER') {
        const teacher = await mockApi.verifyTeacher(email, password);
        if (teacher) {
          onLogin({ role: 'TEACHER', teacher, token: 'mock-token' });
        } else {
          setError('Email hoặc mật khẩu không đúng.');
        }
      } else {
        const isAdmin = await mockApi.verifyAdmin(password);
        if (isAdmin) {
          onLogin({ role: 'ADMIN', token: 'mock-token' });
        } else {
          setError('Mật khẩu quản trị không đúng.');
        }
      }
    } catch (err) {
      setError('Đã xảy ra lỗi. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 to-indigo-600 p-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 w-full max-w-md shadow-2xl border border-white/20">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">THCS BA TƠ</h1>
          <p className="text-blue-100">Cổng thông tin an toàn học đường</p>
        </div>

        {/* Role Tabs */}
        <div className="flex bg-black/20 rounded-xl p-1 mb-8">
          {(['STUDENT', 'TEACHER', 'ADMIN'] as const).map((r) => (
            <button
              key={r}
              onClick={() => { setRole(r); setError(''); setId(''); setPassword(''); setEmail(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                role === r ? 'bg-white text-blue-600 shadow-md' : 'text-blue-100 hover:text-white'
              }`}
            >
              {r === 'STUDENT' ? 'Học sinh' : r === 'TEACHER' ? 'Giáo viên' : 'Quản lý'}
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {role === 'STUDENT' && (
            <>
              <div>
                <label className="block text-white text-sm font-bold mb-2">Mã học sinh</label>
                <input
                  type="text"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-blue-100 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                  placeholder="Nhập mã học sinh..."
                  required
                />
              </div>
              <div>
                <label className="block text-white text-sm font-bold mb-2">Mật khẩu</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-blue-100 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                  placeholder="Mật khẩu tự đặt..."
                  required
                />
              </div>
            </>
          )}

          {role === 'TEACHER' && (
            <>
              <div>
                <label className="block text-white text-sm font-bold mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-blue-100 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                  placeholder="Nhập email..."
                  required
                />
              </div>
              <div>
                <label className="block text-white text-sm font-bold mb-2">Mật khẩu</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-blue-100 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                  placeholder="Nhập mật khẩu..."
                  required
                />
              </div>
            </>
          )}

          {role === 'ADMIN' && (
            <div>
              <label className="block text-white text-sm font-bold mb-2">Mã quản trị</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-blue-100 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                placeholder="Nhập mã quản trị..."
                required
              />
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-500/20 border border-red-400/50 rounded-xl text-red-100 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-blue-600 font-bold py-3 rounded-xl shadow-lg hover:bg-blue-50 transition-all transform active:scale-95"
          >
            {loading ? 'Đang xử lý...' : 'Đăng Nhập'}
          </button>
        </form>
      </div>
    </div>
  );
};

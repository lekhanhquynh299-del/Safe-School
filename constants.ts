import { Student, Teacher } from './types';

export const ADMIN_PASSWORD = '@123@456@bato';
export const TEACHER_PASSWORD_DEFAULT = '123456'; // Default for demo

// Teachers now require the specific domain email
export const TEACHERS: Teacher[] = [
  { name: 'GV Tư Vấn 1', phone: '0979458347', email: 'tuvan1.trunghoccosobato@gmail.com' },
  { name: 'GV Tư Vấn 2', phone: '0982330983', email: 'tuvan2.trunghoccosobato@gmail.com' },
];

export const STUDENTS: Student[] = [
  { name: 'Kim Oanh', id: '5140821837', class: '8A2' },
  { name: 'Anh Khôi', id: '5179639553', class: '8A1' },
  { name: 'Khánh Vy', id: '5179639810', class: '8A3' },
  { name: 'Trọng', id: '5179639800', class: '8A3' },
  { name: 'Trung Hiếu', id: '5179639833', class: '8A4' },
  { name: 'Quang', id: '5179639686', class: '8A2' },
  { name: 'Thanh Ngân', id: '5184197132', class: '8A2' },
  { name: 'Duy', id: '5184197104', class: '8A2' },
  { name: 'Thảo Nguyên', id: '5184197238', class: '8A4' },
  { name: 'Hoàng Anh', id: '5184197016', class: '8A1' },
  { name: 'Linh Nhi', id: '5190509555', class: '8A2' },
  { name: 'Quang Trường', id: '5191725338', class: '8A3' },
  { name: 'Hoàng Yến', id: '5191725339', class: '8A3' },
  { name: 'Hoàng Vy', id: '5169641285', class: '8A3' },
  { name: 'Ái Nhi', id: '5169641225', class: '8A2' },
  { name: 'Đăng Khoa', id: '5169641169', class: '9A1' },
  { name: 'Thục Linh', id: '5169641307', class: '9A4' },
  { name: 'Cát Tường', id: '5169641197', class: '9A1' },
];

// Default password for all students for this demo
export const DEFAULT_STUDENT_PASSWORD = '123';
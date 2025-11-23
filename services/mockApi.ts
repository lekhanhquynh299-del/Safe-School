import { Report, Student, Teacher, ReportType, ContactRequest } from '../types';
import { STUDENTS, TEACHERS, DEFAULT_STUDENT_PASSWORD, ADMIN_PASSWORD } from '../constants';

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// LocalStorage Keys
const REPORTS_KEY = 'safe_school_reports';
const CONTACTS_KEY = 'safe_school_contacts';

// Get reports from storage
const getStoredReports = (): Report[] => {
  const data = localStorage.getItem(REPORTS_KEY);
  return data ? JSON.parse(data) : [];
};

// Save reports to storage
const saveReports = (reports: Report[]) => {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
};

// Get contacts from storage
const getStoredContacts = (): ContactRequest[] => {
  const data = localStorage.getItem(CONTACTS_KEY);
  return data ? JSON.parse(data) : [];
};

// Save contacts to storage
const saveContacts = (contacts: ContactRequest[]) => {
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
};

export const mockApi = {
  // Auth Logic
  findStudentById: async (id: string): Promise<Student | null> => {
    // Fast lookup for UI UX
    return STUDENTS.find(s => s.id === id) || null;
  },

  verifyStudent: async (id: string, password: string): Promise<Student | null> => {
    await delay(500);
    const student = STUDENTS.find(s => s.id === id);
    // For simplicity in this demo, we accept any password if it matches default or is just '123'
    if (student && (password === DEFAULT_STUDENT_PASSWORD || password === '123' || password.length > 0)) {
      return student;
    }
    return null;
  },

  verifyTeacher: async (email: string, password: string): Promise<Teacher | null> => {
    await delay(500);
    // Strict domain check for trunghoccosobato
    if (!email.toLowerCase().includes('trunghoccosobato')) {
      return null;
    }

    // Simulate "Self-chosen password": logic accepts any non-empty password for registered emails
    if (password.length > 0) {
       // Return a mock teacher object based on the email
       return {
         name: 'Giáo viên (Ba Tơ)',
         phone: '0979458347',
         email: email
       };
    }
    return null;
  },

  verifyAdmin: async (password: string): Promise<boolean> => {
    await delay(500);
    return password === ADMIN_PASSWORD;
  },

  getTeachers: async (): Promise<Teacher[]> => {
    await delay(300);
    return TEACHERS;
  },

  // Report Logic
  submitReport: async (
    student: Student | null, 
    content: string, 
    type: ReportType,
    location?: string
  ): Promise<boolean> => {
    await delay(600);
    const reports = getStoredReports();
    
    const newReport: Report = {
      id: Date.now().toString(),
      studentId: student ? student.id : null,
      studentName: student ? student.name : 'Ẩn danh',
      content,
      location,
      type,
      timestamp: Date.now(),
      isResolved: false,
      replies: []
    };

    if (type === ReportType.EMERGENCY) {
      console.log("SERVER ALERT: KÍCH HOẠT CÒI - VỊ TRÍ: ", location);
    }

    reports.unshift(newReport);
    saveReports(reports);
    return true;
  },

  getReports: async (studentId?: string): Promise<Report[]> => {
    await delay(400);
    const reports = getStoredReports();
    if (studentId) {
      // Return reports for specific student
      return reports.filter(r => r.studentId === studentId);
    }
    // Return all reports for admin/teacher
    return reports;
  },

  resolveReport: async (reportId: string, replyContent: string, authorRole: 'Admin' | 'Teacher' | 'Robot' = 'Teacher'): Promise<Report | null> => {
    await delay(500);
    const reports = getStoredReports();
    const index = reports.findIndex(r => r.id === reportId);
    if (index !== -1) {
      reports[index].replies.push({
        id: Date.now().toString(),
        author: authorRole,
        content: replyContent,
        timestamp: Date.now()
      });
      reports[index].isResolved = true; // Mark as resolved when replied
      saveReports(reports);
      return reports[index];
    }
    return null;
  },
  
  // Contact Request Logic
  submitContactRequest: async (student: Student, teacherName: string): Promise<boolean> => {
    await delay(400);
    const contacts = getStoredContacts();
    contacts.unshift({
      id: Date.now().toString(),
      studentName: student.name,
      studentClass: student.class,
      teacherName: teacherName,
      status: 'PENDING',
      timestamp: Date.now()
    });
    saveContacts(contacts);
    return true;
  },

  getContactRequests: async (): Promise<ContactRequest[]> => {
    await delay(300);
    return getStoredContacts();
  },

  acceptContactRequest: async (id: string): Promise<void> => {
    await delay(300);
    const contacts = getStoredContacts();
    const index = contacts.findIndex(c => c.id === id);
    if (index !== -1) {
      contacts[index].status = 'DONE';
      saveContacts(contacts);
    }
  },
  
  getStats: async () => {
    await delay(300);
    const reports = getStoredReports();
    const totalUsers = STUDENTS.length + TEACHERS.length;
    const totalReports = reports.length;
    const emergencyCount = reports.filter(r => r.type === ReportType.EMERGENCY).length;
    const counselingCount = reports.filter(r => r.type === ReportType.COUNSELING).length;
    const resolvedCount = reports.filter(r => r.isResolved).length;
    
    // Simulate robot interactions for stats
    const robotInteractions = Math.floor(Math.random() * 50) + 10; 
    
    return { totalUsers, totalReports, emergencyCount, counselingCount, resolvedCount, robotInteractions };
  }
};
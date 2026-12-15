export type DepartmentCode = 'CSE' | 'ECE' | 'EEE' | 'Mechanical' | 'Civil';

export type AcademicYear = 1 | 2 | 3 | 4;

export type FeeStatus = 'Paid' | 'Partial' | 'Pending';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export type NavModuleId =
  | 'dashboard'
  | 'students'
  | 'faculty'
  | 'attendance'
  | 'fees'
  | 'exams'
  | 'timetable'
  | 'departments'
  | 'student-portal'
  | 'settings';

export interface Department {
  id: DepartmentCode;
  name: string;
  shortName: string;
  hodName: string;
  building: string;
  intakeCapacity: number;
  labCount: number;
  establishedYear: number;
  accreditation: string;
  description: string;
}

export interface Student {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  phone: string;
  department: DepartmentCode;
  year: AcademicYear;
  semester: number;
  gpa: number;
  attendanceRate: number;
  totalFee: number;
  paidFee: number;
  feeStatus: FeeStatus;
  photoUrl?: string;
  guardianName: string;
  address: string;
  enrollmentDate: string;
  status: 'Active' | 'On Leave' | 'Graduated';
}

export interface Faculty {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: DepartmentCode;
  designation: 'Professor & HOD' | 'Professor' | 'Associate Professor' | 'Assistant Professor';
  specialization: string;
  qualification: string;
  experienceYears: number;
  officeRoom: string;
  subjects: string[];
  photoUrl?: string;
  joiningDate: string;
  status: 'Active' | 'Research Leave';
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  department: DepartmentCode;
  year: AcademicYear;
  subject: string;
  studentId: string;
  status: AttendanceStatus;
  markedBy: string;
}

export interface FeePayment {
  id: string;
  receiptNumber: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  department: DepartmentCode;
  amount: number;
  paymentDate: string;
  method: 'Bank Transfer' | 'Credit / Debit Card' | 'Online Portal' | 'Demand Draft';
  category: 'Tuition Fee' | 'Semester & Exam Fee' | 'Lab & Library Fee' | 'Hostel Fee';
  status: 'Completed' | 'Processing';
  remarks: string;
}

export interface ExamSchedule {
  id: string;
  code: string;
  subject: string;
  department: DepartmentCode;
  semester: number;
  date: string;
  timeSlot: string;
  venue: string;
  maxMarks: number;
  examType: 'End Semester' | 'Mid-Term Internal' | 'Practical Lab';
  status: 'Upcoming' | 'Completed';
}

export interface StudentMark {
  id: string;
  studentId: string;
  subjectCode: string;
  subjectName: string;
  department: DepartmentCode;
  semester: number;
  internalMarks: number; // out of 40
  externalMarks: number; // out of 60
  credits: number;
}

export interface TimetableSlot {
  id: string;
  department: DepartmentCode;
  year: AcademicYear;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  timeSlot: '09:00 - 10:00' | '10:00 - 11:00' | '11:15 - 12:15' | '13:15 - 14:15' | '14:15 - 15:15' | '15:15 - 16:15';
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  room: string;
  sessionType: 'Lecture' | 'Lab' | 'Tutorial';
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  category: 'Student' | 'Faculty' | 'Attendance' | 'Fees' | 'Exams' | 'System';
  timestamp: string;
}

export interface PortalSettings {
  institutionName: string;
  academicYear: string;
  adminName: string;
  adminRole: string;
  adminEmail: string;
  adminPhone: string;
  adminPhotoUrl?: string;
  themeMode: 'light' | 'dark';
  accentTheme: 'blue-indigo' | 'purple-royal';
  compactTables: boolean;
  emailAlerts: boolean;
  attendanceThreshold: number;
}

export interface CampusState {
  departments: Department[];
  students: Student[];
  faculty: Faculty[];
  attendance: AttendanceRecord[];
  feePayments: FeePayment[];
  examSchedules: ExamSchedule[];
  marks: StudentMark[];
  timetable: TimetableSlot[];
  activities: ActivityItem[];
  settings: PortalSettings;
  loggedInStudentId: string | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

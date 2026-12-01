// src/pages/portal/UserPortalPage.jsx
// GIAO DIỆN TỐI ƯU TOÀN DIỆN & RESPONSIVE CHUẨN ĐA THIẾT BỊ (MOBILE - TABLET - DESKTOP)
// Chuẩn phong cách TOEIC Master - Hỗ trợ đầy đủ tất cả nghiệp vụ Giảng viên & Học viên

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BookOpen, Award, GraduationCap, Calendar, CheckSquare, Clock, FileText,
  Upload, Video, Headphones, Mic, Star, ShoppingCart, CreditCard, ChevronRight,
  ChevronDown, CheckCircle, XCircle, AlertCircle, Download,
  MessageSquare, User, LogOut, Moon, Sun, ArrowRight, Play, Pause,
  Send, Layers, Eye, Edit3, Plus, Check, ExternalLink, Menu, X, ArrowLeft,
  Loader2, RefreshCw, Trash2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../constants/roles';
import { teacherService } from '../../services/teacherService';

// ==========================================
// DỮ LIỆU MOCK CHUẨN CƠ SỞ DỮ LIỆU TOEIC MASTER
// ==========================================

const MOCK_DATA = {
  teacher: {
    name: 'ThS. Nguyễn Minh Quân',
    title: 'Giảng viên Chuyên gia TOEIC 985/990',
    email: 'quan.nguyen@toeicmaster.vn',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    stats: {
      totalClasses: 4,
      totalStudents: 128,
      avgAttendance: 94.6,
      pendingGrading: 6,
    },
    upcomingClasses: [
      { id: 'c1', name: 'Lớp TOEIC Cấp Tốc 750+ (K28)', code: 'TOEIC-K28-T246', time: '18:00 - 20:00 Hôm nay', room: 'Phòng P.402 (Offline)', students: 32, type: 'offline' },
      { id: 'c2', name: 'Lớp Luyện Đề ETS 2024 (K15)', code: 'ETS-K15-T357', time: '20:15 - 22:15 Tối nay', link: 'https://meet.google.com/xyz-toeic', students: 35, type: 'online' },
      { id: 'c3', name: 'Lớp Chữa Đề Listening Part 3 & 4', code: 'LIS-PART-09', time: '18:00 - 20:00 Ngày mai', room: 'Phòng P.201 (Offline)', students: 28, type: 'offline' },
    ],
    pendingSubmissions: [
      {
        id: 'sub1',
        studentName: 'Trần Bảo Ngọc',
        studentCode: 'HV-9021',
        examTitle: 'Speaking Part 2 - Describe a Picture',
        classCode: 'TOEIC-K28-T246',
        type: 'audio',
        submittedAt: '10 phút trước',
        deadline: '23:59 Hôm nay',
        completionRate: 100,
        duration: '42 phút 15 giây',
        correctAnswers: 'N/A (Tự luận nói)',
        toeicScore: '160/200 SW',
        status: 'pending',
        gradeScore: '',
        feedback: '',
        transcript: 'In this picture, I can see a group of colleagues having a business meeting around a modern conference table. One woman is presenting financial charts on a projector screen while others are taking notes attentively.'
      },
      {
        id: 'sub2',
        studentName: 'Lê Hoàng Long',
        studentCode: 'HV-8842',
        examTitle: 'Writing Part 2 - Respond to a Request',
        classCode: 'ETS-K15-T357',
        type: 'text',
        submittedAt: '45 phút trước',
        deadline: '23:59 Hôm nay',
        completionRate: 95,
        duration: '35 phút 20 giây',
        correctAnswers: 'N/A (Tự luận viết)',
        toeicScore: '170/200 SW',
        status: 'pending',
        gradeScore: '',
        feedback: '',
        content: 'Dear Mr. Henderson,\n\nThank you for reaching out regarding the upcoming Regional Sales Conference. I am pleased to confirm our company reservation for 5 attendees.\n\nCould you please provide the detailed agenda and verify if vegetarian catering options are available?\n\nSincerely,\nLe Hoang Long'
      },
      {
        id: 'sub3',
        studentName: 'Vũ Minh Anh',
        studentCode: 'HV-7619',
        examTitle: 'Mini-Test Ngữ Pháp & Từ Vựng Part 5 & 6',
        classCode: 'TOEIC-K28-T246',
        type: 'quiz',
        submittedAt: '2 giờ trước',
        deadline: 'Hôm qua',
        completionRate: 100,
        duration: '28 phút 40 giây',
        correctAnswers: '28/30',
        toeicScore: '880/990 TOEIC',
        status: 'graded',
        gradeScore: '93/100',
        feedback: 'Bài làm xuất sắc! Cần lưu ý phân biệt liên từ chỉ nguyên nhân (due to + Noun Phrase vs because + Clause).'
      },
      {
        id: 'sub4',
        studentName: 'Nguyễn Thúy Hằng',
        studentCode: 'HV-9023',
        examTitle: 'ETS Actual Test 2024 - Full Mock Test (LC + RC)',
        classCode: 'ETS-K15-T357',
        type: 'quiz',
        submittedAt: 'Hôm qua',
        deadline: '23:59 20/11/2026',
        completionRate: 88,
        duration: '115 phút 00 giây',
        correctAnswers: '176/200',
        toeicScore: '815/990 TOEIC',
        status: 'graded',
        gradeScore: '88/100',
        feedback: 'Listening Part 3 & 4 bứt phá tốt. Reading Part 7 cần đẩy nhanh tốc độ quét từ khóa để kịp giờ làm 2 đoạn đọc ba cuối.'
      }
    ],
    courses: [
      {
        id: 'CRS-01',
        title: 'TOEIC Bứt Phá 750+ Toàn Diện 4 Kỹ Năng',
        level: '750+ Target',
        price: 2890000,
        description: 'Khóa học trang bị đầy đủ chiến lược xử lý bẫy nghe Part 1-4, phương pháp Skimming & Scanning bài đọc Part 7 và kỹ năng phản xạ Speaking - Writing thương mại.',
        chaptersCount: 12,
        lessonsCount: 48,
        status: 'da duyet',
        statusText: 'Đã duyệt',
        studentsCount: 342,
        rating: 4.9,
        chapters: [
          {
            id: 'ch1',
            title: 'Chương 1: Chiến thuật xử lý bẫy Listening Part 1 & 2',
            duration: '4 bài • 120 phút',
            lessons: [
              { id: 'l1', title: 'Bài 1: Phân tích tranh miêu tả hành động người & bẫy chủ thể', type: 'video', duration: 30, resource: 'Video MP4 (1080p)' },
              { id: 'l2', title: 'Bài 2: Bẫy tranh vật và thì bị động hiện tại tiếp diễn Being + V3/ed', type: 'video', duration: 25, resource: 'Video MP4 (1080p)' },
              { id: 'l3', title: 'Bài 3: Bộ Slide 120 từ vựng cốt lõi mô tả tranh thường gặp', type: 'slide', duration: 20, resource: 'Slide PDF (Full HD)' },
              { id: 'l4', title: 'Bài 4: Luyện tập 50 câu hỏi gián tiếp và câu trả lời bất ngờ Part 2', type: 'quiz', duration: 45, resource: 'ETS Practice Quiz' },
            ]
          },
          {
            id: 'ch2',
            title: 'Chương 2: Phân tích biểu đồ và hội thoại 3 người Part 3',
            duration: '5 bài • 150 phút',
            lessons: [
              { id: 'l5', title: 'Bài 1: Kỹ năng đọc trước câu hỏi và dự đoán ngữ cảnh 8 giây vàng', type: 'video', duration: 35, resource: 'Video MP4' },
              { id: 'l6', title: 'Bài 2: Chiến lược bẻ khóa dạng bài đồ thị biểu đồ và bản đồ', type: 'slide', duration: 25, resource: 'Slide PDF' },
              { id: 'l7', title: 'Bài 3: Thực hành nghe hội thoại 3 người có giọng Anh - Úc', type: 'audio', duration: 40, resource: 'Audio MP3' },
            ]
          },
          {
            id: 'ch3',
            title: 'Chương 3: Cấu trúc ngữ pháp trọng điểm Part 5 & 6',
            duration: '6 bài • 180 phút',
            lessons: [
              { id: 'l8', title: 'Bài 1: 10 bẫy cấu trúc mệnh đề quan hệ rút gọn', type: 'video', duration: 35, resource: 'Video MP4' },
              { id: 'l9', title: 'Bài 2: Tổng hợp liên từ và giới từ dễ nhầm lẫn trong hợp đồng kinh tế', type: 'slide', duration: 30, resource: 'Slide PDF' },
            ]
          },
          {
            id: 'ch4',
            title: 'Chương 4: Kỹ năng Skimming & Scanning bài đọc Part 7',
            duration: '7 bài • 210 phút',
            lessons: [
              { id: 'l10', title: 'Bài 1: Phương pháp đọc dò thông tin đoạn đơn trong 45 giây', type: 'video', duration: 40, resource: 'Video MP4' },
              { id: 'l11', title: 'Bài 2: Xử lý bài đọc kép và bài đọc ba liên hoàn Part 7', type: 'video', duration: 45, resource: 'Video MP4' },
            ]
          },
        ]
      },
      {
        id: 'CRS-02',
        title: 'Luyện Đề ETS 2024 & Giải Đề Thi Thật',
        level: 'Luyện Đề 600-800',
        price: 1950000,
        description: 'Giải chi tiết 10 đề thi thật ETS mới nhất, phân tích mọi bẫy từ vựng đồng âm, ngữ pháp nâng cao và kỹ năng phân bổ thời gian 120 phút.',
        chaptersCount: 10,
        lessonsCount: 30,
        status: 'cho duyet',
        statusText: 'Chờ duyệt',
        studentsCount: 0,
        rating: 0,
        chapters: [
          {
            id: 'ch21',
            title: 'Test 01: Full Actual Test ETS 2024 RC & LC',
            duration: '2 bài • 120 phút',
            lessons: [
              { id: 'l201', title: 'Bài 1: Thực chiến 100 câu Listening Full Test 01', type: 'audio', duration: 45, resource: 'Audio ETS 2024' },
              { id: 'l202', title: 'Bài 2: Giải chi tiết 100 câu Reading Test 01 kèm bẫy từ vựng', type: 'video', duration: 75, resource: 'Video MP4' }
            ]
          },
          {
            id: 'ch22',
            title: 'Test 02: Phân tích chuyên sâu bẫy từ vựng đồng âm',
            duration: '3 bài • 90 phút',
            lessons: [
              { id: 'l203', title: 'Bài 1: 50 cặp từ đồng âm gây mất điểm Part 1 & 2', type: 'slide', duration: 30, resource: 'Slide PDF' }
            ]
          },
        ]
      },
      {
        id: 'CRS-03',
        title: 'Chinh Phục TOEIC Speaking & Writing Tự Tin',
        level: 'SW 300+',
        price: 3200000,
        description: 'Khóa học chuyên sâu rèn luyện phát âm chuẩn, cấu trúc trả lời Speaking 3 bước và kỹ năng viết Email, Essay thương mại chuẩn quốc tế.',
        chaptersCount: 8,
        lessonsCount: 24,
        status: 'tu choi',
        statusText: 'Từ chối duyệt',
        rejectReason: 'Chất lượng video bài giảng số 3 bị rè âm thanh, vui lòng chuẩn hóa âm lượng theo tiêu chuẩn -14 LUFS.',
        studentsCount: 0,
        rating: 0,
        chapters: [
          {
            id: 'ch31',
            title: 'Chương 1: Phát âm và ngữ điệu câu hỏi đuôi',
            duration: '3 bài • 60 phút',
            lessons: [
              { id: 'l301', title: 'Bài 1: Luyện ngữ điệu lên xuống và nối âm tự nhiên', type: 'video', duration: 25, resource: 'Video MP4' }
            ]
          },
        ]
      }
    ],
    classDetails: {
      id: 'TOEIC-K28-T246',
      name: 'Lớp TOEIC Cấp Tốc 750+ (K28)',
      schedule: 'Thứ 2 - 4 - 6 (18:00 - 20:00)',
      target: 'Mục tiêu 750+ điểm chuẩn ETS',
      students: [
        { id: 'st1', name: 'Trần Bảo Ngọc', code: 'HV-9021', target: 'TOEIC 800', attendance: 96, scoreAvg: 820, status: 'Đang học' },
        { id: 'st2', name: 'Phạm Đức Duy', code: 'HV-9022', target: 'TOEIC 750', attendance: 88, scoreAvg: 740, status: 'Đang học' },
        { id: 'st3', name: 'Nguyễn Thúy Hằng', code: 'HV-9023', target: 'TOEIC 750', attendance: 100, scoreAvg: 790, status: 'Đang học' },
        { id: 'st4', name: 'Hoàng Văn Nam', code: 'HV-9024', target: 'TOEIC 850', attendance: 92, scoreAvg: 860, status: 'Đang học' },
        { id: 'st5', name: 'Lê Minh Tuấn', code: 'HV-9025', target: 'TOEIC 700', attendance: 78, scoreAvg: 680, status: 'Cần kèm cặp' },
      ],
      lessons: [
        { session: 1, title: 'Buổi 1: Định hướng đề thi TOEIC mới & Chiến thuật Part 1', status: 'Đã hoàn thành', doc: 'Slide_Buoi_01.pdf' },
        { session: 2, title: 'Buổi 2: Xử lý câu hỏi phủ định, câu hỏi gắn thẻ Part 2', status: 'Đã hoàn thành', doc: 'Vocab_Part2.docx' },
        { session: 3, title: 'Buổi 3: Luyện tập hội thoại thương mại 3 người Part 3', status: 'Sắp tới', doc: 'Audio_Practice_03.mp3' },
        { session: 4, title: 'Buổi 4: Các thì hoàn thành & cấu trúc giả định Part 5', status: 'Chưa diễn ra', doc: 'Grammar_Drills_04.pdf' },
      ],
      assignments: [
        { id: 'a1', title: 'Bài tập về nhà: Nghe chép chính tả 10 audio Part 2', deadline: '23:59 - 18/11/2026', submitted: '29/32', status: 'Đang mở' },
        { id: 'a2', title: 'Mini-Test Ngữ Pháp Part 5 & 6 (30 câu trắc nghiệm)', deadline: '23:59 - 20/11/2026', submitted: '31/32', status: 'Đang mở' },
      ]
    }
  },

  student: {
    name: 'Hoàng Văn Nam',
    code: 'HV-9024',
    email: 'nam.hoang@student.toeicmaster.vn',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    target: 'TOEIC 850+',
    enrolledCourses: [
      {
        id: 'CRS-01',
        title: 'TOEIC Bứt Phá 750+ Toàn Diện 4 Kỹ Năng',
        teacher: 'ThS. Nguyễn Minh Quân',
        progress: 75,
        totalLessons: 48,
        completedLessons: 36,
        lastAccessed: 'Bài 36: Skimming kỹ năng đọc email Part 7',
        banner: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: 'CRS-04',
        title: 'Kho 1000 Từ Vựng TOEIC Cốt Lõi Đi Thi Hay Gặp',
        teacher: 'Cô Trần Mai Lan (990 TOEIC)',
        progress: 92,
        totalLessons: 20,
        completedLessons: 18,
        lastAccessed: 'Chương 9: Finance & Investment Terms',
        banner: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80'
      }
    ],
    enrolledClasses: [
      { id: 'cls1', name: 'Lớp TOEIC Cấp Tốc 750+ (K28)', teacher: 'ThS. Nguyễn Minh Quân', schedule: 'T2 - T4 - T6 (18:00 - 20:00)', room: 'P.402 (Offline)', attendanceRate: 92 },
    ],
    certificates: [
      {
        id: 'CERT-2026-9024',
        courseName: 'Khóa TOEIC Nền Tảng Cho Người Mất Gốc (0 - 450+)',
        code: 'TM-CERT-88921-VN',
        issueDate: '15/10/2026',
        score: '585/990 TOEIC Mock Test',
        status: 'hoan thanh',
      }
    ],
    transactions: [
      { id: 'INV-2026-0089', date: '01/11/2026', course: 'TOEIC Bứt Phá 750+ Toàn Diện', amount: 2890000, method: 'VNPAY QR', status: 'Thành công', canRefund: true },
      { id: 'INV-2026-0012', date: '10/09/2026', course: 'Kho 1000 Từ Vựng TOEIC Cốt Lõi', amount: 690000, method: 'Ví MoMo', status: 'Thành công', canRefund: false },
    ]
  }
};

// ==========================================
// CẤU HÌNH MENU PHÂN HỆ
// ==========================================

const TEACHER_NAV_ITEMS = [
  { id: 'dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', icon: Layers },
  { id: 'courses', label: 'Khóa học & Điểm danh', shortLabel: 'Khóa học', icon: BookOpen },
  { id: 'grading', label: 'Giao Bài Tập & Chấm Điểm', shortLabel: 'Bài tập & Điểm', icon: CheckSquare },
  { id: 'reports', label: 'Báo cáo & Thống kê', shortLabel: 'Báo cáo', icon: FileText },
  { id: 'profile', label: 'Hồ Sơ & Tài Khoản', shortLabel: 'Cá nhân', icon: User },
];

const STUDENT_NAV_ITEMS = [
  { id: 'learning', label: 'Góc học tập & Lịch học', shortLabel: 'Học tập', icon: BookOpen },
  { id: 'commerce', label: 'Thanh toán & Lịch sử', shortLabel: 'Giao dịch', icon: CreditCard },
  { id: 'practice', label: 'Học bài & Phòng thi ETS', shortLabel: 'Học & Thi', icon: BookOpen },
  { id: 'support', href: '/ho-tro', label: 'Hỗ trợ', shortLabel: 'Hỗ trợ', icon: MessageSquare },
  { id: 'certificates', label: 'Chứng chỉ & Đánh giá', shortLabel: 'Chứng chỉ', icon: Award },
  { id: 'profile', label: 'Hồ Sơ & Đổi Mật Khẩu', shortLabel: 'Hồ sơ', icon: User },
];

// ==========================================
// COMPONENT CHÍNH TOÀN DIỆN & RESPONSIVE
// ==========================================

export default function UserPortalPage({ defaultRole = 'teacher' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  // Xác định vai trò nghiêm ngặt theo tài khoản đã đăng nhập
  const role = user?.vaiTro === ROLES.TEACHER
    ? 'teacher'
    : (user?.vaiTro === ROLES.STUDENT
      ? 'student'
      : (location.pathname.includes('giang-vien') ? 'teacher' : (location.pathname.includes('hoc-vien') ? 'student' : defaultRole)));

  const [teacherTab, setTeacherTab] = useState('dashboard');
  const [studentTab, setStudentTab] = useState('learning');
  const [studentHomeTab, setStudentHomeTab] = useState('overview');
  const [studentCommerceTab, setStudentCommerceTab] = useState('checkout');
  const [studentPracticeTab, setStudentPracticeTab] = useState('player');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dark mode
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('adminDarkMode') === 'true';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('adminDarkMode', String(darkMode));
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = role === 'teacher' ? TEACHER_NAV_ITEMS : STUDENT_NAV_ITEMS;
  const currentTab = role === 'teacher' ? teacherTab : studentTab;
  const setCurrentTab = role === 'teacher' ? setTeacherTab : setStudentTab;
  const handleStudentTabChange = (tab) => {
    if (tab === 'player' || tab === 'exam') {
      setStudentPracticeTab(tab);
      setStudentTab('practice');
      return;
    }
    if (tab === 'mylearning' || tab === 'schedule') {
      setStudentHomeTab(tab === 'schedule' ? 'schedule' : 'overview');
      setStudentTab('learning');
      return;
    }
    if (tab === 'checkout' || tab === 'history') {
      setStudentCommerceTab(tab);
      setStudentTab('commerce');
      return;
    }
    setStudentTab(tab);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 overflow-x-hidden pb-20 md:pb-6 relative">
      {/* Background trang trí nghệ thuật chuẩn thiết kế EdTech hiện đại */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 w-96 h-96 bg-blue-500/10 dark:bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />
      </div>
      
      {/* ======================================================== */}
      {/* 1. HEADER CHÍNH RESPONSIVE                                */}
      {/* ======================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-15 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Logo & Tên nền tảng */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 -ml-1 text-slate-500 hover:text-slate-900 dark:hover:text-white md:hidden rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-white shadow-md transition-all shrink-0 ${
              role === 'teacher' ? 'bg-gradient-to-br from-emerald-600 to-teal-700' : 'bg-gradient-to-br from-indigo-600 to-blue-700'
            }`}>
              {role === 'teacher' ? <Award className="w-4 h-4 sm:w-5 sm:h-5" /> : <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />}
            </div>
            
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">TOEIC Master</span>
                <span className="hidden sm:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50">
                  Chuẩn ETS
                </span>
              </div>
              <p className="hidden xs:block text-[10px] sm:text-[11px] text-slate-400 font-medium leading-none mt-0.5">
                {role === 'teacher' ? 'Cổng Nghiệp Vụ Giảng Viên' : 'Không Gian Học Tập Học Viên'}
              </p>
            </div>
          </div>

          {/* User Profile & Công cụ phải */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {role === 'student' && (
              <button
                onClick={() => navigate('/store')}
                className="p-2 rounded-lg bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-300/60 dark:border-amber-700/60 hover:bg-amber-500/20 transition-colors"
                title="Đến Cửa Hàng Bán Khóa Học"
                aria-label="Cửa hàng khóa học"
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 sm:p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Chuyển chế độ sáng/tối"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Click avatar để mở nhanh Hồ sơ cá nhân */}
            <div
              onClick={() => setCurrentTab('profile')}
              className="hidden sm:flex items-center gap-2 cursor-pointer p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              title="Xem và chỉnh sửa hồ sơ tài khoản"
            >
              <img
                src={role === 'teacher' ? MOCK_DATA.teacher.avatar : MOCK_DATA.student.avatar}
                alt="Avatar"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/20"
              />
              <div className="hidden lg:block text-left text-xs">
                <p className="font-bold text-slate-800 dark:text-slate-200 max-w-[130px] truncate hover:text-indigo-600 transition-colors">
                  {user?.hoTen || (role === 'teacher' ? MOCK_DATA.teacher.name : MOCK_DATA.student.name)}
                </p>
                <p className="text-[10px] text-slate-400">
                  {role === 'teacher' ? 'Giảng viên chính thức' : (user?.email || MOCK_DATA.student.target)}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 2. SUB-NAVIGATOR THANH CUỘN NGANG TRÊN DESKTOP/TABLET   */}
        {/* ======================================================== */}
        <div className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto py-1.5 scrollbar-none">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = item.href ? location.pathname === item.href : currentTab === item.id;
              const activeClass = role === 'teacher' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-indigo-600 text-white shadow-xs';
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.href) {
                      navigate(item.href);
                    } else {
                      setCurrentTab(item.id);
                    }
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                    active
                      ? activeClass
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{idx + 1}. {item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MENU DRAWER TRÊN MOBILE KHI NHẤP ICON HAMBURGER */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1 shadow-xl animate-in slide-in-from-top-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">Danh mục trang:</p>
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.href) {
                      navigate(item.href);
                    } else {
                      setCurrentTab(item.id);
                    }
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? role === 'teacher' ? 'bg-emerald-600 text-white font-bold' : 'bg-indigo-600 text-white font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{idx + 1}. {item.label}</span>
                  </div>
                  {active && <Check className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ======================================================== */}
      {/* 3. NỘI DUNG CHÍNH (TỐI ƯU CONTAINER & VIEW CHUẨN)         */}
      {/* ======================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3.5 sm:p-6 lg:p-8">
        {role === 'teacher' ? (
          <TeacherViews currentTab={teacherTab} setTab={setTeacherTab} />
        ) : (
          <StudentViews
            currentTab={studentTab}
            setTab={handleStudentTabChange}
            homeTab={studentHomeTab}
            setHomeTab={setStudentHomeTab}
            commerceTab={studentCommerceTab}
            setCommerceTab={setStudentCommerceTab}
            practiceTab={studentPracticeTab}
            setPracticeTab={setStudentPracticeTab}
          />
        )}
      </main>

      {/* ======================================================== */}
      {/* 4. THANH ĐIỀU HƯỚNG DƯỚI ĐÁY CHO THIẾT BỊ DI ĐỘNG (MOBILE)*/}
      {/* ======================================================== */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 md:hidden flex items-center justify-around py-1.5 px-2 shadow-lg">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = currentTab === item.id;
          const activeText = role === 'teacher' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-indigo-600 dark:text-indigo-400 font-bold';
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl text-[10px] transition-colors ${
                active ? activeText : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[58px]">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 bg-white dark:bg-slate-900 text-center text-[11px] sm:text-xs text-slate-400 px-4">
        © 2026 TOEIC Master System • Giao diện chuẩn đa thiết bị (Desktop / Tablet / Mobile).
      </footer>
    </div>
  );
}

// ====================================================================
// ==================== CÁC VIEW CỦA GIẢNG VIÊN =======================
// ====================================================================

function TeacherViews({ currentTab, setTab }) {
  switch (currentTab) {
    case 'dashboard':
      return <TeacherDashboardView setTab={setTab} />;
    case 'courses':
      return <TeacherCoursesView />;
    case 'classes':
      return <TeacherClassDetailView />;
    case 'grading':
      return <TeacherGradingView />;
    case 'schedule':
      return <TeacherScheduleView />;
    case 'reports':
      return <TeacherReportsView />;
    case 'profile':
      return <UserProfileEditView role="teacher" />;
    default:
      return <TeacherDashboardView setTab={setTab} />;
  }
}

// --- 1. Teacher Dashboard View (Kết nối Backend API MSSQL Thật) ---
function TeacherDashboardView({ setTab }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalClasses: 0,
    totalStudents: 0,
    avgAttendance: 0,
    pendingGrading: 0,
  });
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [pendingSubmissions, setPendingSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [statsRes, upcomingRes, pendingRes] = await Promise.all([
        teacherService.getDashboard().catch(err => {
          console.warn('Dashboard stats error:', err);
          return null;
        }),
        teacherService.getUpcomingClasses(5).catch(err => {
          console.warn('Upcoming classes error:', err);
          return [];
        }),
        teacherService.getPendingGrading(5).catch(err => {
          console.warn('Pending grading error:', err);
          return [];
        }),
      ]);

      if (statsRes) {
        setStats({
          totalClasses: statsRes.totalClasses ?? 0,
          totalStudents: statsRes.totalStudents ?? 0,
          avgAttendance: statsRes.avgAttendance !== undefined ? Number(statsRes.avgAttendance).toFixed(1) : '0.0',
          pendingGrading: statsRes.pendingGrading ?? 0,
        });
      }

      if (Array.isArray(upcomingRes)) {
        setUpcomingClasses(upcomingRes);
      } else if (upcomingRes?.data && Array.isArray(upcomingRes.data)) {
        setUpcomingClasses(upcomingRes.data);
      }

      if (Array.isArray(pendingRes)) {
        setPendingSubmissions(pendingRes);
      } else if (pendingRes?.data && Array.isArray(pendingRes.data)) {
        setPendingSubmissions(pendingRes.data);
      }
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const teacherName = user?.hoTen || 'Quý Giảng Viên';

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-40 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 flex items-center justify-between text-xs">
          <span>{error}</span>
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-1 font-bold underline hover:opacity-80"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* Hero chào mừng */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 rounded-2xl p-4 sm:p-6 lg:p-7 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="text-[10px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md uppercase tracking-wider">
            Bảng Điều Khiển Giảng Viên
          </span>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black mt-2 tracking-tight">
            Xin chào, {teacherName}!
          </h2>
          <p className="text-emerald-50 text-xs sm:text-sm mt-1 leading-relaxed">
            Hôm nay bạn đang phụ trách {stats.totalClasses} lớp học và có {stats.pendingGrading} bài kiểm tra / bài tập cần chấm điểm.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mt-4">
            <button
              onClick={() => setTab('grading')}
              className="px-4 py-2.5 rounded-xl bg-white text-emerald-800 text-xs font-bold hover:bg-emerald-50 transition-colors shadow-sm flex items-center justify-center gap-1.5"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Chấm ngay {stats.pendingGrading} bài chờ</span>
            </button>
            <button
              onClick={() => setTab('schedule')}
              className="px-4 py-2.5 rounded-xl bg-emerald-700/60 border border-white/20 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
            >
              <Calendar className="w-4 h-4" />
              <span>Xem lịch dạy</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Thẻ thống kê vw_lop_hoc_tong_quan responsive */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {[
          { label: 'Lớp phụ trách', val: stats.totalClasses, unit: 'lớp', icon: GraduationCap, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' },
          { label: 'Tổng số học viên', val: stats.totalStudents, unit: 'học viên', icon: User, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50' },
          { label: 'Tỉ lệ chuyên cần', val: `${stats.avgAttendance}%`, unit: 'tháng này', icon: CheckSquare, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50' },
          { label: 'Bài thi chờ chấm', val: stats.pendingGrading, unit: 'bài nộp', icon: Clock, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50' },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-1">{stat.label}</span>
                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black mt-2 text-slate-900 dark:text-white">
                {stat.val} <span className="text-[11px] font-normal text-slate-400">{stat.unit}</span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Lịch dạy sắp tới */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">Lịch dạy sắp tới (Trong ngày / Tuần)</h3>
              <p className="text-[11px] text-slate-400">Các ca học cần có mặt hoặc chuẩn bị link lớp</p>
            </div>
            <button onClick={() => setTab('schedule')} className="text-xs font-semibold text-emerald-600 hover:underline shrink-0">
              Toàn bộ lịch →
            </button>
          </div>

          <div className="space-y-2.5">
            {upcomingClasses.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                Hiện chưa có ca học nào sắp tới.
              </div>
            ) : (
              upcomingClasses.map((item) => (
                <div key={item.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/40">
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-white shrink-0 mt-0.5 ${
                      item.phong_hoc?.toLowerCase().includes('online') || item.link_hoc_online ? 'bg-blue-600' : 'bg-emerald-600'
                    }`}>
                      {item.link_hoc_online ? <Video className="w-4 h-4 sm:w-5 sm:h-5" /> : <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                        {item.ten_lop || item.name || 'Lớp học'}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1 text-[11px] text-slate-500">
                        <span className="font-semibold text-emerald-600">{item.ma_lop || item.ten_khoa_hoc || 'TOEIC'}</span>
                        <span>•</span>
                        <span>
                          {item.ngay_hoc ? new Date(item.ngay_hoc).toLocaleDateString('vi-VN') : ''} ({item.gio_bat_dau ? item.gio_bat_dau.slice(0, 5) : ''} - {item.gio_ket_thuc ? item.gio_ket_thuc.slice(0, 5) : ''})
                        </span>
                        {item.si_so !== undefined && (
                          <>
                            <span>•</span>
                            <span>{item.si_so} HV</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center w-full sm:w-auto justify-end">
                    {item.link_hoc_online ? (
                      <a
                        href={item.link_hoc_online}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 sm:flex-none text-center px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Vào lớp</span>
                      </a>
                    ) : (
                      <span className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold">
                        {item.phong_hoc || 'Phòng học'}
                      </span>
                    )}
                    <button
                      onClick={() => setTab('schedule')}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
                    >
                      Điểm danh
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Danh sách bài tập chờ chấm */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">Bài chờ chấm điểm</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold">
              {pendingSubmissions.length} bài
            </span>
          </div>

          <div className="space-y-2.5">
            {pendingSubmissions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                Không có bài thi hoặc bài tập nào chờ chấm.
              </div>
            ) : (
              pendingSubmissions.map((sub) => (
                <div key={sub.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h5 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {sub.tieu_de_bai_tap || sub.tieu_de || sub.examTitle || 'Bài kiểm tra'}
                      </h5>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        HV: <span className="font-medium text-slate-700 dark:text-slate-300">{sub.ho_ten || sub.studentName || 'Học viên'}</span> ({sub.ten_lop || sub.classCode || ''})
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      Chờ chấm
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px]">
                    <span className="text-slate-400">
                      {sub.ngay_nop ? new Date(sub.ngay_nop).toLocaleDateString('vi-VN') : ''}
                    </span>
                    <button
                      onClick={() => setTab('grading')}
                      className="font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                    >
                      <span>Chấm ngay</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- 2. Quản lý Khóa học & Biên soạn Nội dung (Kết nối Backend API MSSQL Thật) ---
function TeacherCoursesView() {
  const [activeSubTab, setActiveSubTab] = useState('curriculum');
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [contents, setContents] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isLoadingChapters, setIsLoadingChapters] = useState(false);
  const [isLoadingContents, setIsLoadingContents] = useState(false);
  const [isAddingChapter, setIsAddingChapter] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [isAddingContent, setIsAddingContent] = useState(false);
  const [newContentTitle, setNewContentTitle] = useState('');
  const [newContentType, setNewContentType] = useState('video');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tải danh sách khóa học giảng viên phụ trách
  const loadCourses = useCallback(async () => {
    setIsLoadingCourses(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getCourses();
      const list = Array.isArray(data) ? data : (data?.data || []);
      setCourses(list);
      if (list.length > 0) {
        setSelectedCourse(list[0]);
      } else {
        setSelectedCourse(null);
        setChapters([]);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách khóa học');
    } finally {
      setIsLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  // Tải danh sách chương khi chọn khóa học
  const loadChapters = useCallback(async (courseId) => {
    if (!courseId) return;
    setIsLoadingChapters(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getChapters(courseId);
      const list = Array.isArray(data) ? data : (data?.data || []);
      setChapters(list);
      setSelectedChapter(null);
      setContents([]);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách chương');
      setChapters([]);
    } finally {
      setIsLoadingChapters(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCourse?.id) {
      loadChapters(selectedCourse.id);
    }
  }, [selectedCourse, loadChapters]);

  // Tải danh sách nội dung bài học khi chọn chương
  const loadContents = useCallback(async (chapterId) => {
    if (!chapterId) return;
    setIsLoadingContents(true);
    try {
      const data = await teacherService.getContents(chapterId);
      const list = Array.isArray(data) ? data : (data?.data || []);
      setContents(list);
    } catch (err) {
      console.warn('Load contents error:', err);
      setContents([]);
    } finally {
      setIsLoadingContents(false);
    }
  }, []);

  const handleSelectChapter = (chap) => {
    setSelectedChapter(chap);
    loadContents(chap.id);
  };

  // Thêm chương mới
  const handleAddChapter = async (e) => {
    e.preventDefault();
    if (!newChapterTitle.trim() || !selectedCourse?.id) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await teacherService.createChapter(selectedCourse.id, {
        tieu_de: newChapterTitle.trim(),
        thu_tu: chapters.length + 1,
      });
      setSuccessMsg('Thêm chương mới thành công!');
      setNewChapterTitle('');
      setIsAddingChapter(false);
      await loadChapters(selectedCourse.id);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tạo chương mới');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xóa chương
  const handleDeleteChapter = async (chapterId, e) => {
    e.stopPropagation();
    if (!window.confirm('Bạn có chắc chắn muốn xóa chương này?')) return;
    setErrorMsg(null);
    try {
      await teacherService.deleteChapter(selectedCourse.id, chapterId);
      setSuccessMsg('Đã xóa chương thành công!');
      await loadChapters(selectedCourse.id);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể xóa chương này (Có thể nội dung đã có học viên học).');
    }
  };

  // Thêm nội dung bài học
  const handleAddContent = async (e) => {
    e.preventDefault();
    if (!newContentTitle.trim() || !selectedChapter?.id) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await teacherService.createContent(selectedChapter.id, {
        tieu_de: newContentTitle.trim(),
        loai_noi_dung: newContentType,
        thu_tu: contents.length + 1,
      });
      setSuccessMsg('Thêm bài học mới thành công!');
      setNewContentTitle('');
      setIsAddingContent(false);
      await loadContents(selectedChapter.id);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tạo bài học');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xóa bài học
  const handleDeleteContent = async (contentId) => {
    if (!window.confirm('Bạn có chắc muốn xóa bài học này?')) return;
    try {
      await teacherService.deleteContent(contentId);
      setSuccessMsg('Đã xóa bài học thành công!');
      if (selectedChapter?.id) {
        await loadContents(selectedChapter.id);
      }
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể xóa bài học này (Đã có tiến độ học tập).');
    }
  };

  if (isLoadingCourses) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-60 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(n => (
            <div key={n} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Tiêu đề & Chuyển đổi tab gộp: Khóa Học & Đề Cương <-> Điểm Danh */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>Quản Lý Khóa Học & Điểm Danh Buổi Học</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
              Gộp Phân Hệ
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Biên soạn nội dung bài giảng đề cương, tải video/slide và quản lý chuyên cần học viên tại lớp
          </p>
        </div>

        {/* Thanh chuyển đổi tab phụ */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl self-start md:self-auto border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveSubTab('curriculum')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'curriculum'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Khóa Học & Đề Cương</span>
          </button>
          <button
            onClick={() => setActiveSubTab('attendance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'attendance'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Điểm Danh Theo Buổi Học</span>
          </button>
        </div>
        <button
          onClick={loadCourses}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {/* Danh sách khóa học */}
      {courses.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          Bạn chưa được phân công hoặc chưa tạo khóa học nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {courses.map((course) => {
            const isSelected = selectedCourse?.id === course.id;
            const statusLabel = course.trang_thai === 'da duyet' ? 'Đã duyệt' : (course.trang_thai === 'cho duyet' ? 'Chờ duyệt' : 'Từ chối');
            return (
              <div
                key={course.id}
                onClick={() => setSelectedCourse(course)}
                className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/20 shadow-md ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {course.ma_khoa_hoc || course.cap_do || 'Khóa học'}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                    course.trang_thai === 'da duyet' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                    course.trang_thai === 'cho duyet' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' :
                    'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                  }`}>
                    {course.trang_thai === 'da duyet' && <CheckCircle className="w-3 h-3" />}
                    {course.trang_thai === 'cho duyet' && <Clock className="w-3 h-3" />}
                    {course.trang_thai === 'tu choi' && <AlertCircle className="w-3 h-3" />}
                    <span>{statusLabel}</span>
                  </span>
                </div>

                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-2.5 line-clamp-1">{course.ten_khoa_hoc || course.title}</h4>
                <p className="text-xs text-slate-400 mt-1">
                  {course.so_chuong !== undefined ? `${course.so_chuong} chương` : ''} {course.so_bai_hoc !== undefined ? `• ${course.so_bai_hoc} bài học` : ''}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Khu vực biên soạn chương & nội dung */}
      {selectedCourse && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
            <div>
              <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider">Đang biên soạn đề cương</span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">{selectedCourse.ten_khoa_hoc || selectedCourse.title}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsAddingChapter(true)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm chương</span>
              </button>
            </div>
          </div>

          {isAddingChapter && (
            <form onSubmit={handleAddChapter} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-emerald-500/40 space-y-2.5">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase">Tên chương học mới</h4>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="VD: Chương 1: Nghe hiểu Part 1..."
                  value={newChapterTitle}
                  onChange={(e) => setNewChapterTitle(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-emerald-500"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Đang lưu...' : 'Lưu'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingChapter(false)}
                    className="flex-1 sm:flex-none px-3 py-2 text-slate-500 text-xs hover:bg-slate-200 rounded-xl"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-slate-400">
              Danh sách chương học ({chapters.length}):
            </p>
            {isLoadingChapters ? (
              <div className="text-center py-4 text-xs text-slate-400">Đang tải danh sách chương...</div>
            ) : chapters.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                Khóa học chưa có chương nào. Hãy bấm "Thêm chương" để bắt đầu.
              </div>
            ) : (
              chapters.map((chap, idx) => (
                <div
                  key={chap.id}
                  onClick={() => handleSelectChapter(chap)}
                  className={`p-3 sm:p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedChapter?.id === chap.id
                      ? 'border-emerald-500 bg-emerald-50/10 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                          {chap.tieu_de || chap.title}
                        </h5>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {chap.so_bai_hoc !== undefined ? `${chap.so_bai_hoc} bài học` : 'Nhấp để xem nội dung'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedChapter(chap);
                          setIsAddingContent(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-200"
                      >
                        + Bài
                      </button>
                      <button
                        onClick={(e) => handleDeleteChapter(chap.id, e)}
                        className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        title="Xóa chương"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Danh sách nội dung con khi chọn chương */}
                  {selectedChapter?.id === chap.id && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                        <span>Nội dung bài học:</span>
                        <button
                          onClick={() => setIsAddingContent(!isAddingContent)}
                          className="text-emerald-600 hover:underline"
                        >
                          + Thêm bài học mới
                        </button>
                      </div>

                      {isAddingContent && (
                        <form onSubmit={handleAddContent} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border space-y-2">
                          <input
                            type="text"
                            placeholder="Tiêu đề bài học..."
                            value={newContentTitle}
                            onChange={(e) => setNewContentTitle(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                          <div className="flex gap-2">
                            <select
                              value={newContentType}
                              onChange={(e) => setNewContentType(e.target.value)}
                              className="px-2 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                            >
                              <option value="video">Video</option>
                              <option value="tai lieu">Tài liệu</option>
                              <option value="bai tap">Bài tập</option>
                              <option value="am thanh">Âm thanh</option>
                            </select>
                            <button
                              type="submit"
                              disabled={isSubmitting}
                              className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg"
                            >
                              Lưu bài
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsAddingContent(false)}
                              className="px-2 py-1 text-slate-400 text-xs"
                            >
                              Hủy
                            </button>
                          </div>
                        </form>
                      )}

                      {isLoadingContents ? (
                        <div className="text-xs text-slate-400 py-2">Đang tải bài học...</div>
                      ) : contents.length === 0 ? (
                        <div className="text-xs text-slate-400 py-2">Chưa có bài học nào trong chương này.</div>
                      ) : (
                        contents.map((item) => (
                          <div key={item.id} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <FileText className="w-3.5 h-3.5 text-indigo-500" />
                              <span className="font-semibold text-slate-800 dark:text-slate-200">{item.tieu_de}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                {item.loai_noi_dung || item.loai}
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteContent(item.id)}
                              className="text-slate-400 hover:text-red-500 p-1"
                              title="Xóa bài học"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --- 3. Quản lý Lớp học chi tiết (Kết nối Backend API MSSQL Thật) ---
function TeacherClassDetailView() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [subTab, setSubTab] = useState('students');
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);
  const [isLoadingSubData, setIsLoadingSubData] = useState(false);
  const [isAddingAssignment, setIsAddingAssignment] = useState(false);
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentDesc, setNewAssignmentDesc] = useState('');
  const [newAssignmentDeadline, setNewAssignmentDeadline] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tải danh sách lớp học giảng viên phụ trách
  const loadClasses = useCallback(async () => {
    setIsLoadingClasses(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getClasses();
      const list = Array.isArray(data) ? data : (data?.data || []);
      setClasses(list);
      if (list.length > 0) {
        setSelectedClass(list[0]);
      } else {
        setSelectedClass(null);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách lớp học');
    } finally {
      setIsLoadingClasses(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  // Tải dữ liệu con theo tab và lớp đang chọn
  const loadSubData = useCallback(async () => {
    if (!selectedClass?.id) return;
    setIsLoadingSubData(true);
    setErrorMsg(null);
    try {
      if (subTab === 'students') {
        const data = await teacherService.getClassStudents(selectedClass.id);
        const list = Array.isArray(data) ? data : (data?.data || []);
        setStudents(list);
      } else if (subTab === 'assignments') {
        const data = await teacherService.getAssignments(selectedClass.id);
        const list = Array.isArray(data) ? data : (data?.data || []);
        setAssignments(list);
      } else if (subTab === 'lessons') {
        const data = await teacherService.getSchedules({ classId: selectedClass.id });
        const list = Array.isArray(data) ? data : (data?.data || []);
        setSchedules(list);
      }
    } catch (err) {
      console.warn('Sub data error:', err);
    } finally {
      setIsLoadingSubData(false);
    }
  }, [selectedClass, subTab]);

  useEffect(() => {
    loadSubData();
  }, [loadSubData]);

  // Giao bài tập mới
  const handleAddAssignment = async (e) => {
    e.preventDefault();
    if (!newAssignmentTitle.trim() || !selectedClass?.id) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const deadlineVal = newAssignmentDeadline ? new Date(newAssignmentDeadline).toISOString() : new Date(Date.now() + 7 * 86400000).toISOString();
      await teacherService.createAssignment(selectedClass.id, {
        tieu_de: newAssignmentTitle.trim(),
        mo_ta: newAssignmentDesc.trim() || 'Bài tập rèn luyện kỹ năng',
        han_nop: deadlineVal,
      });
      setSuccessMsg('Giao bài tập mới thành công!');
      setNewAssignmentTitle('');
      setNewAssignmentDesc('');
      setNewAssignmentDeadline('');
      setIsAddingAssignment(false);
      await loadSubData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tạo bài tập');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingClasses) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (classes.length === 0) {
    return (
      <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        Bạn hiện chưa được phân công phụ trách lớp học nào.
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {/* Bộ chọn lớp phụ trách nếu có nhiều lớp */}
      {classes.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Chọn lớp:</span>
          {classes.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClass(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedClass?.id === c.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              {c.ten_lop}
            </button>
          ))}
        </div>
      )}

      {/* Banner lớp */}
      {selectedClass && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                {selectedClass.ma_lop || selectedClass.ten_khoa_hoc || 'TOEIC'}
              </span>
              <span className="text-xs text-slate-400">
                • {selectedClass.ngay_bat_dau ? new Date(selectedClass.ngay_bat_dau).toLocaleDateString('vi-VN') : ''} - {selectedClass.ngay_ket_thuc ? new Date(selectedClass.ngay_ket_thuc).toLocaleDateString('vi-VN') : ''}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-1">
              {selectedClass.ten_lop}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sĩ số tối đa: {selectedClass.si_so_toi_da || 30} • Trạng thái: {selectedClass.trang_thai || 'Đang mở'}
            </p>
          </div>

          {/* Tab chuyển đổi */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 overflow-x-auto scrollbar-none w-full sm:w-auto">
            {[
              { id: 'students', label: 'Học viên', count: students.length },
              { id: 'lessons', label: 'Lịch học', count: schedules.length },
              { id: 'assignments', label: 'Bài tập & Quiz', count: assignments.length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  subTab === tab.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tab 1: Học viên ghi danh */}
      {subTab === 'students' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
              Danh sách học viên ghi danh ({students.length})
            </h4>
            <button
              onClick={() => alert('Xuất danh sách học viên dạng Excel')}
              className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất Excel</span>
            </button>
          </div>

          {isLoadingSubData ? (
            <div className="text-center py-8 text-xs text-slate-400">Đang tải danh sách học viên...</div>
          ) : students.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              Lớp học chưa có học viên nào ghi danh.
            </div>
          ) : (
            <>
              {/* Dạng Cards trên Mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:hidden">
                {students.map((st) => (
                  <div key={st.id || st.hoc_vien_id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-bold text-xs text-slate-900 dark:text-white">{st.ho_ten || st.name}</h5>
                        <span className="text-[10px] text-slate-400">{st.email || st.code}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {st.trang_thai_ghi_danh || 'Đang học'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-slate-400">SĐT: <strong className="text-slate-700 dark:text-slate-300">{st.so_dien_thoai || 'Chưa cập nhật'}</strong></span>
                      <span className="text-slate-400">Ngày ghi danh: <strong>{st.ngay_ghi_danh ? new Date(st.ngay_ghi_danh).toLocaleDateString('vi-VN') : ''}</strong></span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dạng Table trên Tablet & Desktop */}
              <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Họ và Tên</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Số điện thoại</th>
                      <th className="py-3 px-4">Ngày ghi danh</th>
                      <th className="py-3 px-4">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {students.map((st) => (
                      <tr key={st.id || st.hoc_vien_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          {st.ho_ten || st.name}
                        </td>
                        <td className="py-3 px-4 text-slate-500">{st.email}</td>
                        <td className="py-3 px-4 text-slate-500">{st.so_dien_thoai || '-'}</td>
                        <td className="py-3 px-4 text-slate-500">
                          {st.ngay_ghi_danh ? new Date(st.ngay_ghi_danh).toLocaleDateString('vi-VN') : '-'}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {st.trang_thai_ghi_danh || 'Đang học'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Lịch học */}
      {subTab === 'lessons' && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
              Lịch học các buổi ({schedules.length})
            </h4>
          </div>
          {isLoadingSubData ? (
            <div className="text-center py-8 text-xs text-slate-400">Đang tải lịch học...</div>
          ) : schedules.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              Chưa có lịch học nào được xếp cho lớp này.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {schedules.map((sch, idx) => (
                <div key={sch.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-600">Buổi #{idx + 1}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                      {sch.ngay_hoc ? new Date(sch.ngay_hoc).toLocaleDateString('vi-VN') : ''}
                    </span>
                  </div>
                  <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                    {sch.gio_bat_dau?.slice(0, 5)} - {sch.gio_ket_thuc?.slice(0, 5)}
                  </h5>
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Phòng: <strong className="text-slate-700 dark:text-slate-300">{sch.phong_hoc || 'Phòng học'}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Bài tập & Quiz */}
      {subTab === 'assignments' && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
              Bài tập & Quiz ({assignments.length})
            </h4>
            <button
              onClick={() => setIsAddingAssignment(!isAddingAssignment)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Giao bài mới</span>
            </button>
          </div>

          {isAddingAssignment && (
            <form onSubmit={handleAddAssignment} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-indigo-400 space-y-3">
              <h5 className="font-bold text-xs text-slate-900 dark:text-white">Tạo bài tập mới cho lớp</h5>
              <input
                type="text"
                placeholder="Tiêu đề bài tập..."
                value={newAssignmentTitle}
                onChange={(e) => setNewAssignmentTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <textarea
                rows={2}
                placeholder="Mô tả / Yêu cầu bài tập..."
                value={newAssignmentDesc}
                onChange={(e) => setNewAssignmentDesc(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <div className="flex flex-col sm:flex-row gap-2 items-center">
                <input
                  type="datetime-local"
                  value={newAssignmentDeadline}
                  onChange={(e) => setNewAssignmentDeadline(e.target.value)}
                  className="w-full sm:w-auto px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang tạo...' : 'Lưu bài tập'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingAssignment(false)}
                  className="px-3 py-1.5 text-slate-400 text-xs"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {isLoadingSubData ? (
            <div className="text-center py-8 text-xs text-slate-400">Đang tải bài tập...</div>
          ) : assignments.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              Lớp chưa có bài tập nào. Hãy bấm "Giao bài mới" để tạo.
            </div>
          ) : (
            <div className="space-y-2.5">
              {assignments.map((asg) => (
                <div key={asg.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{asg.tieu_de || asg.title}</h5>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-400">
                      <span>Hạn nộp: <strong className="text-amber-600">{asg.han_nop ? new Date(asg.han_nop).toLocaleString('vi-VN') : 'Không giới hạn'}</strong></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={async () => {
                        if (window.confirm('Bạn có chắc muốn xóa bài tập này?')) {
                          try {
                            await teacherService.deleteAssignment(asg.id);
                            setSuccessMsg('Đã xóa bài tập');
                            await loadSubData();
                            setTimeout(() => setSuccessMsg(null), 3000);
                          } catch (err) {
                            setErrorMsg(err.message || 'Không thể xóa bài tập');
                          }
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100"
                      title="Xóa bài tập"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --- 4. Ngân hàng Đề thi & Chấm điểm 4 Kỹ Năng (Kết nối Backend API MSSQL Thật) ---
function TeacherGradingView() {
  const [pendingList, setPendingList] = useState([]);
  const [selectedSub, setSelectedSub] = useState(null);
  const [gradeScore, setGradeScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const loadPendingList = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getGradingPending();
      const list = Array.isArray(data) ? data : (data?.data || []);
      setPendingList(list);
      if (list.length > 0) {
        setSelectedSub(list[0]);
        setGradeScore(list[0].diem !== null && list[0].diem !== undefined ? String(list[0].diem) : '');
        setFeedback(list[0].nhan_xet || '');
      } else {
        setSelectedSub(null);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách bài chờ chấm');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPendingList();
  }, [loadPendingList]);

  const handleSelectSub = (sub) => {
    setSelectedSub(sub);
    setGradeScore(sub.diem !== null && sub.diem !== undefined ? String(sub.diem) : '');
    setFeedback(sub.nhan_xet || '');
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!selectedSub?.id) return;
    const scoreNum = Number(gradeScore);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      setErrorMsg('Điểm số phải là số từ 0 đến 100');
      return;
    }
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await teacherService.gradeSubmission(selectedSub.id, {
        diem: scoreNum,
        nhan_xet: feedback.trim() || 'Đã chấm điểm hoàn tất.',
      });
      setSuccessMsg('Đã lưu điểm và gửi nhận xét thành công!');
      setTimeout(() => setSuccessMsg(null), 3000);
      await loadPendingList();
    } catch (err) {
      setErrorMsg(err.message || 'Lưu điểm thất bại');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-60 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="lg:col-span-2 h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Tiêu đề & Nút Giao Bài Tập Mới */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Ngân hàng Đề thi & Chấm điểm 4 Kỹ Năng</h2>
          <p className="text-xs text-slate-400 mt-0.5">Chấm bài nộp trực tiếp của học viên và nhập điểm chuẩn</p>
        </div>

        <button
          onClick={loadPendingList}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {pendingList.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          Hiện tại không có bài nộp nào đang chờ chấm điểm. Tất cả bài thi đã được hoàn tất!
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Danh sách bài nộp */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 shadow-xs space-y-2.5">
            <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider">
              Danh sách bài nộp ({pendingList.length})
            </h4>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {pendingList.map((sub) => {
                const isSelected = selectedSub?.id === sub.id;
                return (
                  <div
                    key={sub.id}
                    onClick={() => handleSelectSub(sub)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/30 ring-1 ring-emerald-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600">
                        {sub.ten_lop || sub.classCode || 'Lớp học'}
                      </span>
                      <span className="text-amber-600 font-bold">Chưa chấm</span>
                    </div>
                    <h5 className="font-bold text-xs text-slate-900 dark:text-white mt-1.5">
                      {sub.ho_ten || sub.studentName || 'Học viên'}
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                      {sub.tieu_de_bai_tap || sub.tieu_de || sub.examTitle || 'Bài làm'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Khung chấm điểm chi tiết */}
          {selectedSub && (
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-4 sm:space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
                <div>
                  <span className="text-xs font-bold text-emerald-600">
                    {selectedSub.ten_lop || selectedSub.classCode || 'Lớp học'}
                  </span>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white mt-0.5">
                    Chấm bài: {selectedSub.tieu_de_bai_tap || selectedSub.tieu_de || selectedSub.examTitle || 'Bài tập'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Học viên: <strong className="text-slate-700 dark:text-slate-300">{selectedSub.ho_ten || selectedSub.studentName}</strong> • Nộp lúc: {selectedSub.ngay_nop ? new Date(selectedSub.ngay_nop).toLocaleString('vi-VN') : '-'}
                  </p>
                </div>
              </div>

              {/* File nộp bài của học viên */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Nội dung / File bài làm của học viên:</span>
                </h5>
                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                  {selectedSub.duong_dan_file ? (
                    <a
                      href={selectedSub.duong_dan_file}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 underline font-medium flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Xem file bài làm: {selectedSub.duong_dan_file}</span>
                    </a>
                  ) : (
                    <p className="text-slate-500 italic">Học viên nộp trực tuyến qua hệ thống.</p>
                  )}
                </div>
              </div>

              {/* Form chấm điểm */}
              <form onSubmit={handleSaveGrade} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Điểm số (Thang 0 - 100):
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    placeholder="VD: 85"
                    value={gradeScore}
                    onChange={(e) => setGradeScore(e.target.value)}
                    className="w-32 px-3 py-1.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold text-emerald-600 focus:outline-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Lời nhận xét & Góp ý:
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Nhập nhận xét chi tiết cho học viên..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-emerald-500 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSaving ? 'Đang lưu điểm...' : 'Xác nhận & Lưu điểm'}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --- 5. Lịch giảng dạy & Điểm danh (Kết nối Backend API MSSQL Thật) ---
function TeacherScheduleView() {
  const [schedules, setSchedules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [attendanceList, setAttendanceList] = useState([]);
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(false);
  const [isSavingAttendance, setIsSavingAttendance] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const loadSchedules = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getSchedules();
      const list = Array.isArray(data) ? data : (data?.data || []);
      setSchedules(list);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải lịch dạy');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  // Mở modal điểm danh
  const handleOpenAttendance = async (sch) => {
    setSelectedSchedule(sch);
    setIsAttendanceModalOpen(true);
    setIsLoadingAttendance(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getAttendance(sch.id);
      const list = Array.isArray(data) ? data : (data?.data || []);
      setAttendanceList(list.map(st => ({
        ...st,
        status: st.trang_thai === 'co mat' ? 'present' : (st.trang_thai === 'di tre' ? 'late' : 'absent'),
      })));
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách điểm danh');
    } finally {
      setIsLoadingAttendance(false);
    }
  };

  const updateAttendanceStatus = (studentId, newStatus) => {
    setAttendanceList(prev =>
      prev.map(item => (item.id === studentId || item.hoc_vien_id === studentId ? { ...item, status: newStatus } : item))
    );
  };

  // Lưu điểm danh vào CSDL SQL Server
  const handleSaveAttendance = async () => {
    if (!selectedSchedule?.id) return;
    setIsSavingAttendance(true);
    setErrorMsg(null);
    try {
      const payload = attendanceList.map(st => ({
        hoc_vien_id: st.hoc_vien_id || st.id,
        trang_thai: st.status === 'present' ? 'co mat' : (st.status === 'late' ? 'di tre' : 'vang mat'),
      }));
      await teacherService.saveAttendance(selectedSchedule.id, payload);
      setSuccessMsg('Đã lưu dữ liệu điểm danh thành công!');
      setIsAttendanceModalOpen(false);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể lưu điểm danh (Không được điểm danh ngày tương lai).');
    } finally {
      setIsSavingAttendance(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-60 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="space-y-3">
          {[1, 2, 3].map(n => (
            <div key={n} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Lịch Giảng Dạy & Điểm Danh Nhanh</h2>
          <p className="text-xs text-slate-400 mt-0.5">Theo dõi lịch dạy và thực hiện điểm danh học viên</p>
        </div>
        <button
          onClick={loadSchedules}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {/* Danh sách ca học */}
      <div className="space-y-3">
        {schedules.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            Hiện tại bạn chưa có lịch giảng dạy nào được phân công.
          </div>
        ) : (
          schedules.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-emerald-600">{item.ma_lop || item.ten_lop || 'Lớp học'}</span>
                  <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white mt-0.5">
                    {item.ten_lop || 'Buổi học'}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-400">
                    <span>{item.ngay_hoc ? new Date(item.ngay_hoc).toLocaleDateString('vi-VN') : ''}</span>
                    <span>•</span>
                    <span>{item.gio_bat_dau?.slice(0, 5)} - {item.gio_ket_thuc?.slice(0, 5)}</span>
                    <span>•</span>
                    <span>{item.phong_hoc || 'Phòng học'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                {item.link_hoc_online ? (
                  <a
                    href={item.link_hoc_online}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Vào lớp</span>
                  </a>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold">
                    {item.phong_hoc || 'Phòng học'}
                  </span>
                )}
                <button
                  onClick={() => handleOpenAttendance(item)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  Điểm danh
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal điểm danh */}
      {isAttendanceModalOpen && selectedSchedule && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  Điểm danh buổi học: {selectedSchedule.ten_lop}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Ngày: {selectedSchedule.ngay_hoc ? new Date(selectedSchedule.ngay_hoc).toLocaleDateString('vi-VN') : ''} ({selectedSchedule.gio_bat_dau?.slice(0, 5)} - {selectedSchedule.gio_ket_thuc?.slice(0, 5)})
                </p>
              </div>
              <button onClick={() => setIsAttendanceModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {isLoadingAttendance ? (
              <div className="text-center py-8 text-xs text-slate-400">Đang tải danh sách học viên...</div>
            ) : attendanceList.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">Không có học viên nào được ghi nhận cho buổi này.</div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {attendanceList.map((st) => (
                  <div key={st.id || st.hoc_vien_id} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h5 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {st.ho_ten || st.name}
                      </h5>
                      <span className="text-[10px] text-slate-400">{st.email || st.code}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {[
                        { key: 'present', label: 'Có mặt', color: 'bg-emerald-600 text-white' },
                        { key: 'late', label: 'Trễ', color: 'bg-amber-500 text-white' },
                        { key: 'absent', label: 'Vắng', color: 'bg-red-500 text-white' },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => updateAttendanceStatus(st.id || st.hoc_vien_id, opt.key)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                            st.status === opt.key ? opt.color : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsAttendanceModalOpen(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={isSavingAttendance || attendanceList.length === 0}
                onClick={handleSaveAttendance}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
              >
                {isSavingAttendance ? 'Đang lưu...' : 'Lưu điểm danh'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- 6. Báo cáo & Thống kê (Kết nối Backend API MSSQL Thật) ---
function TeacherReportsView() {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const loadReport = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getOverviewReport();
      setOverview(data);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải báo cáo');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleCreateReport = async () => {
    setIsExporting(true);
    try {
      await teacherService.createReport({
        loai_bao_cao: 'khoa hoc',
        tieu_de: 'Báo cáo hiệu suất giảng dạy TOEIC',
        du_lieu: overview,
      });
      setSuccessMsg('Đã tạo và lưu báo cáo vào hệ thống!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tạo báo cáo');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-60 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(n => (
            <div key={n} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Báo Cáo & Thống Kê Giảng Dạy</h2>
          <p className="text-xs text-slate-400 mt-0.5">Trích xuất tình hình chuyên cần và kết quả đào tạo thực tế từ SQL Server</p>
        </div>
        <button
          onClick={handleCreateReport}
          disabled={isExporting}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? 'Đang tạo...' : 'Lưu Báo Cáo'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Tỉ lệ chuyên cần</h4>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600">
            {overview?.avgAttendance !== undefined ? `${Number(overview.avgAttendance).toFixed(1)}%` : '0.0%'}
          </p>
          <p className="text-[11px] text-slate-400">Tỉ lệ điểm danh có mặt thực tế trên toàn bộ ca dạy.</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Tổng số học viên</h4>
          <p className="text-2xl sm:text-3xl font-black text-indigo-600">
            {overview?.totalStudents || 0} học viên
          </p>
          <p className="text-[11px] text-slate-400">Tổng số học viên đang theo học tại các lớp của bạn.</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Tổng số lớp phụ trách</h4>
          <p className="text-2xl sm:text-3xl font-black text-amber-500">
            {overview?.totalClasses || 0} lớp
          </p>
          <p className="text-[11px] text-slate-400">Số lớp học đang được phân công giảng dạy.</p>
        </div>
      </div>
    </div>
  );
}

// --- 7. Hồ sơ cá nhân & Hỗ trợ Admin (Kết nối Backend API MSSQL Thật) ---
function TeacherProfileSupportView() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketContent, setTicketContent] = useState('');
  const [ticketPriority, setTicketPriority] = useState('trung binh');
  const [tickets, setTickets] = useState([]);
  const [isSendingTicket, setIsSendingTicket] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Tải hồ sơ và danh sách ticket
  const loadProfileAndTickets = useCallback(async () => {
    setIsLoadingProfile(true);
    setErrorMsg(null);
    try {
      const [profileRes, ticketsRes] = await Promise.all([
        teacherService.getProfile().catch(err => {
          console.warn('Profile fetch error:', err);
          return null;
        }),
        teacherService.getTickets().catch(err => {
          console.warn('Tickets fetch error:', err);
          return [];
        }),
      ]);

      if (profileRes) {
        setProfile(profileRes);
      }
      setTickets(Array.isArray(ticketsRes) ? ticketsRes : (ticketsRes?.data || []));
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải thông tin hồ sơ');
    } finally {
      setIsLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    loadProfileAndTickets();
  }, [loadProfileAndTickets]);

  // Đổi mật khẩu
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      setErrorMsg('Vui lòng nhập đầy đủ mật khẩu cũ và mới');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('Mật khẩu mới phải có tối thiểu 6 ký tự');
      return;
    }
    setIsChangingPassword(true);
    setErrorMsg(null);
    try {
      await teacherService.changePassword({
        matKhauHienTai: oldPassword,
        matKhauMoi: newPassword,
      });
      setSuccessMsg('Đổi mật khẩu thành công!');
      setOldPassword('');
      setNewPassword('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Mật khẩu hiện tại không chính xác');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Gửi ticket hỗ trợ tới Admin
  const handleSendTicket = async (e) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketContent.trim()) {
      setErrorMsg('Vui lòng điền tiêu đề và nội dung ticket');
      return;
    }
    setIsSendingTicket(true);
    setErrorMsg(null);
    try {
      await teacherService.createTicket({
        tieu_de: ticketSubject.trim(),
        noi_dung: ticketContent.trim(),
        muc_do_uu_tien: ticketPriority,
      });
      setSuccessMsg('Gửi ticket hỗ trợ tới Admin thành công!');
      setTicketSubject('');
      setTicketContent('');
      await loadProfileAndTickets();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Gửi ticket thất bại');
    } finally {
      setIsSendingTicket(false);
    }
  };

  const displayName = profile?.ho_ten || user?.hoTen || 'Giảng viên';
  const displayEmail = profile?.email || user?.email || '';
  const displayPhone = profile?.so_dien_thoai || 'Chưa cập nhật';

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Hồ Sơ & Trung Tâm Hỗ Trợ Giảng Viên</h2>
        <p className="text-xs text-slate-400 mt-0.5">Cập nhật thông tin giảng viên và gửi ticket hỗ trợ tới Admin</p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="font-bold underline ml-2">Đóng</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Thông tin tài khoản & đổi mật khẩu */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white pb-2.5 border-b border-slate-100 dark:border-slate-800">
            Thông tin tài khoản
          </h3>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xl ring-2 ring-emerald-500/30 shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">{displayName}</h4>
              <p className="text-[11px] text-slate-500">Giảng viên TOEIC Master</p>
              <p className="text-[11px] text-emerald-600 font-mono mt-0.5 truncate">{displayEmail}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">SĐT: {displayPhone}</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300">Đổi mật khẩu</h4>
            <input
              type="password"
              placeholder="Mật khẩu hiện tại"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="password"
              placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <button
              type="submit"
              disabled={isChangingPassword}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors disabled:opacity-50"
            >
              {isChangingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </button>
          </form>
        </div>

        {/* Gửi ticket hỗ trợ tới Admin */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-3.5">
          <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Gửi Ticket Hỗ Trợ Tới Admin</span>
          </h3>

          <form onSubmit={handleSendTicket} className="space-y-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Mức độ ưu tiên:</label>
              <select
                value={ticketPriority}
                onChange={(e) => setTicketPriority(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="thap">Thấp</option>
                <option value="trung binh">Trung bình</option>
                <option value="cao">Cao</option>
                <option value="khan cap">Khẩn cấp</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Tiêu đề:</label>
              <input
                type="text"
                placeholder="VD: Cần hỗ trợ tài liệu giảng dạy..."
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Nội dung chi tiết:</label>
              <textarea
                rows={3}
                placeholder="Mô tả cụ thể sự cố hoặc yêu cầu cần hỗ trợ..."
                value={ticketContent}
                onChange={(e) => setTicketContent(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSendingTicket}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSendingTicket ? "Đang gửi..." : "Gửi Ticket"}</span>
            </button>
          </form>

          {tickets.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              <h5 className="text-[11px] font-bold text-slate-400 uppercase">Ticket đã gửi gần đây:</h5>
              {tickets.slice(0, 3).map((t) => (
                <div key={t.id} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[200px]">{t.tieu_de}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${t.trang_thai === "da giai quyet" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                    {t.trang_thai || "Chờ xử lý"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Hồ sơ & Đổi mật khẩu dùng chung (Giảng viên nối SQL Server thật) ---
function UserProfileEditView({ role = 'student' }) {
  const { user, updateUser } = useAuth();
  const isTeacher = role === 'teacher';
  const [hoTen, setHoTen] = useState(user?.hoTen || '');
  const [soDienThoai, setSoDienThoai] = useState(user?.soDienThoai || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (!isTeacher) return;
    teacherService.getProfile()
      .then((data) => {
        if (data) {
          setHoTen(data.hoTen || data.ho_ten || '');
          setSoDienThoai(data.soDienThoai || data.so_dien_thoai || '');
        }
      })
      .catch(() => {});
  }, [isTeacher]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      if (isTeacher) {
        const updated = await teacherService.updateProfile({ hoTen, soDienThoai });
        if (updateUser) {
          updateUser({ hoTen: updated?.hoTen || hoTen, soDienThoai: updated?.soDienThoai || soDienThoai });
        }
      } else if (updateUser) {
        updateUser({ hoTen, soDienThoai });
      }
      setMsg('Cập nhật hồ sơ thành công!');
    } catch (error) {
      setErr(error.message || 'Cập nhật hồ sơ thất bại');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      setErr('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới');
      return;
    }
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      if (isTeacher) {
        await teacherService.changePassword({ matKhauCu: oldPassword, matKhauMoi: newPassword });
      }
      setMsg('Đổi mật khẩu thành công!');
      setOldPassword('');
      setNewPassword('');
    } catch (error) {
      setErr(error.message || 'Đổi mật khẩu thất bại');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Hồ Sơ Tài Khoản</h2>
        <p className="text-xs text-slate-400 mt-0.5">Cập nhật thông tin cá nhân và mật khẩu bảo mật</p>
      </div>

      {err && <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 text-xs text-red-700">{err}</div>}
      {msg && <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-xs text-emerald-700">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">Thông tin cá nhân</h3>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Email</label>
            <input type="text" disabled value={user?.email || ''} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Họ và tên</label>
            <input type="text" value={hoTen} onChange={(e) => setHoTen(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Số điện thoại</label>
            <input type="text" value={soDienThoai} onChange={(e) => setSoDienThoai(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          </div>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl disabled:opacity-50">
            {saving ? 'Đang lưu...' : 'Lưu thông tin'}
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">Đổi mật khẩu</h3>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Mật khẩu hiện tại</label>
            <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Mật khẩu mới (tối thiểu 8 ký tự)</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          </div>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl disabled:opacity-50">
            {saving ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ====================================================================
// ==================== CÁC VIEW CỦA HỌC VIÊN =========================
// ====================================================================

function StudentViews({
  currentTab,
  setTab,
  homeTab,
  setHomeTab,
  commerceTab,
  setCommerceTab,
  practiceTab,
  setPracticeTab
}) {
  switch (currentTab) {
    case 'learning':
      return <StudentLearningDashboardView activeTab={homeTab} setActiveTab={setHomeTab} setTab={setTab} />;
    case 'commerce':
      return <StudentCommerceView activeTab={commerceTab} setActiveTab={setCommerceTab} setTab={setTab} />;
    case 'practice':
      return <StudentLearningPracticeView activeTab={practiceTab} setActiveTab={setPracticeTab} />;
    case 'certificates':
      return <StudentCertificatesView />;
    case 'profile':
      return <UserProfileEditView role="student" />;
    default:
      return <StudentLearningDashboardView activeTab={homeTab} setActiveTab={setHomeTab} setTab={setTab} />;
  }
}

function StudentLearningDashboardView({ activeTab, setActiveTab, setTab }) {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white/80 p-1.5 dark:border-slate-800 dark:bg-slate-900/80 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}
        >
          Tổng quan học tập
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${activeTab === 'schedule' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}
        >
          Lịch học & điểm danh
        </button>
      </div>
      {activeTab === 'schedule' ? <StudentScheduleView /> : <StudentMyLearningView setTab={setTab} />}
    </div>
  );
}

function StudentCommerceView({ activeTab, setActiveTab, setTab }) {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white/80 p-1.5 dark:border-slate-800 dark:bg-slate-900/80 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('checkout')}
          className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${activeTab === 'checkout' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}
        >
          Giỏ hàng & thanh toán
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${activeTab === 'history' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}
        >
          Lịch sử giao dịch
        </button>
      </div>
      {activeTab === 'history' ? <StudentHistorySupportView /> : <StudentCheckoutView setTab={setTab} />}
    </div>
  );
}

function StudentLearningPracticeView({ activeTab, setActiveTab }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-1.5 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('player')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === 'player' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          <Video className="w-4 h-4 inline-block mr-1.5" />
          Trình phát bài học
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('exam')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === 'exam' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          <Clock className="w-4 h-4 inline-block mr-1.5" />
          Phòng thi ETS
        </button>
      </div>
      {activeTab === 'exam' ? <StudentExamQuizView /> : <StudentCoursePlayerView />}
    </div>
  );
}

// --- 1. Góc học tập của tôi ---
function StudentMyLearningView({ setTab }) {
  const student = MOCK_DATA.student;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Banner chào mừng */}
      <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-700 rounded-2xl p-4 sm:p-6 lg:p-7 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="text-[10px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md uppercase tracking-wider">
            Không Gian Học Tập Cá Nhân
          </span>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black mt-2 tracking-tight">
            Chào mừng trở lại, {student.name}!
          </h2>
          <p className="text-indigo-100 text-xs sm:text-sm mt-1 leading-relaxed">
            Mục tiêu: <strong>{student.target}</strong>. Bạn đã hoàn thành 75% lộ trình khóa học chính.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mt-4">
            <button
              onClick={() => setTab('player')}
              className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 text-xs font-bold hover:bg-indigo-50 transition-colors shadow-sm flex items-center justify-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-indigo-700" />
              <span>Tiếp tục học bài gần nhất</span>
            </button>
            <button
              onClick={() => setTab('exam')}
              className="px-4 py-2.5 rounded-xl bg-indigo-700/60 border border-white/20 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5"
            >
              <Clock className="w-4 h-4" />
              <span>Làm bài thi thử ETS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Khóa học đã đăng ký */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Khóa học đã đăng ký ({student.enrolledCourses.length})</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {student.enrolledCourses.map((crs) => (
            <div key={crs.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:border-indigo-500 transition-all flex flex-col justify-between">
              <div>
                <div className="h-32 sm:h-36 relative overflow-hidden">
                  <img src={crs.banner} alt="Course" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-[11px] font-bold text-white bg-indigo-600/90 backdrop-blur-xs px-2 py-0.5 rounded-lg">
                    {crs.teacher}
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-3">
                  <div>
                    <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white line-clamp-1">{crs.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">Đang học: {crs.lastAccessed}</p>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-500">Tiến độ:</span>
                      <span className="text-indigo-600">{crs.progress}% ({crs.completedLessons}/{crs.totalLessons} bài)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-2 rounded-full transition-all" style={{ width: `${crs.progress}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                <button
                  onClick={() => setTab('player')}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Vào học ngay</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lớp học trực tiếp */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs">
        <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white mb-2.5">Lớp học trực tiếp đang tham gia</h3>
        {student.enrolledClasses.map((cls) => (
          <div key={cls.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{cls.name}</h5>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-400">
                <span>GV: <strong className="text-slate-700 dark:text-slate-300">{cls.teacher}</strong></span>
                <span>•</span>
                <span>{cls.schedule}</span>
                <span>•</span>
                <span>{cls.room}</span>
              </div>
            </div>
            <button
              onClick={() => setTab('schedule')}
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100"
            >
              Xem thời khóa biểu
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- 3. Giỏ hàng & Thanh toán ---
function StudentCheckoutView({ setTab }) {
  const [couponCode, setCouponCode] = useState('TOEICMASTER2026');
  const [discountAmount, setDiscountAmount] = useState(300000);
  const [paymentMethod, setPaymentMethod] = useState('vnpay');
  const [isSuccess, setIsSuccess] = useState(false);

  const originalTotal = 2890000;
  const finalTotal = originalTotal - discountAmount;

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Giỏ Hàng & Thanh Toán</h2>
        <p className="text-xs text-slate-400 mt-0.5">Xác nhận thông tin đơn hàng và chọn cổng thanh toán an toàn</p>
      </div>

      {isSuccess ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-emerald-500/40 p-6 sm:p-8 text-center space-y-3.5 shadow-xl">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle className="w-7 h-7" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">Thanh Toán Thành Công!</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Hóa đơn <strong>#INV-2026-9921</strong> đã được gửi tới email của bạn. Khóa học đã được kích hoạt.
          </p>
          <button
            onClick={() => {
              setIsSuccess(false);
              setTab('player');
            }}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
          >
            Vào học bài ngay →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="md:col-span-2 space-y-3 sm:space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Khóa học đăng ký</h4>
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">TOEIC Chuyên Sâu Mục Tiêu 750+ / 850+</h5>
                  <p className="text-[11px] text-slate-400">GV: ThS. Nguyễn Minh Quân</p>
                </div>
                <span className="font-bold text-xs sm:text-sm text-indigo-600 shrink-0">{originalTotal.toLocaleString('vi-VN')} đ</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold uppercase"
                />
                <button
                  onClick={() => alert('Đã áp dụng mã giảm giá 300.000đ!')}
                  className="px-3.5 py-1.5 bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold rounded-xl"
                >
                  Áp dụng
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-2.5">
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Cổng thanh toán</h4>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'vnpay', name: 'VNPAY QR' },
                  { id: 'momo', name: 'Ví MoMo' },
                  { id: 'bank', name: 'Ngân Hàng' },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setPaymentMethod(item.id)}
                    className={`p-2.5 rounded-xl border cursor-pointer text-center transition-all ${
                      paymentMethod === item.id
                        ? 'border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20 font-bold'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-xs text-slate-900 dark:text-white">{item.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3 h-fit">
            <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Tóm tắt</h4>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Gốc:</span>
                <span>{originalTotal.toLocaleString('vi-VN')} đ</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Giảm giá:</span>
                <span>-{discountAmount.toLocaleString('vi-VN')} đ</span>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between font-extrabold text-sm text-slate-900 dark:text-white">
                <span>Tổng:</span>
                <span className="text-indigo-600 text-base">{finalTotal.toLocaleString('vi-VN')} đ</span>
              </div>
            </div>

            <button
              onClick={() => setIsSuccess(true)}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Thanh Toán Ngay</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// --- 4. Trình phát Bài học (Player Video & Playlist) ---
function StudentCoursePlayerView() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLesson, setCurrentLesson] = useState('Bài 36: Kỹ năng Skimming & Scanning bài đọc email Part 7');

  const chapters = [
    {
      id: 'c1',
      title: 'Chương 1: Chiến thuật Listening Part 1 & 2',
      lessons: [
        { id: 'l1', title: 'Bài 1: Phân biệt âm đuôi và từ đồng âm hay bẫy', completed: true, duration: '24:10' },
        { id: 'l2', title: 'Bài 2: Chiến lược loại trừ câu hỏi Yes/No', completed: true, duration: '18:45' },
      ]
    },
    {
      id: 'c2',
      title: 'Chương 2: Đột phá Reading Part 7',
      lessons: [
        { id: 'l36', title: 'Bài 36: Kỹ năng Skimming & Scanning bài đọc email Part 7', completed: false, duration: '32:00' },
        { id: 'l37', title: 'Bài 37: Luyện tập chuỗi bài đọc Invoice & Email', completed: false, duration: '28:15' },
      ]
    }
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold text-indigo-600">Khóa TOEIC Bứt Phá 750+</span>
          <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white line-clamp-1">{currentLesson}</h2>
        </div>
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold self-start sm:self-auto">
          Tiến độ: 75%
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 space-y-3">
          {/* Video Container 16:9 responsive & fit cho laptop */}
          <div className="bg-slate-900 rounded-2xl overflow-hidden aspect-video max-h-[340px] sm:max-h-[380px] lg:max-h-[420px] w-full relative flex items-center justify-center shadow-lg">
            <div className="text-center text-white space-y-2 p-4">
              <div
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-indigo-600/90 text-white flex items-center justify-center mx-auto cursor-pointer hover:scale-105 transition-transform shadow-xl"
              >
                {isPlaying ? <Pause className="w-5 h-5 sm:w-6 sm:h-6" /> : <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5 fill-white" />}
              </div>
              <p className="text-xs text-slate-300">
                {isPlaying ? 'Đang phát video bài giảng 1080p...' : 'Nhấp để bắt đầu xem video'}
              </p>
            </div>

            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 to-transparent p-3 sm:p-4 flex items-center justify-between text-white text-xs">
              <span className="font-mono text-[11px]">14:20 / 32:00</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-white/20">1080p • 1.25x</span>
            </div>
          </div>

          {/* Download tài liệu */}
          <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shadow-xs">
            <div className="flex items-center gap-2 text-xs min-w-0">
              <FileText className="w-4 h-4 text-red-500 shrink-0" />
              <span className="font-semibold truncate">Slide_Bai_36_Scanning_Part7.pdf (4.2 MB)</span>
            </div>
            <button className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-100 flex items-center gap-1 shrink-0">
              <Download className="w-3.5 h-3.5" />
              <span>Tải</span>
            </button>
          </div>
        </div>

        {/* Playlist */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Nội dung bài học</h4>
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {chapters.map((chap) => (
              <div key={chap.id} className="space-y-1.5">
                <h5 className="font-bold text-[11px] text-slate-400 uppercase tracking-wider">{chap.title}</h5>
                {chap.lessons.map((les) => {
                  const isCurrent = currentLesson === les.title;
                  return (
                    <div
                      key={les.id}
                      onClick={() => setCurrentLesson(les.title)}
                      className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between gap-2 text-xs transition-all ${
                        isCurrent
                          ? 'border-indigo-600 bg-indigo-50/30 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {les.completed ? (
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
                        )}
                        <span className="truncate">{les.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">{les.duration}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- 5. Phòng thi & Làm bài (Exam / Quiz có sticky timer trên mobile) ---
function StudentExamQuizView() {
  const [examStatus, setExamStatus] = useState('in_progress');
  const [timeLeft, setTimeLeft] = useState(7200);
  const [selectedAnswers, setSelectedAnswers] = useState({ 1: 'B', 2: 'A' });

  useEffect(() => {
    if (examStatus !== 'in_progress') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [examStatus]);

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {examStatus === 'submitted' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl max-w-2xl mx-auto space-y-4 text-center animate-in zoom-in-95">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Award className="w-7 h-7" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">Kết Quả Thi TOEIC Mock Test</h3>

          <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="text-[10px] text-slate-400">Listening:</span>
              <p className="text-lg font-black text-indigo-600">425</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="text-[10px] text-slate-400">Reading:</span>
              <p className="text-lg font-black text-emerald-600">395</p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200">
              <span className="text-[10px] text-indigo-600 font-bold">Tổng:</span>
              <p className="text-lg font-black text-indigo-700">820 / 990</p>
            </div>
          </div>

          <button
            onClick={() => setExamStatus('in_progress')}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
          >
            Làm lại bài thi
          </button>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {/* Header phòng thi responsive */}
          <div className="sticky top-16 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-800 p-3 sm:p-4 shadow-xs flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-indigo-600">Phòng Thi Trực Tuyến</span>
              <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">ETS 2024 Actual Full Test 01</h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 text-red-600 font-mono font-extrabold text-xs">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(timeLeft)}</span>
              </div>
              <button
                onClick={() => setExamStatus('submitted')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Nộp Bài
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="lg:col-span-2 space-y-3 sm:space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800 text-xs">
                  <span className="font-bold text-purple-600">Part 1: Photographs</span>
                  <span className="text-slate-400">Câu 1 / 100</span>
                </div>

                <div className="p-2.5 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 flex items-center gap-2.5">
                  <button className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0">
                    <Play className="w-3 h-3 ml-0.5 fill-white" />
                  </button>
                  <span className="text-xs font-semibold text-purple-900 dark:text-purple-300">File audio câu hỏi số 1</span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Lắng nghe 4 phương án và chọn phương án mô tả chính xác nhất:
                </p>

                <div className="space-y-1.5">
                  {['(A) She is typing on a laptop.', '(B) She is taking notes in a meeting.', '(C) She is closing the window.', '(D) She is filing documents.'].map((opt, idx) => {
                    const optKey = ['A', 'B', 'C', 'D'][idx];
                    const isSelected = selectedAnswers[1] === optKey;
                    return (
                      <div
                        key={optKey}
                        onClick={() => setSelectedAnswers({ ...selectedAnswers, 1: optKey })}
                        className={`p-2.5 rounded-xl border cursor-pointer text-xs flex items-center gap-2.5 transition-all ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-bold'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          isSelected ? 'bg-indigo-600 text-white' : 'border border-slate-300 text-slate-500'
                        }`}>
                          {optKey}
                        </div>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bảng câu hỏi */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2.5 h-fit">
              <h4 className="font-bold text-xs uppercase text-slate-400">Danh sách câu hỏi</h4>
              <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                  const isDone = selectedAnswers[num];
                  return (
                    <button
                      key={num}
                      className={`h-8 rounded-lg text-xs font-bold transition-all ${
                        isDone ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- 6. Lịch học & Điểm danh ---
function StudentScheduleView() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Thời Khóa Biểu & Chuyên Cần</h2>
        <p className="text-xs text-slate-400 mt-0.5">Lịch học, phòng học offline / Meet và lịch sử điểm danh</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Lớp: TOEIC Cấp Tốc 750+ (K28)</h4>
            <p className="text-[11px] text-slate-400">Lịch học: Thứ 2-4-6 (18:00 - 20:00)</p>
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0">
            Chuyên cần: 92%
          </span>
        </div>

        <div className="space-y-2.5">
          {[
            { id: 1, title: 'Buổi 1: Tổng quan bài thi & Part 1', date: '04/11/2026', room: 'Phòng P.402', status: 'Đã tham gia' },
            { id: 2, title: 'Buổi 2: Câu hỏi phủ định Part 2', date: '06/11/2026', room: 'Phòng P.402', status: 'Đã tham gia' },
            { id: 3, title: 'Buổi 3: Luyện nghe Part 3', date: '11/11/2026', room: 'Phòng P.402', status: 'Hôm nay' },
          ].map((s) => (
            <div key={s.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold text-indigo-600">Buổi #{s.id} • {s.date}</span>
                <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{s.title}</h5>
                <p className="text-[11px] text-slate-400">{s.room}</p>
              </div>
              <span className="self-start sm:self-auto px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-emerald-100 text-emerald-800">
                {s.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- 7. Chứng chỉ & Đánh giá ---
function StudentCertificatesView() {
  const cert = MOCK_DATA.student.certificates[0];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Chứng Chỉ Khóa Học & Đánh Giá</h2>
        <p className="text-xs text-slate-400 mt-0.5">Tải về chứng chỉ hoàn thành khóa học và gửi nhận xét</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                Hoàn thành
              </span>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1">{cert.courseName}</h4>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-mono space-y-1">
            <div className="flex justify-between"><span>Mã:</span><strong>{cert.code}</strong></div>
            <div className="flex justify-between"><span>Cấp ngày:</span><strong>{cert.issueDate}</strong></div>
            <div className="flex justify-between"><span>Điểm:</span><strong className="text-emerald-600">{cert.score}</strong></div>
          </div>

          <button
            onClick={() => alert('Đang tải file PDF Chứng chỉ TOEIC Master...')}
            className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải Chứng Chỉ (PDF)</span>
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Đánh giá sao khóa học</h4>
          <div className="flex items-center gap-1 text-amber-500 text-lg">
            <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            <span className="text-xs font-bold text-slate-600 ml-2">5.0 / 5.0</span>
          </div>
          <textarea
            rows={2}
            defaultValue="Khóa học rất chi tiết và dễ hiểu, thầy Quân nhiệt tình giải đáp!"
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <button
            onClick={() => alert('Đã gửi đánh giá thành công!')}
            className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            Gửi Đánh Giá
          </button>
        </div>
      </div>
    </div>
  );
}

// --- 8. Lịch sử Đơn hàng & Hỗ trợ ---
function StudentHistorySupportView() {
  const transactions = MOCK_DATA.student.transactions;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Lịch Sử Giao Dịch</h2>
        <p className="text-xs text-slate-400 mt-0.5">Xem các khóa học và hóa đơn đã thanh toán</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2.5 max-w-3xl">
        <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Đơn hàng đã mua</h3>
        {transactions.map((tx) => (
          <div key={tx.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
            <div className="flex justify-between font-bold">
              <span>{tx.id}</span>
              <span className="text-emerald-600">{tx.status}</span>
            </div>
            <h5 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{tx.course}</h5>
            <div className="flex justify-between text-slate-400 pt-1">
              <span>{tx.date}</span>
              <strong className="text-indigo-600">{tx.amount.toLocaleString('vi-VN')} đ</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// src/pages/portal/UserPortalPage.jsx
// GIAO DIỆN TỐI ƯU TOÀN DIỆN & RESPONSIVE CHUẨN ĐA THIẾT BỊ (MOBILE - TABLET - DESKTOP)
// Chuẩn phong cách TOEIC Master - Hỗ trợ đầy đủ tất cả nghiệp vụ Giảng viên & Học viên

import React, { useState, useEffect, useMemo, createContext, useContext, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BookOpen, Award, GraduationCap, Calendar, CheckSquare, Clock, FileText,
  Upload, Video, Headphones, Mic, Star, ShoppingCart, CreditCard, ChevronRight,
  ChevronDown, CheckCircle, XCircle, AlertCircle, Download,
  MessageSquare, User, LogOut, Moon, Sun, ArrowRight, Play, Pause,
  Send, Layers, Eye, Edit3, Pencil, Plus, Check, ExternalLink, Menu, X, ArrowLeft,
  Loader2, RefreshCw, Trash2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToastContext } from '../../contexts/ToastContext';
import { ROLES } from '../../constants/roles';
import { studentPortalService } from '../../services/studentService';
import { teacherService } from '../../services/teacherService';
import QrPaymentModal from '../../components/shared/QrPaymentModal';

const PortalSqlContext = createContext(null);
function usePortalSql() {
  return useContext(PortalSqlContext);
}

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
  const [studentTab, setStudentTab] = useState(() =>
    new URLSearchParams(location.search || '').has('payment') ? 'commerce' : 'learning'
  );
  const [studentHomeTab, setStudentHomeTab] = useState('overview');
  const [studentCommerceTab, setStudentCommerceTab] = useState('checkout');
  const [studentPracticeTab, setStudentPracticeTab] = useState('player');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dữ liệu thực tế lấy từ Microsoft SQL Server (QuanLyDaoTao_HopNhat)
  const [sqlOverview, setSqlOverview] = useState(null);

  const refreshSqlOverview = useCallback(async () => {
    if (user?.vaiTro !== ROLES.STUDENT) {
      setSqlOverview(null);
      return;
    }
    try {
      const res = await studentPortalService.getPortalOverview();
      if (res?.success && res?.data) {
        setSqlOverview(res.data);
      }
    } catch {
      // Giữ dữ liệu mặc định nếu chưa đăng nhập token hợp lệ
    }
  }, [user?.vaiTro]);

  useEffect(() => {
    refreshSqlOverview();
  }, [refreshSqlOverview]);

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
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-xs">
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

            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-white shadow-md transition-all shrink-0 ${role === 'teacher'
              ? 'bg-gradient-to-br from-emerald-500 to-teal-700 shadow-emerald-500/25'
              : 'bg-gradient-to-br from-indigo-600 to-blue-600 shadow-indigo-500/25'
              }`}>
              {role === 'teacher' ? <Award className="w-4 h-4 sm:w-5 sm:h-5" /> : <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />}
            </div>

            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">TOEIC Master</span>
                <span className="hidden sm:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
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
                className="p-2 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-300/60 dark:border-amber-700/60 hover:bg-amber-500/20 hover:-translate-y-0.5 transition-all"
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
              className="hidden sm:flex items-center gap-2.5 cursor-pointer py-1 px-2 rounded-2xl bg-slate-100/70 dark:bg-slate-800/70 hover:bg-indigo-50/80 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 transition-all"
              title="Xem và chỉnh sửa hồ sơ tài khoản"
            >
              <div className="relative">
                <img
                  src={user?.anhDaiDien || (role === 'teacher' ? MOCK_DATA.teacher.avatar : MOCK_DATA.student.avatar)}
                  alt="Avatar"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    const initials = encodeURIComponent((user?.hoTen || (role === 'teacher' ? 'GV' : 'HV')).trim().slice(0, 2).toUpperCase());
                    e.currentTarget.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%234f46e5"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="24" font-weight="bold">${initials}</text></svg>`;
                  }}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/30"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
              </div>
              <div className="hidden lg:block text-left text-xs pr-1">
                <p className="font-bold text-slate-800 dark:text-slate-200 max-w-[140px] truncate hover:text-indigo-600 transition-colors">
                  {user?.hoTen || (role === 'teacher' ? MOCK_DATA.teacher.name : MOCK_DATA.student.name)}
                </p>
                <p className="text-[10px] text-slate-400 truncate max-w-[140px]">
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
        <div className="border-t border-slate-200/60 dark:border-slate-800/70 bg-slate-50/60 dark:bg-slate-900/60">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center gap-1.5 overflow-x-auto py-1.5 scrollbar-none">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = item.href ? location.pathname === item.href : currentTab === item.id;
              const activeClass =
                role === 'teacher'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm shadow-emerald-600/25'
                  : 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-600/25';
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
                  className={`flex items-center gap-1.5 sm:gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 ${active
                    ? activeClass
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/70'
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
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${active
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
        <PortalSqlContext.Provider value={{ sqlOverview, refreshSqlOverview }}>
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
        </PortalSqlContext.Provider>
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
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl text-[10px] transition-colors ${active ? activeText : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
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
        © 2026 TOEIC Master System • Giao diện chuẩn đa thiết bị
      </footer>
    </div>
  );
}

// ====================================================================
// ==================== CÁC VIEW CỦA GIẢNG VIÊN =======================
// ====================================================================

function TeacherGradingAndAssignmentsWrapper() {
  const [subMode, setSubMode] = useState('assignments'); // 'assignments' | 'grading'
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-fit border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setSubMode('assignments')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${subMode === 'assignments'
            ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
        >
          Lớp học & Giao Bài Tập
        </button>
        <button
          onClick={() => setSubMode('grading')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${subMode === 'grading'
            ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
        >
          Điểm Học Viên
        </button>
      </div>
      {subMode === 'assignments' ? <TeacherClassDetailView /> : <TeacherGradingView />}
    </div>
  );
}

function TeacherViews({ currentTab, setTab }) {
  switch (currentTab) {
    case 'dashboard':
      return <TeacherDashboardView setTab={setTab} />;
    case 'courses':
      return <TeacherCoursesView />;
    case 'classes':
      return <TeacherClassDetailView />;
    case 'grading':
      return <TeacherGradingAndAssignmentsWrapper />;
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
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-white shrink-0 mt-0.5 ${item.phong_hoc?.toLowerCase().includes('online') || item.link_hoc_online ? 'bg-blue-600' : 'bg-emerald-600'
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
  const [newContentUrl, setNewContentUrl] = useState('');
  const [newContentBody, setNewContentBody] = useState('');
  const [editingContentId, setEditingContentId] = useState(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCourseLevel, setNewCourseLevel] = useState('co ban');
  const [newCourseExam, setNewCourseExam] = useState('TOEIC');
  const [newCoursePrice, setNewCoursePrice] = useState('0');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tải danh sách khóa học giảng viên phụ trách
  const loadCourses = useCallback(async () => {
    setIsLoadingCourses(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getCourses();
      const list = Array.isArray(data) ? data : (data?.courses || data?.data || []);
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
    teacherService.getCategories()
      .then((res) => {
        const list = Array.isArray(res) ? res : (res?.data || []);
        setCategories(list);
        if (list.length > 0) setSelectedCategoryId(list[0].id);
        else setSelectedCategoryId('__new__');
      })
      .catch(() => { });
  }, [loadCourses]);

  // Tải danh sách chương khi chọn khóa học
  const loadChapters = useCallback(async (courseId) => {
    if (!courseId) return;
    setIsLoadingChapters(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getChapters(courseId);
      const list = Array.isArray(data) ? data : (data?.submissions || data?.data || []);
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
      const list = Array.isArray(data) ? data : (data?.submissions || data?.data || []);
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
    loadContents(chap.maChuong || chap.id);
  };

  // Thêm chương mới
  const handleAddChapter = async (e) => {
    e.preventDefault();
    if (!newChapterTitle.trim() || !selectedCourse?.id) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await teacherService.createChapter(selectedCourse.id, {
        tenChuong: newChapterTitle.trim(),
        thuTu: chapters.length + 1,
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

  // Thêm hoặc cập nhật nội dung bài học
  const handleAddContent = async (e) => {
    e.preventDefault();
    const chapId = selectedChapter?.maChuong || selectedChapter?.id;
    if (!newContentTitle.trim() || !chapId) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const payload = {
        tieuDe: newContentTitle.trim(),
        loaiNoiDung: newContentType,
        duongDanVideo: newContentUrl.trim() || undefined,
        noiDung: newContentBody.trim() || undefined,
        thuTu: contents.length + 1,
      };
      if (editingContentId) {
        await teacherService.updateContent(editingContentId, payload);
        setSuccessMsg('Cập nhật bài học thành công!');
      } else {
        await teacherService.createContent(chapId, payload);
        setSuccessMsg('Thêm bài học mới thành công!');
      }
      setNewContentTitle('');
      setNewContentUrl('');
      setNewContentBody('');
      setEditingContentId(null);
      setIsAddingContent(false);
      await loadContents(chapId);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể lưu bài học');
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

  // Tạo khóa học mới vào SQL Server
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await teacherService.createCourse({
        ten_khoa_hoc: newCourseTitle.trim(),
        mo_ta: newCourseDesc.trim(),
        trinh_do: newCourseLevel,
        loai_ky_thi: newCourseExam,
        gia: Number(newCoursePrice || 0),
        ...(selectedCategoryId === '__new__'
          ? { ten_danh_muc_moi: newCategoryName.trim() }
          : { danh_muc_id: selectedCategoryId }),
      });
      setSuccessMsg('Tạo khóa học mới thành công !');
      setNewCourseTitle('');
      setNewCourseDesc('');
      setNewCoursePrice('0');
      setNewCategoryName('');
      setIsCreatingCourse(false);
      await loadCourses();
      const cats = await teacherService.getCategories().catch(() => []);
      if (Array.isArray(cats) && cats.length > 0) {
        setCategories(cats);
        setSelectedCategoryId(cats[0].id);
      }
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tạo khóa học mới');
    } finally {
      setIsSubmitting(false);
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
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeSubTab === 'curriculum'
              ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Khóa Học & Đề Cương</span>
          </button>
          <button
            onClick={() => setActiveSubTab('attendance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeSubTab === 'attendance'
              ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Điểm Danh Theo Buổi Học</span>
          </button>
        </div>
        {activeSubTab === 'curriculum' && (
          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setIsCreatingCourse(!isCreatingCourse)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo Khóa Học Mới</span>
            </button>
            <button
              onClick={loadCourses}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Làm mới</span>
            </button>
          </div>
        )}
      </div>

      {activeSubTab === 'attendance' ? (
        <TeacherScheduleView />
      ) : (
      <>
      {isCreatingCourse && (
        <form onSubmit={handleCreateCourse} className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 shadow-xs space-y-3">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase">Tạo Khóa Học Mới (Lưu SQL Server)</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Tên khóa học (VD: TOEIC 750+ Cấp Tốc)..."
              value={newCourseTitle}
              onChange={(e) => setNewCourseTitle(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="number"
              min="0"
              placeholder="Học phí (VNĐ)"
              value={newCoursePrice}
              onChange={(e) => setNewCoursePrice(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <select
              value={newCourseLevel}
              onChange={(e) => setNewCourseLevel(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="co ban">Trình độ: Cơ bản</option>
              <option value="trung cap">Trình độ: Trung cấp</option>
              <option value="nang cao">Trình độ: Nâng cao</option>
            </select>
            <select
              value={newCourseExam}
              onChange={(e) => setNewCourseExam(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="TOEIC">Kỳ thi: TOEIC</option>
              <option value="IELTS">Kỳ thi: IELTS</option>
              <option value="khong ap dung">Không áp dụng</option>
            </select>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>Danh mục: {cat.ten_danh_muc}</option>
              ))}
              <option value="__new__">+ Tạo danh mục mới...</option>
            </select>
            {selectedCategoryId === '__new__' && (
              <input
                type="text"
                required
                placeholder="Nhập tên danh mục mới (VD: TOEIC 4 Kỹ Năng)..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-emerald-400 dark:border-emerald-700 bg-white dark:bg-slate-900"
              />
            )}
          </div>
          <textarea
            rows={2}
            placeholder="Mô tả ngắn về khóa học..."
            value={newCourseDesc}
            onChange={(e) => setNewCourseDesc(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsCreatingCourse(false)} className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-xl">
              Hủy
            </button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl disabled:opacity-50">
              {isSubmitting ? 'Đang tạo...' : 'Lưu Khóa Học'}
            </button>
          </div>
        </form>
      )}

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
            const rawStatus = course.trangThai || course.trang_thai;
            const isApproved = rawStatus === 'da xuat ban' || rawStatus === 'da duyet';
            const isPending = rawStatus === 'nhap' || rawStatus === 'cho duyet';
            const statusLabel = isApproved ? 'Đã duyệt' : (isPending ? 'Chờ duyệt' : 'Từ chối');
            return (
              <div
                key={course.id}
                onClick={() => setSelectedCourse(course)}
                className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all ${isSelected
                  ? 'border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/20 shadow-md ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {course.tenDanhMuc || course.ma_khoa_hoc || course.trinhDo || 'Khóa học'}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${isApproved ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                    isPending ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' :
                      'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                    }`}>
                    {isApproved && <CheckCircle className="w-3 h-3" />}
                    {isPending && <Clock className="w-3 h-3" />}
                    {!isApproved && !isPending && <AlertCircle className="w-3 h-3" />}
                    <span>{statusLabel}</span>
                  </span>
                </div>

                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-2.5 line-clamp-1">{course.tenKhoaHoc || course.ten_khoa_hoc || course.title}</h4>
                <p className="text-xs text-slate-400 mt-1">
                  {course.soChuong !== undefined ? `${course.soChuong} chương` : (course.so_chuong !== undefined ? `${course.so_chuong} chương` : '')} {course.soHocVien !== undefined ? `• ${course.soHocVien} học viên` : ''}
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
              chapters.map((chap, idx) => {
                const chapId = chap.maChuong || chap.id;
                const isChapSelected = (selectedChapter?.maChuong || selectedChapter?.id) === chapId;
                return (
                  <div
                    key={chapId}
                    onClick={() => handleSelectChapter(chap)}
                    className={`p-3 sm:p-4 rounded-xl border cursor-pointer transition-all ${isChapSelected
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
                    {isChapSelected && (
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
                          <form
                            onSubmit={handleAddContent}
                            onClick={(e) => e.stopPropagation()}
                            className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border space-y-2"
                          >
                            <input
                              type="text"
                              required
                              placeholder="Tiêu đề bài học..."
                              value={newContentTitle}
                              onChange={(e) => setNewContentTitle(e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                            />
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                placeholder="Đường dẫn Video / Tài liệu (URL)..."
                                value={newContentUrl}
                                onChange={(e) => setNewContentUrl(e.target.value)}
                                className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                              />
                              <label className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold cursor-pointer hover:bg-indigo-100 flex items-center gap-1.5 shrink-0">
                                <Upload className="w-3.5 h-3.5" />
                                <span>{isUploadingFile ? 'Đang tải lên...' : 'Chọn Video / File'}</span>
                                <input
                                  type="file"
                                  accept="video/*,audio/*,.pdf,.doc,.docx,.ppt,.pptx"
                                  className="hidden"
                                  disabled={isUploadingFile}
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    setIsUploadingFile(true);
                                    setErrorMsg(null);
                                    try {
                                      const uploaded = await teacherService.uploadFile(file);
                                      if (uploaded?.url) {
                                        setNewContentUrl(uploaded.url);
                                        setSuccessMsg(`Đã tải lên: ${file.name}`);
                                        setTimeout(() => setSuccessMsg(null), 3000);
                                      }
                                    } catch (err) {
                                      setErrorMsg(err.message || 'Tải file lên thất bại');
                                    } finally {
                                      setIsUploadingFile(false);
                                      e.target.value = '';
                                    }
                                  }}
                                />
                              </label>
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Nội dung / Ghi chú bài học..."
                              value={newContentBody}
                              onChange={(e) => setNewContentBody(e.target.value)}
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
                                <option value="bai doc">Bài đọc</option>
                                <option value="bai tap">Bài tập</option>
                                <option value="am thanh">Âm thanh</option>
                              </select>
                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg disabled:opacity-50"
                              >
                                {editingContentId ? 'Cập nhật bài' : 'Lưu bài'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsAddingContent(false);
                                  setEditingContentId(null);
                                  setNewContentTitle('');
                                  setNewContentUrl('');
                                  setNewContentBody('');
                                }}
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
                          contents.map((item) => {
                            const contentId = item.maNoiDung || item.ma_noi_dung || item.id;
                            return (
                              <div key={contentId} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{item.tieuDe || item.tieu_de}</span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 shrink-0">
                                    {item.loaiNoiDung || item.loai_noi_dung || item.loai}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingContentId(contentId);
                                      setNewContentTitle(item.tieuDe || item.tieu_de || '');
                                      setNewContentType(item.loaiNoiDung || item.loai_noi_dung || 'video');
                                      setNewContentUrl(item.duongDanVideo || item.duong_dan_video || '');
                                      setNewContentBody(item.noiDung || item.noi_dung || '');
                                      setIsAddingContent(true);
                                    }}
                                    className="text-slate-400 hover:text-indigo-500 p-1"
                                    title="Chỉnh sửa bài học"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleDeleteContent(contentId); }}
                                    className="text-slate-400 hover:text-red-500 p-1"
                                    title="Xóa bài học"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}

// --- 3. Quản lý Lớp học chi tiết (Kết nối Backend API MSSQL Thật) ---
function TeacherClassDetailView() {
  const toast = useToastContext();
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
  const [isCreatingClass, setIsCreatingClass] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassMaxStudents, setNewClassMaxStudents] = useState('30');
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [selectedCourseForClass, setSelectedCourseForClass] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tải danh sách lớp học giảng viên phụ trách
  const loadClasses = useCallback(async () => {
    setIsLoadingClasses(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getClasses();
      const list = Array.isArray(data) ? data : (data?.classes || data?.data || []);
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
    teacherService.getCourses()
      .then((res) => {
        const list = Array.isArray(res) ? res : (res?.courses || res?.data || []);
        setTeacherCourses(list);
        if (list.length > 0) setSelectedCourseForClass(list[0].id);
      })
      .catch(() => { });
  }, [loadClasses]);

  const handleCreateClass = async (e) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await teacherService.createClass({
        tenLop: newClassName.trim(),
        khoaHocId: selectedCourseForClass || undefined,
        siSoToiDa: Number(newClassMaxStudents || 30),
      });
      setSuccessMsg('Tạo lớp học mới thành công!');
      setNewClassName('');
      setIsCreatingClass(false);
      await loadClasses();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tạo lớp học mới');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tải dữ liệu con theo tab và lớp đang chọn
  const loadSubData = useCallback(async () => {
    if (!selectedClass?.id) return;
    setIsLoadingSubData(true);
    setErrorMsg(null);
    try {
      if (subTab === 'students') {
        const data = await teacherService.getClassStudents(selectedClass.id);
        const list = Array.isArray(data) ? data : (data?.students || data?.submissions || data?.data || []);
        setStudents(list.map((student) => ({
          ...student,
          id: student.id || student.hocVienId || student.hoc_vien_id,
          hoc_vien_id: student.hocVienId || student.hoc_vien_id || student.id,
          ho_ten: student.ho_ten || student.hoTen || student.name,
          so_dien_thoai: student.so_dien_thoai || student.soDienThoai,
          ngay_ghi_danh: student.ngay_ghi_danh || student.ngayGhiDanh,
          trang_thai_ghi_danh: student.trang_thai_ghi_danh || student.trangThaiGhiDanh,
        })));
      } else if (subTab === 'assignments') {
        const data = await teacherService.getAssignments(selectedClass.id);
        const list = Array.isArray(data) ? data : (data?.assignments || data?.data || []);
        setAssignments(list);
      } else if (subTab === 'lessons') {
        const data = await teacherService.getSchedules({ classId: selectedClass.id });
        const list = Array.isArray(data) ? data : (data?.schedules || data?.submissions || data?.data || []);
        setSchedules(list.map((schedule) => ({
          ...schedule,
          ten_lop: schedule.ten_lop || schedule.tenLop,
          ngay_hoc: schedule.ngay_hoc || schedule.ngayHoc,
          gio_bat_dau: schedule.gio_bat_dau || schedule.gioBatDau,
          gio_ket_thuc: schedule.gio_ket_thuc || schedule.gioKetThuc,
          phong_hoc: schedule.phong_hoc || schedule.phongHoc,
          link_hoc_online: schedule.link_hoc_online || schedule.duongLinkOnline,
        })));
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
        tieuDe: newAssignmentTitle.trim(),
        moTa: newAssignmentDesc.trim() || 'Bài tập rèn luyện kỹ năng',
        hanNop: deadlineVal,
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
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Quản Lý Lớp Học</h2>
          <button
            onClick={() => setIsCreatingClass(!isCreatingClass)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo Lớp Học Mới</span>
          </button>
        </div>
        {errorMsg && <div className="p-3 rounded-xl bg-red-50 text-xs text-red-700">{errorMsg}</div>}
        {isCreatingClass && (
          <form onSubmit={handleCreateClass} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 space-y-3">
            <h4 className="text-xs font-bold uppercase">Tạo Lớp Học Mới</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" required placeholder="Tên lớp (VD: TOEIC K30)..." value={newClassName} onChange={(e) => setNewClassName(e.target.value)} className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <select value={selectedCourseForClass} onChange={(e) => setSelectedCourseForClass(e.target.value)} className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                {teacherCourses.map((c) => <option key={c.id} value={c.id}>{c.tenKhoaHoc || c.ten_khoa_hoc}</option>)}
              </select>
              <input type="number" min="1" placeholder="Sĩ số tối đa" value={newClassMaxStudents} onChange={(e) => setNewClassMaxStudents(e.target.value)} className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsCreatingClass(false)} className="px-3 py-1.5 text-xs text-slate-500">Hủy</button>
              <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-xl">Lưu Lớp Học</button>
            </div>
          </form>
        )}
        <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          Bạn hiện chưa được phân công phụ trách lớp học nào. Hãy bấm "Tạo Lớp Học Mới" ở trên để bắt đầu.
        </div>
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

      {/* Bộ chọn lớp phụ trách và nút tạo lớp mới */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Chọn lớp:</span>
          {classes.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClass(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedClass?.id === c.id
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                }`}
            >
              {c.ten_lop || c.tenLop}
            </button>
          ))}
        </div>
        <button
          onClick={() => setIsCreatingClass(!isCreatingClass)}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tạo Lớp Học Mới</span>
        </button>
      </div>

      {isCreatingClass && (
        <form onSubmit={handleCreateClass} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 space-y-3">
          <h4 className="text-xs font-bold uppercase">Tạo Lớp Học Mới</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" required placeholder="Tên lớp (VD: TOEIC K30)..." value={newClassName} onChange={(e) => setNewClassName(e.target.value)} className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            <select value={selectedCourseForClass} onChange={(e) => setSelectedCourseForClass(e.target.value)} className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
              {teacherCourses.map((c) => <option key={c.id} value={c.id}>{c.tenKhoaHoc || c.ten_khoa_hoc}</option>)}
            </select>
            <input type="number" min="1" placeholder="Sĩ số tối đa" value={newClassMaxStudents} onChange={(e) => setNewClassMaxStudents(e.target.value)} className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsCreatingClass(false)} className="px-3 py-1.5 text-xs text-slate-500">Hủy</button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-xl">Lưu Lớp Học</button>
          </div>
        </form>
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
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${subTab === tab.id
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
              onClick={() => toast.info('Xuất danh sách học viên dạng Excel')}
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
  const [examResults, setExamResults] = useState([]);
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
      const [data, etsRes] = await Promise.all([
        teacherService.getGradingPending(),
        teacherService.getExamResults().catch(() => []),
      ]);
      const submissions = Array.isArray(data) ? data : (data?.submissions || data?.data || []);
      const list = submissions.map((submission) => ({
        ...submission,
        id: submission.id ?? submission.submissionId,
        ten_lop: submission.ten_lop ?? submission.tenLop,
        ho_ten: submission.ho_ten ?? submission.hoTenHocVien,
        studentName: submission.studentName ?? submission.hoTenHocVien,
        tieu_de_bai_tap: submission.tieu_de_bai_tap ?? submission.tieuDeBaiTap,
        tieu_de: submission.tieu_de ?? submission.tieuDeBaiTap,
        ngay_nop: submission.ngay_nop ?? submission.ngayNop,
        duong_dan_file: submission.duong_dan_file ?? submission.duongDanFile,
        diem: submission.diem ?? null,
        nhan_xet: submission.nhan_xet ?? submission.nhanXet ?? '',
      }));
      const etsList = Array.isArray(etsRes) ? etsRes : (etsRes?.data || []);
      setPendingList(list);
      setExamResults(etsList);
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
        nhanXet: feedback.trim() || 'Đã chấm điểm hoàn tất.',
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
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${isSelected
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
                  {(selectedSub.duongDanFile || selectedSub.duong_dan_file) ? (
                    <a
                      href={selectedSub.duongDanFile || selectedSub.duong_dan_file}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 underline font-medium flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Xem file bài làm: {selectedSub.duong_dan_file || selectedSub.duongDanFile}</span>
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

      {/* Kết quả thi ETS của học viên (SQL Server dbo.bai_lam) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              Kết quả thi phòng thi ETS của học viên
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300">
            {examResults.length} lượt thi
          </span>
        </div>

        {examResults.length === 0 ? (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            Chưa có học viên nào hoàn thành bài thi ETS.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3 font-bold">Học viên</th>
                  <th className="py-2.5 pr-3 font-bold">Bài thi</th>
                  <th className="py-2.5 pr-3 font-bold">Điểm TOEIC</th>
                  <th className="py-2.5 pr-3 font-bold">Lần thi</th>
                  <th className="py-2.5 font-bold">Thời gian nộp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {examResults.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-bold text-slate-900 dark:text-white">{r.studentName}</p>
                      <p className="text-[11px] text-slate-400">{r.studentEmail}</p>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">{r.examTitle}</td>
                    <td className="py-2.5 pr-3">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-black">
                        {r.score} / 990
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">Lần {r.attempt}</td>
                    <td className="py-2.5 text-slate-500 dark:text-slate-400">
                      {r.submittedAt ? new Date(r.submittedAt).toLocaleString('vi-VN') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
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
      const list = Array.isArray(data) ? data : (data?.schedules || data?.submissions || data?.data || []);
      setSchedules(list.map((schedule) => ({
        ...schedule,
        ten_lop: schedule.ten_lop || schedule.tenLop,
        ngay_hoc: schedule.ngay_hoc || schedule.ngayHoc,
        gio_bat_dau: schedule.gio_bat_dau || schedule.gioBatDau,
        gio_ket_thuc: schedule.gio_ket_thuc || schedule.gioKetThuc,
        phong_hoc: schedule.phong_hoc || schedule.phongHoc,
        link_hoc_online: schedule.link_hoc_online || schedule.duongLinkOnline,
      })));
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
      const list = Array.isArray(data) ? data : (data?.students || data?.attendance || data?.submissions || data?.data || []);
      setAttendanceList(list.map(st => ({
        ...st,
        id: st.id || st.hocVienId || st.hoc_vien_id,
        hoc_vien_id: st.hocVienId || st.hoc_vien_id || st.id,
        ho_ten: st.ho_ten || st.hoTen || st.name,
        trang_thai: st.trang_thai || st.trangThaiDiemDanh,
        status: (st.trang_thai || st.trangThaiDiemDanh) === 'co mat'
          ? 'present'
          : ((st.trang_thai || st.trangThaiDiemDanh) === 'di tre' ? 'late' : 'absent'),
      })));
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách điểm danh');
    } finally {
      setIsLoadingAttendance(false);
    }
  };

  const updateAttendanceStatus = (studentId, newStatus) => {
    setAttendanceList(prev =>
      prev.map(item => (item.id === studentId || item.hoc_vien_id === studentId || item.hocVienId === studentId ? { ...item, status: newStatus } : item))
    );
  };

  // Lưu điểm danh vào CSDL SQL Server
  const handleSaveAttendance = async () => {
    if (!selectedSchedule?.id) return;
    setIsSavingAttendance(true);
    setErrorMsg(null);
    try {
      const payload = attendanceList.map(st => ({
        hocVienId: st.hoc_vien_id || st.hocVienId || st.id,
        trangThai: st.status === 'present' ? 'co mat' : (st.status === 'late' ? 'di tre' : 'vang mat'),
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
                          onClick={() => updateAttendanceStatus(st.id || st.hoc_vien_id || st.hocVienId, opt.key)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${st.status === opt.key ? opt.color : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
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
            {Number(overview?.attendance?.attendanceRate ?? overview?.avgAttendance ?? 0).toFixed(1)}%
          </p>
          <p className="text-[11px] text-slate-400">Tỉ lệ điểm danh có mặt thực tế trên toàn bộ ca dạy.</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Tổng số học viên</h4>
          <p className="text-2xl sm:text-3xl font-black text-indigo-600">
            {overview?.students?.totalActive ?? overview?.totalStudents ?? 0} học viên
          </p>
          <p className="text-[11px] text-slate-400">Tổng số học viên đang theo học hoặc đã mua khóa học của bạn.</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Tổng số lớp phụ trách</h4>
          <p className="text-2xl sm:text-3xl font-black text-amber-500">
            {overview?.classes?.total ?? overview?.totalClasses ?? 0} lớp
          </p>
          <p className="text-[11px] text-slate-400">Số lớp học đang được phân công giảng dạy.</p>
        </div>
      </div>
    </div>
  );
}

// --- 7. Trang Chỉnh Sửa Hồ Sơ Tài Khoản Toàn Diện ---
function UserProfileEditView({ role = 'teacher' }) {
  const { user, updateUser } = useAuth();
  const toast = useToastContext();
  const isTeacher = role === 'teacher';
  const defaultData = isTeacher ? MOCK_DATA.teacher : MOCK_DATA.student;

  // State chỉnh sửa thông tin cá nhân
  const [profileForm, setProfileForm] = useState({
    name: user?.hoTen || defaultData.name,
    email: user?.email || defaultData.email,
    phone: isTeacher ? '0912 345 678' : '0987 654 321',
    address: 'Quận 1, TP. Hồ Chí Minh',
    dob: isTeacher ? '15/08/1988' : '22/10/2003',
    // Dành cho giảng viên
    title: defaultData.title || 'Giảng viên Chuyên gia TOEIC 985/990',
    bio: 'Hơn 8 năm kinh nghiệm luyện thi TOEIC chuyên sâu 4 kỹ năng. Đã đào tạo hơn 3,500 học viên đạt mục tiêu 750+ và 850+.',
    // Dành cho học viên
    studentCode: defaultData.code || 'HV-9024',
    targetScore: defaultData.target || 'TOEIC 850+',
    examDate: '20/12/2026',
    notes: 'Đặt mục tiêu chinh phục 850+ để xét tốt nghiệp đại học và ứng tuyển các tập đoàn đa quốc gia.'
  });

  // State đổi mật khẩu
  const [pwdForm, setPwdForm] = useState({
    currentPwd: '',
    newPwd: '',
    confirmPwd: ''
  });
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState(false);

  // State lưu thông tin
  const [saveProfileToast, setSaveProfileToast] = useState(false);

  // Tab con trong trang Profile
  const [activeTab, setActiveTab] = useState('info'); // 'info' | 'security' | 'support'

  useEffect(() => {
    if (!isTeacher) return;
    teacherService
      .getProfile()
      .then((data) => {
        if (data) {
          setProfileForm((prev) => ({
            ...prev,
            name: data.hoTen || data.ho_ten || prev.name,
            email: data.email || prev.email,
            phone: data.soDienThoai || data.so_dien_thoai || prev.phone,
          }));
        }
      })
      .catch(() => { });
  }, [isTeacher]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      if (isTeacher) {
        const updated = await teacherService.updateProfile({
          hoTen: profileForm.name.trim(),
          soDienThoai: profileForm.phone.trim(),
        });
        updateUser({
          hoTen: updated?.hoTen || profileForm.name.trim(),
          soDienThoai: updated?.soDienThoai || profileForm.phone.trim(),
        });
      } else {
        await studentPortalService.updateProfile({
          hoTen: profileForm.name.trim(),
          email: profileForm.email.trim(),
          soDienThoai: profileForm.phone.trim(),
        });
        updateUser({
          hoTen: profileForm.name.trim(),
          email: profileForm.email.trim(),
        });
      }
      setSaveProfileToast(true);
      setTimeout(() => setSaveProfileToast(false), 2500);
    } catch (err) {
      toast.error(err?.message || 'Không thể cập nhật hồ sơ');
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    if (!pwdForm.currentPwd) {
      setPwdError('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    const minLen = isTeacher ? 8 : 6;
    if (pwdForm.newPwd.length < minLen) {
      setPwdError(`Mật khẩu mới phải có tối thiểu ${minLen} ký tự.`);
      return;
    }
    if (pwdForm.newPwd !== pwdForm.confirmPwd) {
      setPwdError('Mật khẩu xác nhận không khớp với mật khẩu mới.');
      return;
    }

    try {
      if (isTeacher) {
        await teacherService.changePassword({
          matKhauCu: pwdForm.currentPwd,
          matKhauMoi: pwdForm.newPwd,
        });
      } else {
        await studentPortalService.changePassword({
          currentPassword: pwdForm.currentPwd,
          newPassword: pwdForm.newPwd,
        });
      }
    } catch (err) {
      setPwdError(err?.message || 'Đổi mật khẩu thất bại.');
      return;
    }

    setPwdSuccess(true);
    setPwdForm({ currentPwd: '', newPwd: '', confirmPwd: '' });
    setTimeout(() => setPwdSuccess(false), 2500);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Tiêu đề & Chọn tab */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>Hồ Sơ & Tài Khoản {isTeacher ? 'Giảng Viên' : 'Học Viên'}</span>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${isTeacher
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
              }`}>
              {isTeacher ? 'Giảng Viên' : 'Học Viên'}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Quản lý thông tin cá nhân, cập nhật mục tiêu học tập, đổi mật khẩu và liên hệ ban quản trị
          </p>
        </div>

        {/* Thanh tab con */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl self-start sm:self-auto border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'info'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Thông Tin Cá Nhân</span>
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'security'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Bảo Mật & Mật Khẩu</span>
          </button>
        </div>
      </div>

      {saveProfileToast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>Đã cập nhật thông tin hồ sơ tài khoản thành công!</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 1: THÔNG TIN CÁ NHÂN */}
      {/* ======================================================== */}
      {activeTab === 'info' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-6">
          {/* Avatar & Header Profile */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="relative self-start sm:self-auto">
              <img
                src={user?.anhDaiDien || defaultData.avatar}
                alt="Avatar"
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-slate-100 dark:ring-slate-800 shadow-md"
              />
              <button
                type="button"
                onClick={() => toast.info('Chức năng tải ảnh đại diện mới')}
                className="absolute -bottom-1 -right-1 p-1.5 rounded-lg bg-indigo-600 text-white shadow-md hover:bg-indigo-700 transition-colors"
                title="Đổi ảnh đại diện"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <span>{profileForm.name}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {isTeacher ? 'Giảng Viên' : `Mã HV: ${profileForm.studentCode}`}
                </span>
              </h3>
              <p className="text-xs text-indigo-600 font-semibold">
                {isTeacher ? profileForm.title : `Mục tiêu điểm số: ${profileForm.targetScore}`}
              </p>
              <p className="text-xs text-slate-400 font-mono">{profileForm.email}</p>
            </div>
          </div>

          {/* Form chỉnh sửa chi tiết */}
          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <h4 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider">
              Thông tin liên hệ & cá nhân
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Họ và tên (*):</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Địa chỉ Email (*):</label>
                <input
                  type="email"
                  required
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Số điện thoại (*):</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Ngày sinh:</label>
                <input
                  type="text"
                  value={profileForm.dob}
                  onChange={(e) => setProfileForm({ ...profileForm, dob: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Địa chỉ thường trú:</label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>

            {/* Các trường chuyên biệt */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h4 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider">
                {isTeacher ? 'Hồ sơ chuyên môn giảng dạy' : 'Mục tiêu & Kế hoạch học tập'}
              </h4>

              {isTeacher ? (
                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Chức danh & Chứng chỉ TOEIC:
                    </label>
                    <input
                      type="text"
                      value={profileForm.title}
                      onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Bio tóm tắt kinh nghiệm & phương pháp đào tạo:
                    </label>
                    <textarea
                      rows={3}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 leading-relaxed"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Mục tiêu điểm số TOEIC hướng đến:
                    </label>
                    <input
                      type="text"
                      value={profileForm.targetScore}
                      onChange={(e) => setProfileForm({ ...profileForm, targetScore: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold text-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Ngày dự kiến thi chứng chỉ IIG:
                    </label>
                    <input
                      type="text"
                      value={profileForm.examDate}
                      onChange={(e) => setProfileForm({ ...profileForm, examDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Ghi chú / Kế hoạch cá nhân:
                    </label>
                    <textarea
                      rows={2}
                      value={profileForm.notes}
                      onChange={(e) => setProfileForm({ ...profileForm, notes: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-2 shadow-sm transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Lưu Cập Nhật Hồ Sơ</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: ĐỔI MẬT KHẨU & BẢO MẬT */}
      {/* ======================================================== */}
      {activeTab === 'security' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs max-w-lg space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Thiết Lập Mật Khẩu Mới</h3>
            <p className="text-xs text-slate-400 mt-0.5">Để bảo vệ an toàn tài khoản, mật khẩu cần có tối thiểu 6 ký tự</p>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mật khẩu hiện tại (*):</label>
              <input
                type="password"
                required
                placeholder="Nhập mật khẩu hiện tại của bạn"
                value={pwdForm.currentPwd}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPwd: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mật khẩu mới (*):</label>
              <input
                type="password"
                required
                placeholder="Tối thiểu 6 ký tự"
                value={pwdForm.newPwd}
                onChange={(e) => setPwdForm({ ...pwdForm, newPwd: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Xác nhận mật khẩu mới (*):</label>
              <input
                type="password"
                required
                placeholder="Nhập lại mật khẩu mới"
                value={pwdForm.confirmPwd}
                onChange={(e) => setPwdForm({ ...pwdForm, confirmPwd: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            {pwdError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 text-red-700 dark:text-red-300 font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pwdError}</span>
              </div>
            )}

            {pwdSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-2 animate-pulse">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Đổi mật khẩu thành công! Hãy ghi nhớ mật khẩu mới của bạn.</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Cập Nhật Mật Khẩu Mới</span>
            </button>
          </form>
        </div>
      )}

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
    <div className="space-y-5 sm:space-y-6">
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all duration-200 ${activeTab === 'overview'
            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/25 -translate-y-0.5'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Tổng quan học tập</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all duration-200 ${activeTab === 'schedule'
            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/25 -translate-y-0.5'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Lịch học & điểm danh</span>
        </button>
      </div>
      {activeTab === 'schedule' ? <StudentScheduleView /> : <StudentMyLearningView setTab={setTab} />}
    </div>
  );
}

function StudentCommerceView({ activeTab, setActiveTab, setTab }) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90">
        <button
          type="button"
          onClick={() => setActiveTab('checkout')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all duration-200 ${activeTab === 'checkout'
            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/25 -translate-y-0.5'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Giỏ hàng & thanh toán</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all duration-200 ${activeTab === 'history'
            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/25 -translate-y-0.5'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Lịch sử giao dịch</span>
        </button>
      </div>
      {activeTab === 'history' ? <StudentHistorySupportView setTab={setTab} /> : <StudentCheckoutView setTab={setTab} />}
    </div>
  );
}

function StudentLearningPracticeView({ activeTab, setActiveTab }) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90">
        <button
          type="button"
          onClick={() => setActiveTab('player')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all duration-200 ${activeTab === 'player'
            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/25 -translate-y-0.5'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
        >
          <Video className="w-3.5 h-3.5" />
          <span>Trình phát bài học</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('exam')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all duration-200 ${activeTab === 'exam'
            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/25 -translate-y-0.5'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Phòng thi ETS</span>
        </button>
      </div>
      {activeTab === 'exam' ? <StudentExamQuizView /> : <StudentCoursePlayerView />}
    </div>
  );
}

// --- 1. Góc học tập của tôi (Đọc dữ liệu thực tế từ Microsoft SQL Server) ---
function StudentMyLearningView({ setTab }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const portalSql = usePortalSql();
  const toast = useToastContext();
  const sqlData = portalSql?.sqlOverview;
  const [submissionInputs, setSubmissionInputs] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  const student = {
    ...MOCK_DATA.student,
    name: sqlData?.user?.name || user?.hoTen || MOCK_DATA.student.name,
    target: sqlData?.user?.target || MOCK_DATA.student.target,
    enrolledCourses: sqlData?.enrolledCourses || [],
    enrolledClasses: sqlData?.enrolledClasses || [],
    assignments: sqlData?.assignments || [],
  };
  const avgProgress =
    student.enrolledCourses.length > 0
      ? Math.round(
          student.enrolledCourses.reduce((sum, c) => sum + Number(c.progress || 0), 0) /
            student.enrolledCourses.length
        )
      : 0;

  const handleSubmitAssignment = async (assignmentId) => {
    const fileUrl = String(submissionInputs[assignmentId] || '').trim();
    if (!fileUrl) {
      toast?.error?.('Vui lòng nhập đường dẫn hoặc nội dung bài nộp');
      return;
    }
    try {
      setSubmittingId(assignmentId);
      await studentPortalService.submitAssignment(assignmentId, fileUrl);
      toast?.success?.('Nộp bài tập thành công!');
      await portalSql?.refresh?.();
    } catch (error) {
      toast?.error?.(error?.message || 'Không thể nộp bài tập');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Banner chào mừng thiết kế Aurora Glassmorphism cao cấp */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-900 p-6 sm:p-8 lg:p-9 text-white shadow-2xl shadow-indigo-950/20 border border-white/10">
        {/* Ánh sáng nền trang trí */}
        <div className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:20px_20px] opacity-50" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-200 backdrop-blur-md border border-white/15">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Không Gian Học Tập Cá Nhân</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
              Chào mừng trở lại,{' '}
              <span className="bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
                {user?.hoTen || student.name}
              </span>
              !
            </h2>

            <p className="text-indigo-100/90 text-xs sm:text-sm leading-relaxed max-w-xl">
              Mục tiêu hiện tại:{' '}
              <strong className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-amber-400/20 text-amber-300 border border-amber-300/30 font-extrabold">
                {student.target}
              </strong>
              . Bạn đã hoàn thành <strong className="text-white underline decoration-cyan-400 underline-offset-4">75% lộ trình</strong> khóa học chính.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {student.enrolledCourses.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setTab('player')}
                  className="group px-5 py-3 rounded-2xl bg-white text-indigo-950 text-xs sm:text-sm font-extrabold hover:bg-indigo-50 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 shadow-lg shadow-black/20 flex items-center justify-center gap-2"
                >
                  <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                  </div>
                  <span>Tiếp tục học bài gần nhất</span>
                  <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-1 transition-transform" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/store')}
                  className="group px-5 py-3 rounded-2xl bg-white text-indigo-950 text-xs sm:text-sm font-extrabold hover:bg-indigo-50 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 shadow-lg shadow-black/20 flex items-center justify-center gap-2"
                >
                  <span>Khám phá khóa học tại Cửa hàng</span>
                  <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-1 transition-transform" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setTab('exam')}
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white text-xs sm:text-sm font-bold hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Clock className="w-4 h-4 text-cyan-300" />
                <span>Làm bài thi thử ETS</span>
              </button>
            </div>
          </div>

          {/* Khối hiển thị trực quan tiến độ 75% hiện có của học viên */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-5 flex items-center gap-4 shrink-0 lg:min-w-[270px]">
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 p-0.5 shadow-lg shrink-0 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950/90 rounded-[14px] flex flex-col items-center justify-center">
                <span className="text-lg font-black text-white leading-none">{avgProgress}%</span>
                <span className="text-[9px] font-bold text-cyan-300 uppercase mt-0.5">Tiến độ</span>
              </div>
            </div>
            <div className="space-y-1.5 min-w-0 flex-1">
              <span className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider block">
                Lộ trình chính
              </span>
              <p className="text-sm font-extrabold text-white truncate">{student.target}</p>
              <div className="w-full h-2 rounded-full bg-slate-950/50 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300 transition-all duration-300"
                  style={{ width: `${avgProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Khóa học đã đăng ký */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Khóa học đã đăng ký ({student.enrolledCourses.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chọn khóa học để tiếp tục xem bài giảng và tài liệu
              </p>
            </div>
          </div>
        </div>

        {student.enrolledCourses.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Bạn chưa đăng ký khóa học nào
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hãy chọn khóa học phù hợp tại Cửa hàng để bắt đầu lộ trình luyện thi của bạn.
            </p>
            <button
              type="button"
              onClick={() => navigate('/store')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
            >
              Khám phá khóa học tại Cửa hàng
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {student.enrolledCourses.map((crs) => (
            <div
              key={crs.id}
              onClick={() => setTab('player')}
              className="group cursor-pointer bg-white dark:bg-slate-900/95 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-indigo-600/10 hover:border-indigo-500/60 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="h-40 sm:h-44 relative overflow-hidden">
                  <img
                    src={crs.banner}
                    alt={crs.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-white bg-slate-900/70 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full">
                      {crs.completedLessons}/{crs.totalLessons} bài học
                    </span>
                    <span className="text-[11px] font-extrabold text-emerald-300 bg-emerald-950/80 backdrop-blur-md border border-emerald-400/30 px-3 py-1 rounded-full">
                      Hoàn thành {crs.progress}%
                    </span>
                  </div>

                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-indigo-600/90 backdrop-blur-md px-3 py-1 rounded-xl shadow-md">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>{crs.teacher}</span>
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <div>
                    <h4 className="font-black text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                      {crs.title}
                    </h4>
                    <div className="mt-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <Play className="w-3 h-3 fill-current" />
                      </div>
                      <span className="truncate">
                        Đang học: <strong className="text-slate-900 dark:text-white">{crs.lastAccessed}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-500 dark:text-slate-400">Tiến độ khóa học</span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">
                        {crs.progress}% ({crs.completedLessons}/{crs.totalLessons} bài)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
                      <div
                        className="bg-gradient-to-r from-indigo-600 via-blue-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${crs.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTab('player');
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-indigo-600/20 group-hover:shadow-lg group-hover:shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Vào học ngay</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Lớp học trực tiếp đang tham gia */}
      <div className="bg-white dark:bg-slate-900/95 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                Lớp học trực tiếp đang tham gia
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Theo dõi lịch học cố định và tình trạng chuyên cần trên lớp
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {student.enrolledClasses.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700">
              Bạn chưa ghi danh lớp học trực tiếp nào trong SQL Server.
            </div>
          ) : (
            student.enrolledClasses.map((cls) => (
              <div
                key={cls.id}
                onClick={() => setTab('schedule')}
                className="group cursor-pointer p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-50 via-white to-indigo-50/30 dark:from-slate-800/70 dark:via-slate-900 dark:to-indigo-950/30 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-500/60 hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      <span>Đang theo học</span>
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300">
                      Chuyên cần: {cls.attendanceRate}%
                    </span>
                  </div>

                  <h5 className="font-black text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {cls.name}
                  </h5>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-500" />
                      <span>
                        GV: <strong className="text-slate-800 dark:text-slate-200">{cls.teacher}</strong>
                      </span>
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-500" />
                      <span>{cls.schedule}</span>
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400">
                      <span>{cls.room}</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTab('schedule');
                  }}
                  className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 text-xs font-extrabold text-slate-700 dark:text-slate-200 shadow-xs transition-all flex items-center gap-2 shrink-0"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Xem thời khóa biểu</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bài tập được giao từ giảng viên (SQL Server dbo.bai_tap & dbo.bai_tap_nop) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <FileText className="w-5 h-5" />
              </span>
              <span>Bài tập được giao</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 ml-11">
              Danh sách bài tập từ giảng viên các lớp bạn đang theo học
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 self-start sm:self-auto">
            {student.assignments.length} bài tập
          </span>
        </div>

        {student.assignments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Chưa có bài tập nào được giao cho lớp của bạn.
          </div>
        ) : (
          <div className="space-y-3">
            {student.assignments.map((bt) => {
              const isSubmitted = Boolean(bt.submissionId);
              const inputVal =
                submissionInputs[bt.id] !== undefined ? submissionInputs[bt.id] : bt.submittedFile || '';
              return (
                <div
                  key={bt.id}
                  className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[11px] font-extrabold">
                          {bt.className}
                        </span>
                        {isSubmitted ? (
                          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                            Đã nộp {bt.submittedAt ? `(${bt.submittedAt})` : ''}
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                            Chưa nộp
                          </span>
                        )}
                        {bt.score !== null && (
                          <span className="px-2.5 py-0.5 rounded-lg bg-purple-100 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 text-[11px] font-extrabold">
                            Điểm: {bt.score}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{bt.title}</h4>
                      {bt.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 whitespace-pre-line">{bt.description}</p>
                      )}
                      {bt.dueDate && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          Hạn nộp: <span className="font-semibold">{bt.dueDate}</span>
                        </p>
                      )}
                      {bt.feedback && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1.5 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-lg">
                          Nhận xét của giảng viên: {bt.feedback}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={inputVal}
                      onChange={(e) =>
                        setSubmissionInputs((prev) => ({ ...prev, [bt.id]: e.target.value }))
                      }
                      placeholder="Nhập link bài làm (Google Drive, Docs...) hoặc nội dung trả lời"
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      disabled={submittingId === bt.id}
                      onClick={() => handleSubmitAssignment(bt.id)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-extrabold transition-colors shrink-0"
                    >
                      {submittingId === bt.id ? 'Đang nộp...' : isSubmitted ? 'Nộp lại' : 'Nộp bài'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// --- 3. Giỏ hàng & Thanh toán (Kết nối trực tiếp dbo.don_hang & dbo.ma_giam_gia trong SQL Server) ---
function StudentCheckoutView({ setTab }) {
  const navigate = useNavigate();
  const location = useLocation();
  const portalSql = usePortalSql();
  const toast = useToastContext();
  const [storeCourses, setStoreCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('bank');
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdInvoiceCode, setCreatedInvoiceCode] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [qrOrders, setQrOrders] = useState([]);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const handledPaymentReturnRef = useRef('');
  const refreshSqlOverview = portalSql?.refreshSqlOverview;

  const enrolledCourses = portalSql?.sqlOverview?.enrolledCourses || [];
  const availableCourses = storeCourses.filter(
    (course) => !enrolledCourses.some((enrolled) => String(enrolled.id).toLowerCase() === String(course.id).toLowerCase())
  );
  const purchasableCourse =
    availableCourses.find((course) => String(course.id).toLowerCase() === String(selectedCourseId).toLowerCase()) ||
    availableCourses[0] ||
    null;
  const originalTotal = Number(purchasableCourse?.price || 0);
  const finalTotal = Math.max(0, originalTotal - discountAmount);

  useEffect(() => {
    let isActive = true;
    studentPortalService.getStoreCourses()
      .then((res) => {
        if (isActive && res?.success && Array.isArray(res.data)) setStoreCourses(res.data);
      })
      .catch(() => { });
    return () => { isActive = false; };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search || '');
    const paymentState = params.get('payment');
    const orderIdParam = params.get('orderId');
    if (!paymentState) return;
    const returnKey = `${paymentState}:${orderIdParam || ''}`;
    if (handledPaymentReturnRef.current === returnKey) return;

    if (paymentState === 'cancel') {
      handledPaymentReturnRef.current = returnKey;
      toast.info('Bạn đã hủy thanh toán trên cổng SePay.');
      navigate('/hoc-vien', { replace: true });
      return;
    }
    if (paymentState === 'error') {
      handledPaymentReturnRef.current = returnKey;
      toast.error('Thanh toán trên cổng SePay chưa thành công. Vui lòng thử lại.');
      navigate('/hoc-vien', { replace: true });
      return;
    }
    if (paymentState === 'success' && orderIdParam) {
      handledPaymentReturnRef.current = returnKey;
      let active = true;
      studentPortalService
        .getOrderPaymentStatus(orderIdParam, { sync: true })
        .then(async (res) => {
          if (!active || !res?.success || !res?.data) return;
          const data = res.data;
          setQrOrders([
            {
              orderId: data.orderId,
              courseTitle: data.courseTitle,
              finalAmount: data.finalAmount,
              status: data.status,
              paid: data.paid,
              unlocked: data.unlocked,
              transactionCode: data.transactionCode,
              transferContent: data.paymentInfo?.transferContent,
              paymentInfo: data.paymentInfo,
              sepayCheckout: data.sepayCheckout,
            },
          ]);
          setIsQrModalOpen(true);
          if (data.paid && data.unlocked) {
            await refreshSqlOverview?.();
            toast.success(`Thanh toán SePay thành công! Đã mở khóa "${data.courseTitle || 'khóa học'}".`);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active) navigate('/hoc-vien', { replace: true });
        });
      return () => {
        active = false;
      };
    }
  }, [location.search, navigate, refreshSqlOverview, toast]);

  const handleApplyCoupon = async () => {
    if (!purchasableCourse?.id) {
      toast.warning('Vui lòng chọn khóa học cần thanh toán');
      return;
    }
    if (!couponCode.trim()) {
      toast.warning('Vui lòng nhập mã giảm giá');
      return;
    }
    try {
      const res = await studentPortalService.validateCoupon({
        code: couponCode.trim(),
        amount: originalTotal,
        courseId: purchasableCourse.id,
      });
      if (res?.success && res?.data) {
        if (Number(res.data.finalAmount ?? 0) <= 0) {
          setDiscountAmount(0);
          setCouponApplied(false);
          toast.warning('Mã giảm giá này làm số tiền thanh toán về 0đ, chưa hỗ trợ qua QR.');
          return;
        }
        const disc = Number(res.data.discountAmount ?? 0);
        setDiscountAmount(disc);
        setCouponApplied(true);
        toast.success(`Đã áp dụng mã giảm giá ${disc.toLocaleString('vi-VN')}đ!`);
        return;
      }
      throw new Error('Mã giảm giá không hợp lệ hoặc đã hết hạn');
    } catch (err) {
      setDiscountAmount(0);
      setCouponApplied(false);
      toast.error(err.message || 'Mã giảm giá không hợp lệ');
    }
  };

  const handleCheckoutNow = async () => {
    if (isSubmittingOrder || !purchasableCourse?.id) return;
    setIsSubmittingOrder(true);
    try {
      const res = await studentPortalService.initQRPayment({
        courseId: purchasableCourse.id,
        couponCode: couponApplied ? couponCode.trim() : null,
        paymentMethod: paymentMethod.toUpperCase(),
        returnPath: '/hoc-vien',
      });
      const orderObj = res?.data?.order;
      if (!res?.success || !orderObj || orderObj.status !== 'pending') {
        throw new Error('Máy chủ chưa xác nhận trạng thái đơn hàng.');
      }
      setCreatedInvoiceCode(orderObj.transferContent || orderObj.orderCode || String(orderObj.orderId));
      setQrOrders([orderObj]);
      setIsQrModalOpen(true);
      toast.info('Vui lòng quét mã QR MBBank và giữ nguyên nội dung chuyển khoản để tự động mở khóa học.');
      setIsSuccess(true);
    } catch (err) {
      toast.error(err.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <ShoppingCart className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Giỏ Hàng & Thanh Toán</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Xác nhận thông tin đơn hàng và chọn cổng thanh toán an toàn
          </p>
        </div>
      </div>

      {isSuccess ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-amber-500/40 p-8 sm:p-10 text-center space-y-4 shadow-2xl shadow-amber-500/10 animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-amber-500/30">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">Đơn Hàng Đang Chờ Thanh Toán</h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Mã nội dung chuyển khoản <strong className="text-slate-800 dark:text-slate-200 font-mono">{createdInvoiceCode}</strong> đã được tạo. Khóa học sẽ tự động mở ngay khi webhook xác nhận tiền vào tài khoản MBBank.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {qrOrders.length > 0 && (
              <button
                onClick={() => setIsQrModalOpen(true)}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-lg transition-all inline-flex items-center gap-2"
              >
                <span>Mở Mã QR Thanh Toán</span>
              </button>
            )}
            <button
              onClick={() => setIsSuccess(false)}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-indigo-600/25 transition-all inline-flex items-center gap-2"
            >
              <span>Đóng</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          <div className="md:col-span-2 space-y-4 sm:space-y-5">
            {/* Thẻ khóa học đăng ký */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Khóa học mới</h4>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                  {availableCourses.length > 0 ? `${availableCourses.length} khóa khả dụng` : 'Đã đăng ký hết'}
                </span>
              </div>

              {availableCourses.length > 1 && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    Chọn khóa học muốn đăng ký
                  </label>
                  <select
                    value={purchasableCourse?.id || ''}
                    onChange={(e) => {
                      setSelectedCourseId(e.target.value);
                      setCouponApplied(false);
                      setDiscountAmount(0);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {availableCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title} — {Number(course.price || 0).toLocaleString('vi-VN')} đ
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                      {purchasableCourse?.title || 'Không có khóa học mới để đăng ký'}
                    </h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {purchasableCourse?.teacher || 'Chọn khóa học chưa đăng ký'}
                    </p>
                  </div>
                </div>
                <span className="font-black text-sm sm:text-base text-indigo-600 dark:text-indigo-400 shrink-0">
                  {originalTotal.toLocaleString('vi-VN')} đ
                </span>
              </div>

              <div className="pt-1">
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                  Mã ưu đãi học phí
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    placeholder="Nhập mã giảm giá (VD: TOEICMASTER2026)"
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      setCouponApplied(false);
                      setDiscountAmount(0);
                    }}
                    className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/30 font-mono font-extrabold uppercase text-indigo-700 dark:text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-extrabold rounded-xl transition-colors"
                  >
                    Áp dụng
                  </button>
                </div>
              </div>
            </div>

            {/* Cổng thanh toán */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-3.5">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Chọn phương thức thanh toán</h4>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">Hỗ trợ VietQR MBBank tự động đối soát qua Webhook — mở khóa học ngay sau khi chuyển khoản.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'bank', name: 'MBBank VietQR', desc: 'Tự động mở khóa 24/7', accent: 'text-emerald-600' },
                  { id: 'vnpay', name: 'VNPAY QR', desc: 'Quét mã qua cổng', accent: 'text-blue-600' },
                ].map((item) => {
                  const selected = paymentMethod === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setPaymentMethod(item.id)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all duration-200 flex items-center justify-between sm:flex-col sm:items-start gap-2 ${selected
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 ring-2 ring-indigo-500/20 shadow-sm -translate-y-0.5'
                        : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700'
                        }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className={`text-xs font-black ${item.accent}`}>{item.name}</span>
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center ${selected ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-700'
                            }`}
                        >
                          {selected && <Check className="w-2.5 h-2.5" />}
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400">{item.desc}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tóm tắt thanh toán */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4 h-fit">
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
              Tóm tắt đơn hàng
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Học phí gốc:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {originalTotal.toLocaleString('vi-VN')} đ
                </span>
              </div>
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                <span>Ưu đãi mã giảm giá:</span>
                <span>-{discountAmount.toLocaleString('vi-VN')} đ</span>
              </div>
              <div className="pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 flex justify-between items-baseline">
                <span className="font-extrabold text-xs text-slate-900 dark:text-white">Tổng thanh toán:</span>
                <span className="font-black text-lg text-indigo-600 dark:text-indigo-400">
                  {finalTotal.toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckoutNow}
              disabled={isSubmittingOrder || !purchasableCourse}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-60 disabled:cursor-wait text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-indigo-600/25 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>{isSubmittingOrder ? 'Đang tạo mã QR…' : 'Thanh Toán Qua QR MBBank'}</span>
            </button>
          </div>
        </div>
      )}

      <QrPaymentModal
        isOpen={isQrModalOpen}
        orders={qrOrders}
        onClose={() => setIsQrModalOpen(false)}
        onOrderPaid={async (paidData) => {
          setQrOrders((prev) =>
            prev.map((o) =>
              String(o.orderId).toLowerCase() === String(paidData.orderId).toLowerCase()
                ? { ...o, status: 'paid', paid: true, unlocked: true, transactionCode: paidData.transactionCode }
                : o
            )
          );
          await portalSql?.refreshSqlOverview?.();
        }}
        onGoToLearning={() => {
          setIsQrModalOpen(false);
          setIsSuccess(false);
          setTab?.('mylearning');
        }}
      />
    </div>
  );
}

// --- 4. Trình phát Bài học (Đọc chương & bài học từ dbo.chuong_khoa_hoc & dbo.noi_dung_khoa_hoc trong SQL Server) ---
function StudentCoursePlayerView() {
  const portalSql = usePortalSql();
  const enrolledCourses = portalSql?.sqlOverview?.enrolledCourses || [];
  const sqlChapters = portalSql?.sqlOverview?.curriculumChapters || [];
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const activeCourseId = selectedCourseId || enrolledCourses[0]?.id || '';
  const activeCourse = enrolledCourses.find((c) => String(c.id).toLowerCase() === String(activeCourseId).toLowerCase()) || enrolledCourses[0];

  const defaultChapters = [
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

  const filteredSqlChapters = activeCourseId
    ? sqlChapters.filter((ch) => String(ch.courseId).toLowerCase() === String(activeCourseId).toLowerCase())
    : sqlChapters;
  const chapters = sqlChapters.length > 0 ? filteredSqlChapters : defaultChapters;
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLessonId, setCurrentLessonId] = useState(
    chapters[0]?.lessons?.[0]?.id || ''
  );
  const [currentLesson, setCurrentLesson] = useState(
    chapters[0]?.lessons?.[0]?.title || 'Bài 1: Bí quyết xử lý tranh tả người & tả vật'
  );

  if (enrolledCourses.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
        <p className="text-base font-extrabold text-slate-900 dark:text-white">
          Bạn chưa đăng ký khóa học nào
        </p>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Hãy chọn và thanh toán khóa học tại Cửa hàng để mở khóa bài giảng và tài liệu.
        </p>
        <a
          href="/store"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold transition-colors"
        >
          Khám phá khóa học tại Cửa hàng
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400">
            <BookOpen className="w-3.5 h-3.5" />
            {enrolledCourses.length > 1 ? (
              <select
                value={activeCourseId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedCourseId(nextId);
                  const nextChapters = sqlChapters.filter(
                    (ch) => String(ch.courseId).toLowerCase() === String(nextId).toLowerCase()
                  );
                  if (nextChapters[0]?.lessons?.[0]) {
                    setCurrentLessonId(nextChapters[0].lessons[0].id);
                    setCurrentLesson(nextChapters[0].lessons[0].title);
                  }
                }}
                className="bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 rounded-lg px-2 py-0.5 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300 focus:outline-none"
              >
                {enrolledCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            ) : (
              <span>{activeCourse?.title || 'Khóa TOEIC Bứt Phá 750+'}</span>
            )}
          </div>
          <h2 className="text-sm sm:text-lg font-black text-slate-900 dark:text-white line-clamp-1">{currentLesson}</h2>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60 font-extrabold">
            Tiến độ: {activeCourse?.progress ?? 0}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Video Container 16:9 cinema glass */}
          <div className="group bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 rounded-3xl overflow-hidden aspect-video max-h-[360px] sm:max-h-[400px] lg:max-h-[430px] w-full relative flex items-center justify-center shadow-2xl border border-slate-800">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.18),transparent_65%)] pointer-events-none" />

            {(() => {
              const allLessons = chapters.flatMap((c) => c.lessons || []);
              const activeLessonObj =
                allLessons.find((l) => String(l.id) === String(currentLessonId)) ||
                allLessons.find((l) => l.title === currentLesson) ||
                allLessons[0];
              if (activeLessonObj?.videoUrl) {
                return (
                  <video
                    key={`${activeLessonObj.id}_${activeLessonObj.videoUrl}`}
                    controls
                    className="w-full h-full object-contain bg-black relative z-10"
                    src={activeLessonObj.videoUrl}
                  />
                );
              }
              return (
                <>
                  <div className="relative z-10 text-center text-white space-y-3 p-4">
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center mx-auto cursor-pointer hover:scale-110 active:scale-95 transition-all duration-300 shadow-2xl shadow-indigo-500/50 ring-8 ring-white/10"
                    >
                      {isPlaying ? <Pause className="w-6 h-6 sm:w-7 sm:h-7" /> : <Play className="w-6 h-6 sm:w-7 sm:h-7 ml-1 fill-white" />}
                    </button>
                    <p className="text-xs sm:text-sm font-semibold text-indigo-100">
                      {isPlaying ? 'Đang phát video bài giảng Full HD 1080p...' : 'Nhấp để bắt đầu xem video bài giảng'}
                    </p>
                  </div>

                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent p-4 space-y-2.5 text-white text-xs">
                    <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden cursor-pointer">
                      <div className="w-[45%] h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-slate-300">14:20 / 32:00</span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-white/15 backdrop-blur-md border border-white/10">
                        1080p • 1.25x
                      </span>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Download tài liệu */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 shadow-xs hover:border-indigo-400 transition-colors">
            <div className="flex items-center gap-3 text-xs min-w-0">
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-500 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-slate-900 dark:text-white truncate">
                  Slide_Bai_36_Scanning_Part7.pdf
                </p>
                <p className="text-[11px] text-slate-400">Tài liệu đính kèm bài giảng • 4.2 MB</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 rounded-xl text-xs font-extrabold hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-1.5 shrink-0">
              <Download className="w-3.5 h-3.5" />
              <span>Tải tài liệu</span>
            </button>
          </div>
        </div>

        {/* Playlist */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Nội dung bài học</h4>
            <span className="text-[11px] font-bold text-slate-400">2 chương</span>
          </div>

          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {chapters.map((chap) => (
              <div key={chap.id} className="space-y-2">
                <h5 className="font-extrabold text-[11px] text-slate-400 uppercase tracking-wider px-1">
                  {chap.title}
                </h5>
                {chap.lessons.map((les) => {
                  const isCurrent = currentLessonId ? String(currentLessonId) === String(les.id) : currentLesson === les.title;
                  return (
                    <div
                      key={les.id}
                      onClick={async () => {
                        setCurrentLessonId(les.id);
                        setCurrentLesson(les.title);
                        try {
                          await studentPortalService.completeLesson(chap.courseId || 'default', les.id);
                          await portalSql?.refreshSqlOverview?.();
                        } catch {
                          // ignore
                        }
                      }}
                      className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between gap-2.5 text-xs transition-all duration-200 ${isCurrent
                        ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-extrabold shadow-xs -translate-y-0.5'
                        : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {les.completed ? (
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : isCurrent ? (
                          <Play className="w-4 h-4 text-indigo-600 fill-indigo-600 shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-600 shrink-0" />
                        )}
                        <span className="truncate">{les.title}</span>
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-slate-400 shrink-0">
                        {les.duration}
                      </span>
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
  const toast = useToastContext();
  const [examStatus, setExamStatus] = useState('in_progress');
  const [timeLeft, setTimeLeft] = useState(7200);
  const [etsTest, setEtsTest] = useState(null);
  const [loadingTest, setLoadingTest] = useState(true);
  const [submittingTest, setSubmittingTest] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [examResult, setExamResult] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingTest(true);
        const res = await studentPortalService.getEtsTest();
        const data = res?.data || res;
        if (mounted && data?.id) {
          setEtsTest(data);
          setTimeLeft(Number(data.timeLimitMinutes || 120) * 60);
        }
      } catch (err) {
        toast?.error?.(err?.message || 'Không thể tải đề thi ETS từ SQL Server');
      } finally {
        if (mounted) setLoadingTest(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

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
    <div className="space-y-4 sm:space-y-5">
      {examStatus === 'submitted' ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-7 sm:p-10 shadow-2xl max-w-2xl mx-auto space-y-5 text-center animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/25">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Hoàn thành bài thi
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
              Kết Quả Thi TOEIC Mock Test
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-400">Listening</span>
              <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 mt-0.5">{examResult?.listeningScore ?? 0}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-400">Reading</span>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{examResult?.readingScore ?? 0}</p>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md">
              <span className="text-[11px] font-bold text-indigo-100">Tổng điểm</span>
              <p className="text-xl font-black mt-0.5">{examResult?.totalScore ?? 0} / 990</p>
            </div>
          </div>
          {examResult && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Đúng {examResult.correctCount}/{examResult.totalQuestions} câu • Lần thi thứ {examResult.attempt} (đã lưu SQL Server & gửi về giảng viên)
            </p>
          )}

          <button
            onClick={() => {
              setSelectedAnswers({});
              setExamResult(null);
              setExamStatus('in_progress');
            }}
            className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold shadow-md transition-all"
          >
            Làm lại bài thi
          </button>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-5">
          {/* Header phòng thi responsive */}
          <div className="sticky top-16 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Phòng Thi Trực Tuyến Chuẩn IIG
                </span>
                <h3 className="font-black text-xs sm:text-base text-slate-900 dark:text-white truncate">
                  {etsTest?.title || 'ETS 2024 Actual Test — Listening & Reading'}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200/80 dark:border-red-800/60 text-red-600 dark:text-red-400 font-mono font-black text-xs sm:text-sm">
                <Clock className="w-4 h-4 animate-pulse" />
                <span>{formatTimer(timeLeft)}</span>
              </div>
              <button
                disabled={submittingTest || !etsTest?.id}
                onClick={async () => {
                  try {
                    setSubmittingTest(true);
                    const res = await studentPortalService.submitEtsTest(etsTest.id, selectedAnswers);
                    setExamResult(res?.data || res);
                    setExamStatus('submitted');
                    toast?.success?.('Đã nộp bài và lưu điểm!');
                  } catch (err) {
                    toast?.error?.(err?.message || 'Không thể nộp bài thi');
                  } finally {
                    setSubmittingTest(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold shadow-sm shadow-emerald-600/20 transition-all"
              >
                {submittingTest ? 'Đang chấm...' : 'Nộp Bài'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
            <div className="lg:col-span-2 space-y-4">
              {loadingTest ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                  Đang tải đề thi ETS từ SQL Server...
                </div>
              ) : (etsTest?.questions || []).length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                  Chưa có câu hỏi nào trong đề thi ETS.
                </div>
              ) : (
                (etsTest?.questions || []).map((q, qIdx) => (
                  <div key={q.id} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                      <span className="font-extrabold px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300">
                        {q.skill || 'TOEIC'}
                      </span>
                      <span className="font-bold text-slate-400">
                        Câu {qIdx + 1} / {etsTest.questions.length}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {q.text}
                    </p>

                    <div className="space-y-2.5">
                      {(q.choices || []).map((choice, cIdx) => {
                        const optKey = ['A', 'B', 'C', 'D'][cIdx] || String(cIdx + 1);
                        const isSelected = String(selectedAnswers[q.id] || '').toLowerCase() === String(choice.id).toLowerCase();
                        return (
                          <div
                            key={choice.id}
                            onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: choice.id }))}
                            className={`p-3.5 rounded-2xl border cursor-pointer text-xs sm:text-sm flex items-center justify-between gap-3 transition-all duration-200 ${isSelected
                              ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-200 font-extrabold ring-2 ring-indigo-500/15 -translate-y-0.5 shadow-xs'
                              : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 hover:bg-slate-50/70 dark:hover:bg-slate-800/50'
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black transition-colors ${isSelected
                                  ? 'bg-indigo-600 text-white shadow-xs'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                  }`}
                              >
                                {optKey}
                              </div>
                              <span>{choice.text}</span>
                            </div>
                            {isSelected && <CheckCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Bảng câu hỏi */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-3.5 h-fit">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
                  Danh sách câu hỏi
                </h4>
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                  {Object.keys(selectedAnswers).length}/10 đã chọn
                </span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                  const isDone = selectedAnswers[num];
                  return (
                    <button
                      key={num}
                      className={`h-9 rounded-xl text-xs font-extrabold transition-all duration-200 ${isDone
                        ? 'bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-500/25'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'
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

// --- 6. Lịch học & Điểm danh (Đọc trực tiếp từ dbo.lich_hoc & dbo.diem_danh trong SQL Server) ---
function StudentScheduleView() {
  const portalSql = usePortalSql();
  const sqlSchedules = portalSql?.sqlOverview?.schedules;
  const sqlClass = portalSql?.sqlOverview?.enrolledClasses?.[0];

  const scheduleItems =
    sqlSchedules?.length > 0
      ? sqlSchedules.map((s, idx) => ({
        id: s.sessionNumber || idx + 1,
        title: s.title,
        date: s.date,
        room: s.room,
        status: s.status,
      }))
      : [
        { id: 1, title: 'Buổi 1: Tổng quan bài thi & Part 1', date: '04/11/2026', room: 'Phòng P.402', status: 'Đã tham gia' },
        { id: 2, title: 'Buổi 2: Câu hỏi phủ định Part 2', date: '06/11/2026', room: 'Phòng P.402', status: 'Đã tham gia' },
        { id: 3, title: 'Buổi 3: Luyện nghe Part 3', date: '11/11/2026', room: 'Phòng P.402', status: 'Hôm nay' },
      ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <Calendar className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Thời Khóa Biểu & Chuyên Cần</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Lịch học, phòng học offline / Meet và lịch sử điểm danh
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Lớp đang theo học
            </span>
            <h4 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
              {sqlClass?.name || 'Lớp: TOEIC Cấp Tốc 750+ (K28)'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lịch học cố định: Thứ 2 - 4 - 6 (18:00 - 20:00)
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 font-extrabold shrink-0">
              Chuyên cần: 92%
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {scheduleItems.map((s) => {
            const isToday = s.status === 'Hôm nay';
            return (
              <div
                key={s.id}
                className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isToday
                  ? 'border-indigo-500/60 bg-indigo-50/40 dark:bg-indigo-950/30 shadow-xs'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700'
                  }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${isToday
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                  >
                    #{s.id}
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400">
                      Buổi #{s.id} • {s.date}
                    </span>
                    <h5 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">{s.title}</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.room}</p>
                  </div>
                </div>
                <span
                  className={`self-start sm:self-auto px-3 py-1 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 ${isToday
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60'
                    }`}
                >
                  {isToday ? <Clock className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                  <span>{s.status}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// --- 7. Chứng chỉ & Đánh giá (Tự động lưu đánh giá sao vào dbo.danh_gia_khoa_hoc trong SQL Server) ---
function StudentCertificatesView() {
  const portalSql = usePortalSql();
  const toast = useToastContext();
  const sqlCerts = portalSql?.sqlOverview?.certificates || [];
  const cert = sqlCerts[0] || null;
  const enrolledCourses = portalSql?.sqlOverview?.enrolledCourses || [];
  const completedCourses = enrolledCourses.filter((course) => course.status === 'hoan thanh');
  const [reviewCourseId, setReviewCourseId] = useState('');
  const [ratingStars, setRatingStars] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const reviewCourse = completedCourses.find(
    (course) => String(course.id) === String(reviewCourseId)
  ) || completedCourses[0];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <Award className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            Chứng Chỉ Khóa Học & Đánh Giá
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tải về chứng chỉ hoàn thành khóa học và gửi nhận xét
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-3xl border border-amber-300/70 dark:border-amber-700/50 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="pointer-events-none absolute -top-16 -right-16 w-40 h-40 rounded-full bg-amber-400/10 blur-2xl" />
          {cert ? (
            <>
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/20">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                    {cert.status === 'het han' ? 'Đã hết hạn' : cert.status === 'bi thu hoi' ? 'Đã thu hồi' : 'Đã cấp'}
                  </span>
                  <h4 className="font-black text-sm sm:text-base text-slate-900 dark:text-white mt-1">
                    {cert.course || cert.courseName}
                  </h4>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 text-xs font-mono space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Mã chứng chỉ:</span>
                  <strong className="text-slate-800 dark:text-slate-200">{cert.code || cert.certificateNumber}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Ngày cấp:</span>
                  <strong className="text-slate-800 dark:text-slate-200">{cert.issuedDate || cert.issueDate}</strong>
                </div>
                {cert.expiryDate && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Ngày hết hạn:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{cert.expiryDate}</strong>
                  </div>
                )}
              </div>

              <button
                onClick={() => toast.info('Đang tải file PDF Chứng chỉ TOEIC Master...')}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Tải Chứng Chỉ (PDF)</span>
              </button>
            </>
          ) : (
            <div className="min-h-48 flex flex-col items-center justify-center text-center gap-2 rounded-2xl border border-dashed border-amber-300/70 dark:border-amber-700/50 bg-amber-50/50 dark:bg-amber-950/10 p-5">
              <Award className="w-8 h-8 text-amber-500" />
              <p className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                Bạn chưa được cấp chứng chỉ
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chứng chỉ sẽ hiển thị tại đây sau khi trung tâm cấp cho bạn.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
              Đánh giá sao khóa học
            </h4>
            {completedCourses.length > 1 ? (
              <select
                value={reviewCourse?.id || ''}
                onChange={(event) => setReviewCourseId(event.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60"
              >
                {completedCourses.map((course) => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </select>
            ) : reviewCourse ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Khóa học: <strong>{reviewCourse.title}</strong>
              </p>
            ) : (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Hoàn thành khóa học trước khi gửi đánh giá.
              </p>
            )}
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingStars(star)}
                  disabled={!reviewCourse || submittingReview}
                  className={`text-xl transition-transform hover:scale-125 ${star <= ratingStars ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'
                    }`}
                >
                  ★
                </button>
              ))}
              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 ml-2 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60">
                {ratingStars}.0 / 5.0
              </span>
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              placeholder="Chia sẻ cảm nhận của bạn về khóa học..."
              onChange={(e) => setReviewComment(e.target.value)}
              disabled={!reviewCourse || submittingReview}
              className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
            />
          </div>
          <button
            onClick={async () => {
              if (!reviewCourse || submittingReview) return;
              setSubmittingReview(true);
              try {
                await studentPortalService.submitCourseReview(reviewCourse.id, {
                  rating: ratingStars,
                  comment: reviewComment,
                });
                toast.success('Đã gửi đánh giá thành công!');
              } catch (error) {
                toast.error(error.message || 'Không thể gửi đánh giá khóa học.');
              } finally {
                setSubmittingReview(false);
              }
            }}
            disabled={!reviewCourse || submittingReview}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:cursor-not-allowed disabled:opacity-50 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-emerald-600/20 transition-all"
          >
            {submittingReview ? 'Đang gửi...' : 'Gửi Đánh Giá'}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- 8. Lịch sử Đơn hàng & Hỗ trợ (Đọc từ dbo.don_hang & dbo.hoa_don trong SQL Server) ---
function StudentHistorySupportView({ setTab }) {
  const portalSql = usePortalSql();
  const toast = useToastContext();
  const sqlTransactions = portalSql?.sqlOverview?.transactions;
  const transactions = Array.isArray(sqlTransactions)
    ? sqlTransactions
    : portalSql?.sqlOverview
      ? []
      : MOCK_DATA.student.transactions;
  const [qrOrders, setQrOrders] = useState([]);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [loadingOrderId, setLoadingOrderId] = useState(null);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [refundOrder, setRefundOrder] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [submittingRefund, setSubmittingRefund] = useState(false);

  const handleCancelPendingOrder = async (orderId) => {
    if (!orderId || cancellingOrderId) return;
    setCancellingOrderId(orderId);
    try {
      await studentPortalService.cancelOrder(orderId);
      toast.success('Đã hủy đơn hàng chờ thanh toán.');
      await portalSql?.refreshSqlOverview?.();
    } catch (err) {
      toast.error(err.message || 'Không thể hủy đơn hàng.');
    } finally {
      setCancellingOrderId(null);
    }
  };

  const handleSubmitRefund = async (e) => {
    e.preventDefault();
    if (!refundOrder?.orderId || submittingRefund) return;
    const trimmed = refundReason.trim();
    if (trimmed.length < 5) {
      toast.warning('Vui lòng nhập lý do hoàn tiền ít nhất 5 ký tự.');
      return;
    }
    setSubmittingRefund(true);
    try {
      await studentPortalService.requestRefund(refundOrder.orderId, trimmed);
      toast.success('Đã gửi yêu cầu hoàn tiền tới quản trị viên.');
      setRefundOrder(null);
      setRefundReason('');
      await portalSql?.refreshSqlOverview?.();
    } catch (err) {
      toast.error(err.message || 'Không thể gửi yêu cầu hoàn tiền.');
    } finally {
      setSubmittingRefund(false);
    }
  };

  const handleResumeOrderPayment = async (orderId) => {
    if (!orderId || loadingOrderId) return;
    setLoadingOrderId(orderId);
    try {
      const res = await studentPortalService.getOrderPaymentStatus(orderId, { sync: true });
      if (!res?.success || !res?.data) throw new Error('Không tải được thông tin đơn hàng');
      const data = res.data;
      setQrOrders([
        {
          orderId: data.orderId,
          courseTitle: data.courseTitle,
          finalAmount: data.finalAmount,
          status: data.status,
          paid: data.paid,
          unlocked: data.unlocked,
          transactionCode: data.transactionCode,
          transferContent: data.paymentInfo?.transferContent,
          paymentInfo: data.paymentInfo,
          sepayCheckout: data.sepayCheckout,
        },
      ]);
      setIsQrModalOpen(true);
      if (data.paid && data.unlocked) {
        await portalSql?.refreshSqlOverview?.();
      }
    } catch (err) {
      toast.error(err.message || 'Không thể mở lại thông tin thanh toán.');
    } finally {
      setLoadingOrderId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <FileText className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">Lịch Sử Giao Dịch</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Xem các khóa học và hóa đơn đã thanh toán hoặc đang chờ thanh toán
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-3.5 max-w-3xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Đơn hàng đã mua</h3>
          <span className="text-[11px] font-bold text-slate-400">{transactions.length} giao dịch</span>
        </div>
        {transactions.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            Bạn chưa có giao dịch mua khóa học nào.
          </p>
        )}
        {transactions.map((tx) => {
          const rawStatus = String(tx.rawStatus || tx.status || '').toLowerCase();
          const isPaid = rawStatus === 'thành công' || rawStatus === 'da thanh toan' || rawStatus === 'paid';
          const isPending = rawStatus === 'cho thanh toan' || rawStatus === 'pending' || rawStatus === 'chờ thanh toán';
          const isCancelled = rawStatus === 'da huy' || rawStatus === 'cancelled' || rawStatus === 'đã hủy';
          const isRefunded = rawStatus === 'da hoan tien' || rawStatus === 'hoan tien mot phan' || rawStatus.includes('hoàn tiền');
          const statusLabel = isPaid
            ? 'Thành công'
            : isPending
              ? 'Chờ thanh toán'
              : isCancelled
                ? 'Đã hủy'
                : rawStatus === 'that bai'
                  ? 'Thất bại'
                  : rawStatus === 'da hoan tien'
                    ? 'Đã hoàn tiền'
                    : rawStatus === 'hoan tien mot phan'
                      ? 'Hoàn tiền một phần'
                      : tx.status;
          const badgeClass = isPaid
            ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
            : isPending
              ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
              : isCancelled
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                : isRefunded
                  ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300'
                  : 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300';

          return (
            <div
              key={tx.orderId || tx.id}
              className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all space-y-2 text-xs"
            >
              <div className="flex items-center justify-between font-bold gap-2">
                <span className="font-mono text-slate-500 dark:text-slate-400 truncate">{tx.id}</span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${badgeClass}`}>
                  {isPaid ? <CheckCircle className="w-3 h-3" /> : isCancelled ? <XCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                  <span>{statusLabel}</span>
                </span>
              </div>
              <h5 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">{tx.course}</h5>
              <div className="flex flex-wrap items-center justify-between gap-2 text-slate-400 pt-1">
                <span>
                  {tx.date} • <strong className="text-slate-600 dark:text-slate-300">{tx.method || 'Chuyển khoản'}</strong>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {isPending && tx.orderId && (
                    <>
                      <button
                        type="button"
                        disabled={loadingOrderId === tx.orderId}
                        onClick={() => handleResumeOrderPayment(tx.orderId)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-[11px] font-extrabold shadow-xs"
                      >
                        {loadingOrderId === tx.orderId ? 'Đang mở…' : 'Mở QR / Thanh Toán'}
                      </button>
                      <button
                        type="button"
                        disabled={cancellingOrderId === tx.orderId}
                        onClick={() => handleCancelPendingOrder(tx.orderId)}
                        className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-60 text-[11px] font-bold"
                      >
                        {cancellingOrderId === tx.orderId ? 'Đang hủy…' : 'Hủy đơn'}
                      </button>
                    </>
                  )}
                  {isPaid && tx.canRefund && tx.orderId && (
                    <button
                      type="button"
                      onClick={() => {
                        setRefundOrder(tx);
                        setRefundReason('');
                      }}
                      className="px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-bold"
                    >
                      Yêu cầu hoàn tiền
                    </button>
                  )}
                  <strong className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                    {Number(tx.amount || 0).toLocaleString('vi-VN')} đ
                  </strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {refundOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitRefund}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm text-slate-900 dark:text-white">
                Yêu cầu hoàn tiền đơn hàng
              </h4>
              <button
                type="button"
                onClick={() => setRefundOrder(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <p>Khóa học: <strong className="text-slate-800 dark:text-slate-200">{refundOrder.course}</strong></p>
              <p>Số tiền: <strong className="text-indigo-600">{Number(refundOrder.amount || 0).toLocaleString('vi-VN')} đ</strong></p>
            </div>
            <textarea
              rows={3}
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              placeholder="Nhập lý do hoàn tiền (tối thiểu 5 ký tự)..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundOrder(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={submittingRefund}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold"
              >
                {submittingRefund ? 'Đang gửi…' : 'Gửi yêu cầu'}
              </button>
            </div>
          </form>
        </div>
      )}

      <QrPaymentModal
        isOpen={isQrModalOpen}
        orders={qrOrders}
        onClose={() => setIsQrModalOpen(false)}
        onOrderPaid={async (paidData) => {
          setQrOrders((prev) =>
            prev.map((o) =>
              String(o.orderId).toLowerCase() === String(paidData.orderId).toLowerCase()
                ? { ...o, status: 'paid', paid: true, unlocked: true, transactionCode: paidData.transactionCode }
                : o
            )
          );
          await portalSql?.refreshSqlOverview?.();
        }}
        onGoToLearning={() => {
          setIsQrModalOpen(false);
          setTab?.('mylearning');
        }}
      />
    </div>
  );
}

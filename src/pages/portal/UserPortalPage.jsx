// src/pages/portal/UserPortalPage.jsx
// GIAO DIỆN TỐI ƯU TOÀN DIỆN & RESPONSIVE CHUẨN ĐA THIẾT BỊ (MOBILE - TABLET - DESKTOP)
// Chuẩn phong cách TOEIC Master - Hỗ trợ đầy đủ tất cả nghiệp vụ Giảng viên & Học viên

import React, {
  useState,
  useEffect,
  useMemo,
  createContext,
  useContext,
  useCallback,
  useRef,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  BookOpen,
  Award,
  GraduationCap,
  Calendar,
  CheckSquare,
  Clock,
  FileText,
  Upload,
  Video,
  Headphones,
  Mic,
  Star,
  ShoppingCart,
  CreditCard,
  ChevronRight,
  ChevronDown,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  MessageSquare,
  User,
  LogOut,
  Moon,
  Sun,
  ArrowRight,
  Play,
  Pause,
  Send,
  Layers,
  Eye,
  Edit3,
  Pencil,
  Plus,
  Check,
  ExternalLink,
  Menu,
  X,
  ArrowLeft,
  Loader2,
  RefreshCw,
  Trash2,
  Bell,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToastContext } from "../../contexts/ToastContext";
import { ROLES } from "../../constants/roles";
import { resolveBackendAssetUrl } from "../../services/apiClient";
import { studentPortalService } from "../../services/studentService";
import { teacherService } from "../../services/teacherService";
import QrPaymentModal from "../../components/shared/QrPaymentModal";

const PortalSqlContext = createContext(null);
function usePortalSql() {
  return useContext(PortalSqlContext);
}

// ==========================================
// DỮ LIỆU MOCK CHUẨN CƠ SỞ DỮ LIỆU TOEIC MASTER
// ==========================================

const MOCK_DATA = {
  teacher: {
    name: "Giang Vien Demo",
    title: "Giảng viên TOEIC Master",
    email: "teacher@demo.local",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    stats: {
      totalClasses: 2,
      totalStudents: 2,
      avgAttendance: 94.6,
      pendingGrading: 1,
    },
    upcomingClasses: [
      {
        id: "44444444-4444-4444-8444-444444444401",
        name: "TOEIC-650-K26A",
        code: "TOEIC-650-K26A",
        time: "18:30 - 20:30",
        room: "Phòng A201",
        link: "https://meet.google.com/toeic-k26a-01",
        students: 35,
        type: "offline",
      },
      {
        id: "44444444-4444-4444-8444-444444444402",
        name: "TOEIC-800-K26B",
        code: "TOEIC-800-K26B",
        time: "Sắp diễn ra",
        room: "Phòng A202",
        students: 30,
        type: "offline",
      },
    ],
    pendingSubmissions: [
      {
        id: "sub1",
        studentName: "Hoc Vien Demo",
        studentCode: "4D1288B0",
        examTitle:
          "Bài tập 1: Phân tích & Chép chính tả 30 câu Listening Part 2",
        classCode: "TOEIC-650-K26A",
        type: "text",
        submittedAt: "20/11/2026",
        deadline: "30/11/2026",
        completionRate: 100,
        duration: "40 phút",
        correctAnswers: "27/30",
        toeicScore: "680/990 TOEIC",
        status: "graded",
        gradeScore: "85/100",
        feedback: "Hoàn thành tốt yêu cầu chép chính tả Listening Part 2.",
      },
    ],
    courses: [
      {
        id: "11111111-1111-4111-8111-111111111101",
        title: "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
        level: "TOEIC 400+ -> 650+",
        price: 1500000,
        description:
          "Khóa học chiến thuật giải đề TOEIC ETS chuẩn quốc tế, nắm vững 7 Parts Listening & Reading và bộ từ vựng ăn điểm 650-750+.",
        chaptersCount: 2,
        lessonsCount: 4,
        status: "da duyet",
        statusText: "Đã duyệt",
        studentsCount: 2,
        rating: 4.9,
        chapters: [
          {
            id: "22222222-2222-4222-8222-222222222201",
            title: "Chương 1: Chiến thuật Listening Part 1 & Part 2",
            duration: "2 bài • 35 phút",
            lessons: [
              {
                id: "33333333-3333-4333-8333-333333333301",
                title:
                  "Bài 1: Bí quyết xử lý tranh tả người & tả vật trong TOEIC Part 1",
                type: "video",
                duration: 15,
                resource: "TOEIC_Part1_Vocabulary_ETS2026.pdf",
              },
              {
                id: "33333333-3333-4333-8333-333333333302",
                title:
                  "Bài 2: Tuyệt chiêu bắt câu trả lời gián tiếp trong TOEIC Part 2",
                type: "video",
                duration: 20,
                resource: "TOEIC_Part2_QuestionResponse.pdf",
              },
            ],
          },
          {
            id: "22222222-2222-4222-8222-222222222202",
            title: "Chương 2: Kỹ năng Skimming & Scanning Reading Part 5, 6, 7",
            duration: "2 bài • 55 phút",
            lessons: [
              {
                id: "33333333-3333-4333-8333-333333333303",
                title:
                  "Bài 3: Hệ thống Từ loại & Chia động từ siêu tốc trong 10 giây (Part 5)",
                type: "video",
                duration: 25,
                resource: "TOEIC_Part5_Grammar_Formulas.pdf",
              },
              {
                id: "33333333-3333-4333-8333-333333333304",
                title:
                  "Bài 4: Chiến thuật giải nhanh đoạn văn kép & ba (Double/Triple Passages - Part 7)",
                type: "slide",
                duration: 30,
                resource: "TOEIC_Part7_Reading_Strategies.pdf",
              },
            ],
          },
        ],
      },
      {
        id: "11111111-1111-4111-8111-111111111102",
        title: "TOEIC Master 800+ Toàn Diện & Giải Đề Thực Chiến",
        level: "TOEIC 600+ -> 800+",
        price: 2200000,
        description:
          "Chinh phục mốc 800-900+ TOEIC với bộ đề ETS mới nhất, phân tích bẫy Part 3, 4, 7 và luyện phản xạ tốc độ cao.",
        chaptersCount: 1,
        lessonsCount: 1,
        status: "da duyet",
        statusText: "Đã duyệt",
        studentsCount: 1,
        rating: 4.9,
        chapters: [
          {
            id: "22222222-2222-4222-8222-222222222203",
            title:
              "Chương 1: Chuyên đề Bẫy hội thoại Part 3 & Bài nói chuyện Part 4",
            duration: "1 bài • 30 phút",
            lessons: [],
          },
        ],
      },
      {
        id: "11111111-1111-4111-8111-111111111103",
        title: "IELTS Academic 6.5+ Foundation to Intensive",
        level: "IELTS 4.5+ -> 6.5+",
        price: 3200000,
        description:
          "Lộ trình bài bản 4 kỹ năng Nghe - Nói - Đọc - Viết chuẩn Cambridge, chấm chữa Writing Task 1 & 2 chi tiết.",
        chaptersCount: 0,
        lessonsCount: 0,
        status: "da duyet",
        statusText: "Đã duyệt",
        studentsCount: 1,
        rating: 4.9,
        chapters: [],
      },
    ],
    classDetails: {
      id: "44444444-4444-4444-8444-444444444401",
      name: "TOEIC-650-K26A",
      schedule: "18:30 - 20:30 (Phòng A201)",
      target: "Mục tiêu TOEIC 650+",
      students: [
        {
          id: "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
          name: "Hoc Vien Demo",
          code: "4D1288B0",
          target: "TOEIC 700",
          attendance: 100,
          scoreAvg: 80,
          status: "Đang học",
        },
      ],
      lessons: [
        {
          session: 1,
          title: "Tài liệu Chiến thuật Listening Part 1 & 2",
          status: "Đã hoàn thành",
          doc: "ETS_2026_Listening_Part1_2_Workbook.pdf",
        },
        {
          session: 2,
          title: "Tài liệu Ngữ pháp & Đọc hiểu Reading Part 5 - 7",
          status: "Đang diễn ra",
          doc: "TOEIC_Part5_6_7_Grammar_And_Reading_Key.pdf",
        },
      ],
      assignments: [
        {
          id: "99999999-9999-4999-8999-999999999901",
          title: "Bài tập 1: Phân tích & Chép chính tả 30 câu Listening Part 2",
          deadline: "20/11/2026",
          submitted: "1/1",
          status: "Đang mở",
        },
        {
          id: "99999999-9999-4999-8999-999999999902",
          title:
            "Bài tập 2: Giải chi tiết 40 câu ngữ pháp Part 5 (Đề ETS Test 01)",
          deadline: "30/11/2026",
          submitted: "0/1",
          status: "Đang mở",
        },
      ],
    },
  },

  student: {
    name: "Hoc Vien Demo",
    code: "4D1288B0",
    email: "student@demo.local",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    target: "TOEIC 700+",
    enrolledCourses: [
      {
        id: "11111111-1111-4111-8111-111111111101",
        title: "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
        teacher: "Giang Vien Demo",
        progress: 50,
        totalLessons: 4,
        completedLessons: 2,
        lastAccessed:
          "Bài 2: Tuyệt chiêu bắt câu trả lời gián tiếp trong TOEIC Part 2",
        banner:
          "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
      },
    ],
    enrolledClasses: [
      {
        id: "44444444-4444-4444-8444-444444444401",
        name: "TOEIC-650-K26A",
        teacher: "Giang Vien Demo",
        schedule: "18:30 - 20:30",
        room: "Phòng A201",
        attendanceRate: 100,
      },
    ],
    certificates: [],
    transactions: [
      {
        id: "INV-2026-0001",
        date: "20/11/2026",
        course: "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
        amount: 1200000,
        method: "VNPay",
        status: "Thành công",
        canRefund: false,
      },
    ],
  },
};

// ==========================================
// CẤU HÌNH MENU PHÂN HỆ
// ==========================================

const TEACHER_NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Tổng quan",
    shortLabel: "Tổng quan",
    icon: Layers,
  },
  {
    id: "courses",
    label: "Khóa học & Đề cương",
    shortLabel: "Khóa học",
    icon: BookOpen,
  },
  {
    id: "schedule",
    label: "Lịch dạy & Điểm danh",
    shortLabel: "Lịch dạy",
    icon: Calendar,
  },
  {
    id: "grading",
    label: "Lớp học & Chấm điểm",
    shortLabel: "Lớp & Điểm",
    icon: CheckSquare,
  },
  {
    id: "reports",
    label: "Báo cáo & Thống kê",
    shortLabel: "Báo cáo",
    icon: FileText,
  },
  {
    id: "support",
    label: "Hỗ trợ Giảng viên",
    shortLabel: "Hỗ trợ",
    icon: MessageSquare,
  },
  {
    id: "profile",
    label: "Hồ Sơ & Tài Khoản",
    shortLabel: "Cá nhân",
    icon: User,
  },
];

const STUDENT_NAV_ITEMS = [
  {
    id: "learning",
    label: "Góc học tập & Lịch học",
    shortLabel: "Học tập",
    icon: BookOpen,
  },
  {
    id: "commerce",
    label: "Thanh toán & Lịch sử",
    shortLabel: "Giao dịch",
    icon: CreditCard,
  },
  {
    id: "practice",
    label: "Học bài & Phòng thi ETS",
    shortLabel: "Học & Thi",
    icon: BookOpen,
  },
  {
    id: "support",
    href: "/ho-tro",
    label: "Hỗ trợ",
    shortLabel: "Hỗ trợ",
    icon: MessageSquare,
  },
  {
    id: "certificates",
    label: "Chứng chỉ & Đánh giá",
    shortLabel: "Chứng chỉ",
    icon: Award,
  },
  {
    id: "profile",
    label: "Hồ Sơ & Đổi Mật Khẩu",
    shortLabel: "Hồ sơ",
    icon: User,
  },
];

// ==========================================
// COMPONENT CHÍNH TOÀN DIỆN & RESPONSIVE
// ==========================================

export default function UserPortalPage({ defaultRole = "teacher" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  // Xác định vai trò nghiêm ngặt theo tài khoản đã đăng nhập
  const role =
    user?.vaiTro === ROLES.TEACHER
      ? "teacher"
      : user?.vaiTro === ROLES.STUDENT
        ? "student"
        : location.pathname.includes("giang-vien")
          ? "teacher"
          : location.pathname.includes("hoc-vien")
            ? "student"
            : defaultRole;

  const [teacherTab, setTeacherTab] = useState("dashboard");
  const [studentTab, setStudentTab] = useState(() =>
    new URLSearchParams(location.search || "").has("payment")
      ? "commerce"
      : "learning",
  );
  const [studentHomeTab, setStudentHomeTab] = useState("overview");
  const [studentCommerceTab, setStudentCommerceTab] = useState("checkout");
  const [studentPracticeTab, setStudentPracticeTab] = useState("player");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dữ liệu thực tế lấy từ Microsoft SQL Server (QuanLyDaoTao_HopNhat)
  const [sqlOverview, setSqlOverview] = useState(null);
  const [sqlLoading, setSqlLoading] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [studentNotifications, setStudentNotifications] = useState([]);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const loadStudentNotifications = useCallback(async () => {
    if (user?.vaiTro !== ROLES.STUDENT) {
      setStudentNotifications([]);
      return;
    }
    try {
      const res = await studentPortalService.getNotifications();
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setStudentNotifications(list);
    } catch {
      // silent
    }
  }, [user?.vaiTro]);

  useEffect(() => {
    loadStudentNotifications();
  }, [loadStudentNotifications]);

  const refreshSqlOverview = useCallback(async () => {
    if (user?.vaiTro !== ROLES.STUDENT) {
      setSqlOverview(null);
      setSqlLoading(false);
      return;
    }
    try {
      setSqlLoading(true);
      const res = await studentPortalService.getPortalOverview();
      if (res?.success && res?.data) {
        setSqlOverview(res.data);
      }
    } catch {
      // Giữ trạng thái rỗng nếu chưa có dữ liệu hoặc lỗi kết nối
    } finally {
      setSqlLoading(false);
    }
  }, [user?.vaiTro]);

  useEffect(() => {
    refreshSqlOverview();
  }, [refreshSqlOverview]);

  // Dark mode
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("adminDarkMode") === "true";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("adminDarkMode", String(darkMode));
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = role === "teacher" ? TEACHER_NAV_ITEMS : STUDENT_NAV_ITEMS;
  const currentTab = role === "teacher" ? teacherTab : studentTab;
  const setCurrentTab = role === "teacher" ? setTeacherTab : setStudentTab;
  const handleStudentTabChange = (tab) => {
    if (tab === "player" || tab === "exam") {
      setStudentPracticeTab(tab);
      setStudentTab("practice");
      return;
    }
    if (tab === "mylearning" || tab === "schedule") {
      setStudentHomeTab(tab === "schedule" ? "schedule" : "overview");
      setStudentTab("learning");
      return;
    }
    if (tab === "checkout" || tab === "history") {
      setStudentCommerceTab(tab);
      setStudentTab("commerce");
      return;
    }
    setStudentTab(tab);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 overflow-x-hidden pb-20 md:pb-6">
      {/* ======================================================== */}
      {/* 1. HEADER CHÍNH RESPONSIVE                                */}
      {/* ======================================================== */}
      <header className="sticky top-0 z-40 bg-white dark:bg-[#111827] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & Tên nền tảng */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 -ml-1 text-slate-500 hover:text-slate-900 dark:hover:text-white md:hidden rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Mở menu điều hướng"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/")}
              title="Về trang chủ Landing Page"
              className="flex items-center gap-2.5 sm:gap-3 text-left rounded-lg hover:opacity-90 transition-opacity focus-visible:outline-none cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
                {role === "teacher" ? (
                  <Award className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
                    TOEIC Master
                  </span>
                  <span className="hidden sm:inline-block text-[11px] font-medium text-slate-500 dark:text-slate-400 border-l border-slate-200 dark:border-slate-700 pl-2">
                    Chuẩn ETS
                  </span>
                </div>
                <p className="hidden xs:block text-[11px] text-slate-500 dark:text-slate-400 leading-none mt-0.5">
                  {role === "teacher"
                    ? "Cổng Nghiệp Vụ Giảng Viên"
                    : "Không Gian Học Tập Học Viên"}
                </p>
              </div>
            </button>
          </div>

          {/* User Profile & Công cụ phải */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {role === "student" && (
              <>
                <button
                  onClick={() => navigate("/store")}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-xs font-medium transition-colors"
                  title="Đến Cửa Hàng Bán Khóa Học"
                  aria-label="Cửa hàng khóa học"
                >
                  <ShoppingCart className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span className="hidden md:inline">Cửa hàng</span>
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifDropdownOpen((prev) => !prev)}
                    className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Thông báo của bạn"
                    aria-label="Thông báo"
                  >
                    <Bell className="w-4 h-4" />
                    {studentNotifications.some((n) => !n.isRead) && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {studentNotifications.filter((n) => !n.isRead).length}
                      </span>
                    )}
                  </button>
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-lg z-50 overflow-hidden">
                      <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Thông báo học tập
                        </span>
                        <button
                          type="button"
                          onClick={() => setNotifDropdownOpen(false)}
                          className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        >
                          Đóng
                        </button>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                        {studentNotifications.length === 0 ? (
                          <p className="p-4 text-xs text-slate-500 text-center">
                            Chưa có thông báo mới.
                          </p>
                        ) : (
                          studentNotifications.map((notif) => (
                            <div
                              key={notif.id}
                              className={`p-3 text-xs space-y-1 ${notif.isRead ? "opacity-70" : "bg-blue-50/40 dark:bg-blue-950/20"}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {notif.title}
                                </p>
                                {!notif.isRead && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await studentPortalService.markNotificationRead(
                                          notif.id,
                                        );
                                        await loadStudentNotifications();
                                      } catch {
                                        // ignore
                                      }
                                    }}
                                    className="text-[10px] font-semibold text-blue-700 dark:text-blue-400 shrink-0 hover:underline"
                                  >
                                    Đã đọc
                                  </button>
                                )}
                              </div>
                              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                {notif.message}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Chuyển chế độ sáng/tối"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Click avatar để mở nhanh Hồ sơ cá nhân */}
            <button
              type="button"
              onClick={() => setCurrentTab("profile")}
              className="hidden sm:flex items-center gap-2.5 cursor-pointer py-1 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors text-left"
              title="Xem và chỉnh sửa hồ sơ tài khoản"
            >
              <img
                src={
                  resolveBackendAssetUrl(user?.anhDaiDien) ||
                  (role === "teacher"
                    ? MOCK_DATA.teacher.avatar
                    : `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%231d4ed8"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="24" font-weight="bold">${encodeURIComponent((user?.hoTen || "HV").trim().slice(0, 2).toUpperCase())}</text></svg>`)
                }
                alt="Avatar"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  const initials = encodeURIComponent(
                    (user?.hoTen || (role === "teacher" ? "GV" : "HV"))
                      .trim()
                      .slice(0, 2)
                      .toUpperCase(),
                  );
                  e.currentTarget.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="%231d4ed8"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="24" font-weight="bold">${initials}</text></svg>`;
                }}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <div className="hidden lg:block text-left text-xs pr-1">
                <p className="font-semibold text-slate-800 dark:text-slate-200 max-w-[140px] truncate">
                  {user?.hoTen ||
                    (role === "teacher" ? MOCK_DATA.teacher.name : "Học viên")}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                  {role === "teacher"
                    ? "Giảng viên chính thức"
                    : user?.email || "Tài khoản học viên"}
                </p>
              </div>
            </button>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/30 transition-colors"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 2. SUB-NAVIGATOR THANH CUỘN NGANG TRÊN DESKTOP/TABLET   */}
        {/* ======================================================== */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120]">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto py-1.5 scrollbar-none">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = item.href
                ? location.pathname === item.href
                : currentTab === item.id;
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
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                    active
                      ? "bg-blue-700 text-white"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>
                    {idx + 1}. {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MENU DRAWER TRÊN MOBILE KHI NHẤP ICON HAMBURGER */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-3 space-y-1 shadow-sm">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">
              Danh mục trang
            </p>
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = item.href
                ? location.pathname === item.href
                : currentTab === item.id;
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
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "bg-blue-700 text-white font-semibold"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>
                      {idx + 1}. {item.label}
                    </span>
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
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <PortalSqlContext.Provider
          value={{
            sqlOverview,
            sqlLoading,
            refreshSqlOverview,
            selectedCourseId,
            setSelectedCourseId,
          }}
        >
          {role === "teacher" ? (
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
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#111827] border-t border-slate-200 dark:border-slate-800 md:hidden flex items-center justify-around py-1.5 px-2">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = item.href
            ? location.pathname === item.href
            : currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.href) navigate(item.href);
                else setCurrentTab(item.id);
              }}
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg text-[10px] transition-colors ${
                active
                  ? "text-blue-700 dark:text-blue-400 font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[58px]">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 bg-white dark:bg-[#111827] text-center text-xs text-slate-500 dark:text-slate-400 px-4">
        © 2026 TOEIC Master System
      </footer>
    </div>
  );
}

// ====================================================================
// ==================== CÁC VIEW CỦA GIẢNG VIÊN =======================
// ====================================================================

function TeacherGradingAndAssignmentsWrapper() {
  const [subMode, setSubMode] = useState("assignments"); // 'assignments' | 'grading'
  return (
    <div className="space-y-5">
      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setSubMode("assignments")}
          className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
            subMode === "assignments"
              ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          Lớp học & Giao Bài Tập
        </button>
        <button
          onClick={() => setSubMode("grading")}
          className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
            subMode === "grading"
              ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          Điểm Học Viên
        </button>
      </div>
      {subMode === "assignments" ? (
        <TeacherClassDetailView />
      ) : (
        <TeacherGradingView />
      )}
    </div>
  );
}

function TeacherViews({ currentTab, setTab }) {
  switch (currentTab) {
    case "dashboard":
      return <TeacherDashboardView setTab={setTab} />;
    case "courses":
      return <TeacherCoursesView />;
    case "classes":
      return <TeacherClassDetailView />;
    case "grading":
      return <TeacherGradingAndAssignmentsWrapper />;
    case "schedule":
      return <TeacherScheduleView />;
    case "reports":
      return <TeacherReportsView />;
    case "support":
      return <TeacherSupportView />;
    case "profile":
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
        teacherService.getDashboard().catch((err) => {
          console.warn("Dashboard stats error:", err);
          return null;
        }),
        teacherService.getUpcomingClasses(5).catch((err) => {
          console.warn("Upcoming classes error:", err);
          return [];
        }),
        teacherService.getPendingGrading(5).catch((err) => {
          console.warn("Pending grading error:", err);
          return [];
        }),
      ]);

      if (statsRes) {
        setStats({
          totalClasses: statsRes.totalClasses ?? 0,
          totalStudents: statsRes.totalStudents ?? 0,
          avgAttendance:
            statsRes.avgAttendance !== undefined
              ? Number(statsRes.avgAttendance).toFixed(1)
              : "0.0",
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
      setError(err.message || "Không thể tải dữ liệu dashboard.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const teacherName = user?.hoTen || "Quý Giảng Viên";

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-24 rounded-xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-64 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 flex items-center justify-between text-xs">
          <span>{error}</span>
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-1 font-semibold underline hover:opacity-80"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* Header tổng quan giảng viên */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            Bảng Điều Khiển Giảng Viên
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
            Xin chào, {teacherName}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1 leading-relaxed">
            Bạn đang phụ trách {stats.totalClasses} lớp học và có{" "}
            {stats.pendingGrading} bài kiểm tra / bài tập cần chấm điểm.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          <button
            onClick={() => setTab("grading")}
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Chấm ngay {stats.pendingGrading} bài chờ</span>
          </button>
          <button
            onClick={() => setTab("schedule")}
            className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors flex items-center justify-center gap-1.5"
          >
            <Calendar className="w-4 h-4 text-slate-500" />
            <span>Xem lịch dạy</span>
          </button>
        </div>
      </div>

      {/* 4 Thẻ thống kê vw_lop_hoc_tong_quan responsive */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: "Lớp phụ trách",
            val: stats.totalClasses,
            unit: "lớp",
            icon: GraduationCap,
          },
          {
            label: "Tổng số học viên",
            val: stats.totalStudents,
            unit: "học viên",
            icon: User,
          },
          {
            label: "Tỉ lệ chuyên cần",
            val: `${stats.avgAttendance}%`,
            unit: "tháng này",
            icon: CheckSquare,
          },
          {
            label: "Bài thi chờ chấm",
            val: stats.pendingGrading,
            unit: "bài nộp",
            icon: Clock,
          },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-white dark:bg-[#111827] p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-1">
                  {stat.label}
                </span>
                <Icon className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
              <p className="text-xl sm:text-2xl font-bold mt-2.5 text-slate-900 dark:text-white tabular-nums">
                {stat.val}{" "}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  {stat.unit}
                </span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Lịch dạy sắp tới */}
        <div className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
                Lịch dạy sắp tới
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Các ca học cần có mặt hoặc chuẩn bị link lớp
              </p>
            </div>
            <button
              onClick={() => setTab("schedule")}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0"
            >
              Toàn bộ lịch →
            </button>
          </div>

          {upcomingClasses.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Hiện chưa có ca học nào sắp tới.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingClasses.map((item) => {
                const onlineUrl = item.onlineLink || item.link_hoc_online;
                const classTitle =
                  item.className || item.ten_lop || item.name || "Lớp học";
                const courseTitle =
                  item.courseName ||
                  item.ma_lop ||
                  item.ten_khoa_hoc ||
                  "TOEIC";
                const studyDateVal = item.studyDate || item.ngay_hoc;
                const startT = item.startTime || item.gio_bat_dau;
                const endT = item.endTime || item.gio_ket_thuc;
                const roomName = item.room || item.phong_hoc;
                const studentTotal = item.studentsCount ?? item.si_so;
                return (
                  <div
                    key={item.scheduleId || item.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                        {onlineUrl ? (
                          <Video className="w-4 h-4" />
                        ) : (
                          <GraduationCap className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                          {classTitle}
                        </h4>
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-blue-700 dark:text-blue-400">
                            {courseTitle}
                          </span>
                          <span>•</span>
                          <span>
                            {studyDateVal
                              ? new Date(studyDateVal).toLocaleDateString(
                                  "vi-VN",
                                )
                              : ""}{" "}
                            ({startT ? startT.slice(0, 5) : ""} -{" "}
                            {endT ? endT.slice(0, 5) : ""})
                          </span>
                          {studentTotal !== undefined && (
                            <>
                              <span>•</span>
                              <span>{studentTotal} HV</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center w-full sm:w-auto justify-end">
                      {onlineUrl ? (
                        <a
                          href={onlineUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 sm:flex-none text-center px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Vào lớp</span>
                        </a>
                      ) : (
                        <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
                          {roomName || "Phòng học"}
                        </span>
                      )}
                      <button
                        onClick={() => setTab("schedule")}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
                      >
                        Điểm danh
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Danh sách bài tập chờ chấm */}
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
              Bài chờ chấm điểm
            </h3>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {pendingSubmissions.length} bài
            </span>
          </div>

          {pendingSubmissions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Không có bài thi hoặc bài tập nào chờ chấm.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {pendingSubmissions.map((sub) => {
                const subId = sub.submissionId || sub.id;
                const subTitle =
                  sub.title ||
                  sub.tieu_de_bai_tap ||
                  sub.tieu_de ||
                  sub.examTitle ||
                  "Bài tập";
                const studentFullName =
                  sub.studentName || sub.ho_ten || "Học viên";
                const clsLabel = sub.className || sub.ten_lop || sub.classCode;
                const submittedTime = sub.submittedAt || sub.ngay_nop;
                return (
                  <div
                    key={subId}
                    className="py-3 first:pt-0 last:pb-0 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h5 className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                          {subTitle}
                        </h5>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          HV:{" "}
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {studentFullName}
                          </span>{" "}
                          {clsLabel ? `(${clsLabel})` : ""}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md shrink-0 bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                        Chờ chấm
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        {submittedTime
                          ? new Date(submittedTime).toLocaleDateString("vi-VN")
                          : ""}
                      </span>
                      <button
                        onClick={() => setTab("grading")}
                        className="font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1"
                      >
                        <span>Chấm ngay</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- 2. Quản lý Khóa học & Biên soạn Nội dung (Kết nối Backend API MSSQL Thật) ---
function TeacherCoursesView() {
  const [activeSubTab, setActiveSubTab] = useState("curriculum");
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [contents, setContents] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isLoadingChapters, setIsLoadingChapters] = useState(false);
  const [isLoadingContents, setIsLoadingContents] = useState(false);
  const [isAddingChapter, setIsAddingChapter] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState("");
  const [isAddingContent, setIsAddingContent] = useState(false);
  const [newContentTitle, setNewContentTitle] = useState("");
  const [newContentType, setNewContentType] = useState("video");
  const [newContentUrl, setNewContentUrl] = useState("");
  const [newContentDocUrl, setNewContentDocUrl] = useState("");
  const [newContentBody, setNewContentBody] = useState("");
  const [editingContentId, setEditingContentId] = useState(null);
  const [editingContentOrder, setEditingContentOrder] = useState(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseDesc, setNewCourseDesc] = useState("");
  const [newCourseLevel, setNewCourseLevel] = useState("co ban");
  const [newCourseExam, setNewCourseExam] = useState("TOEIC");
  const [newCoursePrice, setNewCoursePrice] = useState("0");
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tải danh sách khóa học giảng viên phụ trách
  const loadCourses = useCallback(async () => {
    setIsLoadingCourses(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getCourses();
      const list = Array.isArray(data)
        ? data
        : data?.courses || data?.data || [];
      setCourses(list);
      if (list.length > 0) {
        setSelectedCourse(list[0]);
      } else {
        setSelectedCourse(null);
        setChapters([]);
      }
    } catch (err) {
      setErrorMsg(err.message || "Không thể tải danh sách khóa học");
    } finally {
      setIsLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
    teacherService
      .getCategories()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        setCategories(list);
        if (list.length > 0) setSelectedCategoryId(list[0].id);
        else setSelectedCategoryId("__new__");
      })
      .catch(() => {});
  }, [loadCourses]);

  // Tải danh sách chương khi chọn khóa học
  const loadChapters = useCallback(async (courseId) => {
    if (!courseId) return;
    setIsLoadingChapters(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getChapters(courseId);
      const list = Array.isArray(data)
        ? data
        : data?.submissions || data?.data || [];
      setChapters(list);
      setSelectedChapter(null);
      setContents([]);
    } catch (err) {
      setErrorMsg(err.message || "Không thể tải danh sách chương");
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
      const list = Array.isArray(data)
        ? data
        : data?.submissions || data?.data || [];
      setContents(list);
    } catch (err) {
      console.warn("Load contents error:", err);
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
      setSuccessMsg("Thêm chương mới thành công!");
      setNewChapterTitle("");
      setIsAddingChapter(false);
      await loadChapters(selectedCourse.id);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Không thể tạo chương mới");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xóa chương
  const handleDeleteChapter = async (chapterId, e) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc chắn muốn xóa chương này?")) return;
    setErrorMsg(null);
    try {
      await teacherService.deleteChapter(selectedCourse.id, chapterId);
      setSuccessMsg("Đã xóa chương thành công!");
      await loadChapters(selectedCourse.id);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(
        err.message ||
          "Không thể xóa chương này (Có thể nội dung đã có học viên học).",
      );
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
        duongDanVideo: newContentUrl.trim() || null,
        taiLieuDinhKem: newContentDocUrl.trim() || null,
        noiDung: newContentBody.trim() || null,
        thuTu: editingContentId
          ? editingContentOrder || 1
          : contents.length + 1,
      };
      if (editingContentId) {
        await teacherService.updateContent(editingContentId, payload);
        setSuccessMsg("Cập nhật bài học thành công!");
      } else {
        await teacherService.createContent(chapId, payload);
        setSuccessMsg("Thêm bài học mới thành công!");
      }
      setNewContentTitle("");
      setNewContentUrl("");
      setNewContentDocUrl("");
      setNewContentBody("");
      setEditingContentId(null);
      setEditingContentOrder(null);
      setIsAddingContent(false);
      await loadContents(chapId);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Không thể lưu bài học");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Xóa bài học
  const handleDeleteContent = async (contentId) => {
    if (!window.confirm("Bạn có chắc muốn xóa bài học này?")) return;
    const chapId = selectedChapter?.maChuong || selectedChapter?.id;
    try {
      await teacherService.deleteContent(contentId);
      setSuccessMsg("Đã xóa bài học thành công!");
      if (chapId) {
        await loadContents(chapId);
      }
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(
        err.message || "Không thể xóa bài học này (Đã có tiến độ học tập).",
      );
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
        ...(selectedCategoryId === "__new__"
          ? { ten_danh_muc_moi: newCategoryName.trim() }
          : { danh_muc_id: selectedCategoryId }),
      });
      setSuccessMsg("Tạo khóa học mới thành công !");
      setNewCourseTitle("");
      setNewCourseDesc("");
      setNewCoursePrice("0");
      setNewCategoryName("");
      setIsCreatingCourse(false);
      await loadCourses();
      const cats = await teacherService.getCategories().catch(() => []);
      if (Array.isArray(cats) && cats.length > 0) {
        setCategories(cats);
        setSelectedCategoryId(cats[0].id);
      }
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Không thể tạo khóa học mới");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingCourses) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-60 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Tiêu đề & Chuyển đổi tab gộp: Khóa Học & Đề Cương <-> Điểm Danh */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Quản Lý Khóa Học & Điểm Danh Buổi Học
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Biên soạn nội dung bài giảng đề cương, tải video/slide và quản lý
            chuyên cần học viên tại lớp
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Thanh chuyển đổi tab phụ */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveSubTab("curriculum")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === "curriculum"
                  ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Khóa Học & Đề Cương</span>
            </button>
            <button
              onClick={() => setActiveSubTab("attendance")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === "attendance"
                  ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Điểm Danh Theo Buổi Học</span>
            </button>
          </div>

          <button
            onClick={() => setIsCreatingCourse(!isCreatingCourse)}
            className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo Khóa Học Mới</span>
          </button>
          <button
            onClick={loadCourses}
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {activeSubTab === "attendance" ? (
        <TeacherScheduleView />
      ) : (
        <>
          {isCreatingCourse && (
            <form
              onSubmit={handleCreateCourse}
              className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3.5"
            >
              <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
                Tạo Khóa Học Mới
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Tên khóa học (VD: TOEIC 750+ Cấp Tốc)..."
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Học phí (VNĐ)"
                  value={newCoursePrice}
                  onChange={(e) => setNewCoursePrice(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
                <select
                  value={newCourseLevel}
                  onChange={(e) => setNewCourseLevel(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                >
                  <option value="co ban">Trình độ: Cơ bản</option>
                  <option value="trung cap">Trình độ: Trung cấp</option>
                  <option value="nang cao">Trình độ: Nâng cao</option>
                </select>
                <select
                  value={newCourseExam}
                  onChange={(e) => setNewCourseExam(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                >
                  <option value="TOEIC">Kỳ thi: TOEIC</option>
                  <option value="IELTS">Kỳ thi: IELTS</option>
                  <option value="khong ap dung">Không áp dụng</option>
                </select>
                <select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      Danh mục: {cat.ten_danh_muc}
                    </option>
                  ))}
                  <option value="__new__">+ Tạo danh mục mới...</option>
                </select>
                {selectedCategoryId === "__new__" && (
                  <input
                    type="text"
                    required
                    placeholder="Nhập tên danh mục mới (VD: TOEIC 4 Kỹ Năng)..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-blue-600 dark:border-blue-500 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                )}
              </div>
              <textarea
                rows={2}
                placeholder="Mô tả ngắn về khóa học..."
                value={newCourseDesc}
                onChange={(e) => setNewCourseDesc(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingCourse(false)}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg disabled:opacity-50"
                >
                  {isSubmitting ? "Đang tạo..." : "Lưu Khóa Học"}
                </button>
              </div>
            </form>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
              <span>{errorMsg}</span>
              <button
                onClick={() => setErrorMsg(null)}
                className="font-semibold underline ml-2"
              >
                Đóng
              </button>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
              <span>{successMsg}</span>
              <button
                onClick={() => setSuccessMsg(null)}
                className="font-semibold underline ml-2"
              >
                Đóng
              </button>
            </div>
          )}

          {/* Danh sách khóa học */}
          {courses.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
              Bạn chưa được phân công hoặc chưa tạo khóa học nào.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {courses.map((course) => {
                const isSelected = selectedCourse?.id === course.id;
                const modStatus = String(
                  course.trangThaiDuyet || course.trang_thai_duyet || "",
                ).toLowerCase();
                const rawStatus =
                  modStatus ||
                  String(
                    course.trangThai || course.trang_thai || "",
                  ).toLowerCase();
                const isApproved =
                  rawStatus === "da duyet" || rawStatus === "da xuat ban";
                const isPending =
                  rawStatus === "cho duyet" || rawStatus === "nhap";
                const statusLabel = isApproved
                  ? "Đã duyệt"
                  : isPending
                    ? "Chờ duyệt"
                    : "Từ chối";
                return (
                  <div
                    key={course.id}
                    onClick={() => setSelectedCourse(course)}
                    className={`p-4 sm:p-5 rounded-xl border cursor-pointer transition-colors ${
                      isSelected
                        ? "border-blue-700 bg-blue-50/40 dark:bg-blue-950/20"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                        {course.tenDanhMuc ||
                          course.ma_khoa_hoc ||
                          course.trinhDo ||
                          "Khóa học"}
                      </span>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0 ${
                          isApproved
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : isPending
                              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        }`}
                      >
                        {isApproved && <CheckCircle className="w-3 h-3" />}
                        {isPending && <Clock className="w-3 h-3" />}
                        {!isApproved && !isPending && (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        <span>{statusLabel}</span>
                      </span>
                    </div>

                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white mt-2 line-clamp-1">
                      {course.tenKhoaHoc || course.ten_khoa_hoc || course.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {course.soChuong !== undefined
                        ? `${course.soChuong} chương`
                        : course.so_chuong !== undefined
                          ? `${course.so_chuong} chương`
                          : ""}{" "}
                      {course.soHocVien !== undefined
                        ? `• ${course.soHocVien} học viên`
                        : ""}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Khu vực biên soạn chương & nội dung */}
          {selectedCourse && (
            <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
                <div>
                  <span className="text-xs text-blue-700 dark:text-blue-400 font-semibold uppercase tracking-wider">
                    Đang biên soạn đề cương
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedCourse.tenKhoaHoc ||
                      selectedCourse.ten_khoa_hoc ||
                      selectedCourse.title}
                  </h3>
                </div>
                <button
                  onClick={() => setIsAddingChapter(true)}
                  className="self-start sm:self-auto px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm chương</span>
                </button>
              </div>

              {isAddingChapter && (
                <form
                  onSubmit={handleAddChapter}
                  className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2.5"
                >
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Tên chương học mới
                  </h4>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="VD: Chương 1: Nghe hiểu Part 1..."
                      value={newChapterTitle}
                      onChange={(e) => setNewChapterTitle(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 sm:flex-none px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg hover:bg-blue-800 disabled:opacity-50"
                      >
                        {isSubmitting ? "Đang lưu..." : "Lưu"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingChapter(false)}
                        className="flex-1 sm:flex-none px-3 py-2 text-slate-600 dark:text-slate-400 text-xs hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Danh sách chương học ({chapters.length})
                </p>
                {isLoadingChapters ? (
                  <div className="text-center py-6 text-xs text-slate-500">
                    Đang tải danh sách chương...
                  </div>
                ) : chapters.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                    Khóa học chưa có chương nào. Hãy bấm &quot;Thêm chương&quot;
                    để bắt đầu.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    {chapters.map((chap, idx) => {
                      const chapId = chap.maChuong || chap.id;
                      const isChapSelected =
                        (selectedChapter?.maChuong || selectedChapter?.id) ===
                        chapId;
                      return (
                        <div
                          key={chapId}
                          onClick={() => handleSelectChapter(chap)}
                          className={`p-3.5 sm:p-4 cursor-pointer transition-colors ${
                            isChapSelected
                              ? "bg-blue-50/40 dark:bg-blue-950/20"
                              : "bg-white dark:bg-[#111827] hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-6 h-6 rounded-md text-xs font-semibold flex items-center justify-center shrink-0 ${
                                  isChapSelected
                                    ? "bg-blue-700 text-white"
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <h5 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                                  {chap.tenChuong ||
                                    chap.ten_chuong ||
                                    chap.tieu_de ||
                                    chap.title}
                                </h5>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  {chap.soNoiDung !== undefined
                                    ? `${chap.soNoiDung} bài học`
                                    : chap.so_bai_hoc !== undefined
                                      ? `${chap.so_bai_hoc} bài học`
                                      : "Nhấp để xem nội dung"}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectChapter(chap);
                                  setEditingContentId(null);
                                  setEditingContentOrder(null);
                                  setNewContentTitle("");
                                  setNewContentUrl("");
                                  setNewContentDocUrl("");
                                  setNewContentBody("");
                                  setIsAddingContent(true);
                                }}
                                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
                              >
                                + Bài
                              </button>
                              <button
                                onClick={(e) => handleDeleteChapter(chapId, e)}
                                className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                title="Xóa chương"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Danh sách nội dung con khi chọn chương */}
                          {isChapSelected && (
                            <div className="mt-3.5 pt-3.5 border-t border-slate-200 dark:border-slate-800 space-y-2.5 pl-2 sm:pl-9">
                              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-medium">
                                <span>Nội dung bài học</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setIsAddingContent(!isAddingContent);
                                  }}
                                  className="text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                                >
                                  + Thêm bài học mới
                                </button>
                              </div>

                              {isAddingContent && (
                                <form
                                  onSubmit={handleAddContent}
                                  onClick={(e) => e.stopPropagation()}
                                  className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5"
                                >
                                  <input
                                    type="text"
                                    required
                                    placeholder="Tiêu đề bài học..."
                                    value={newContentTitle}
                                    onChange={(e) =>
                                      setNewContentTitle(e.target.value)
                                    }
                                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                                  />
                                  <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                      type="text"
                                      placeholder="Đường dẫn Video (YouTube hoặc /uploads/...)..."
                                      value={newContentUrl}
                                      onChange={(e) =>
                                        setNewContentUrl(e.target.value)
                                      }
                                      className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                                    />
                                    <label className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 shrink-0">
                                      <Upload className="w-3.5 h-3.5" />
                                      <span>
                                        {isUploadingFile
                                          ? "Đang tải lên..."
                                          : "Chọn Video / Tài liệu"}
                                      </span>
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
                                            const uploaded =
                                              await teacherService.uploadFile(
                                                file,
                                              );
                                            if (uploaded?.url) {
                                              if (
                                                file.type?.startsWith(
                                                  "video/",
                                                ) ||
                                                file.type?.startsWith("audio/")
                                              ) {
                                                setNewContentUrl(uploaded.url);
                                              } else {
                                                setNewContentDocUrl(
                                                  uploaded.url,
                                                );
                                              }
                                              setSuccessMsg(
                                                `Đã tải lên: ${file.name}`,
                                              );
                                              setTimeout(
                                                () => setSuccessMsg(null),
                                                3000,
                                              );
                                            }
                                          } catch (err) {
                                            setErrorMsg(
                                              err.message ||
                                                "Tải file lên thất bại",
                                            );
                                          } finally {
                                            setIsUploadingFile(false);
                                            e.target.value = "";
                                          }
                                        }}
                                      />
                                    </label>
                                  </div>
                                  <input
                                    type="text"
                                    placeholder="Đường dẫn tài liệu đính kèm (PDF/Slide/Word)..."
                                    value={newContentDocUrl}
                                    onChange={(e) =>
                                      setNewContentDocUrl(e.target.value)
                                    }
                                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                                  />
                                  <textarea
                                    rows={2}
                                    placeholder="Nội dung / Ghi chú bài học..."
                                    value={newContentBody}
                                    onChange={(e) =>
                                      setNewContentBody(e.target.value)
                                    }
                                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                                  />
                                  <div className="flex flex-wrap gap-2">
                                    <select
                                      value={newContentType}
                                      onChange={(e) =>
                                        setNewContentType(e.target.value)
                                      }
                                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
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
                                      className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg disabled:opacity-50"
                                    >
                                      {editingContentId
                                        ? "Cập nhật bài"
                                        : "Lưu bài"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setIsAddingContent(false);
                                        setEditingContentId(null);
                                        setEditingContentOrder(null);
                                        setNewContentTitle("");
                                        setNewContentUrl("");
                                        setNewContentDocUrl("");
                                        setNewContentBody("");
                                      }}
                                      className="px-3 py-1.5 text-slate-600 dark:text-slate-400 text-xs hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
                                    >
                                      Hủy
                                    </button>
                                  </div>
                                </form>
                              )}

                              {isLoadingContents ? (
                                <div className="text-xs text-slate-500 py-2">
                                  Đang tải bài học...
                                </div>
                              ) : contents.length === 0 ? (
                                <div className="text-xs text-slate-500 py-2">
                                  Chưa có bài học nào trong chương này.
                                </div>
                              ) : (
                                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#111827]">
                                  {contents.map((item) => {
                                    const contentId = item.maNoiDung || item.id;
                                    const modSt = String(
                                      item.trangThaiDuyet ||
                                        item.trang_thai_duyet ||
                                        "",
                                    ).toLowerCase();
                                    return (
                                      <div
                                        key={contentId}
                                        className="px-3 py-2 flex items-center justify-between text-xs gap-2"
                                      >
                                        <div className="min-w-0 space-y-0.5">
                                          <div className="flex items-center gap-2 min-w-0">
                                            <FileText className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                                            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                                              {item.tieuDe || item.tieu_de}
                                            </span>
                                            <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                                              •{" "}
                                              {item.loaiNoiDung ||
                                                item.loai_noi_dung ||
                                                item.loai}
                                            </span>
                                            {modSt && (
                                              <span
                                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                                                  modSt === "da duyet"
                                                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                                    : modSt === "tu choi"
                                                      ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                                                      : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                                                }`}
                                              >
                                                {modSt === "da duyet"
                                                  ? "Đã duyệt"
                                                  : modSt === "tu choi"
                                                    ? "Từ chối"
                                                    : "Chờ duyệt"}
                                              </span>
                                            )}
                                          </div>
                                          {(item.lyDoTuChoi ||
                                            item.ly_do_tu_choi) &&
                                            modSt === "tu choi" && (
                                              <p className="text-[11px] text-rose-600 dark:text-rose-400 pl-5">
                                                Lý do từ chối:{" "}
                                                {item.lyDoTuChoi ||
                                                  item.ly_do_tu_choi}
                                              </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setEditingContentId(contentId);
                                              setEditingContentOrder(
                                                item.thuTu ||
                                                  item.thu_tu ||
                                                  null,
                                              );
                                              setNewContentTitle(
                                                item.tieuDe ||
                                                  item.tieu_de ||
                                                  "",
                                              );
                                              setNewContentType(
                                                item.loaiNoiDung ||
                                                  item.loai_noi_dung ||
                                                  "video",
                                              );
                                              setNewContentUrl(
                                                item.duongDanVideo ||
                                                  item.duong_dan_video ||
                                                  "",
                                              );
                                              setNewContentDocUrl(
                                                item.taiLieuDinhKem ||
                                                  item.tai_lieu_dinh_kem ||
                                                  "",
                                              );
                                              setNewContentBody(
                                                item.noiDung ||
                                                  item.noi_dung ||
                                                  "",
                                              );
                                              setIsAddingContent(true);
                                            }}
                                            className="text-slate-400 hover:text-blue-700 p-1 rounded"
                                            title="Chỉnh sửa bài học"
                                          >
                                            <Edit3 className="w-3.5 h-3.5" />
                                          </button>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleDeleteContent(contentId);
                                            }}
                                            className="text-slate-400 hover:text-rose-600 p-1 rounded"
                                            title="Xóa bài học"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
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
  const [subTab, setSubTab] = useState("students");
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);
  const [isLoadingSubData, setIsLoadingSubData] = useState(false);
  const [isAddingAssignment, setIsAddingAssignment] = useState(false);
  const [newAssignmentTitle, setNewAssignmentTitle] = useState("");
  const [newAssignmentDesc, setNewAssignmentDesc] = useState("");
  const [newAssignmentDeadline, setNewAssignmentDeadline] = useState("");
  const [isCreatingClass, setIsCreatingClass] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newClassMaxStudents, setNewClassMaxStudents] = useState("30");
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [selectedCourseForClass, setSelectedCourseForClass] = useState("");
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [loadingStudentDetail, setLoadingStudentDetail] = useState(false);
  const [editingAssignmentId, setEditingAssignmentId] = useState(null);
  const [viewingAssignment, setViewingAssignment] = useState(null);
  const [assignmentSubmissions, setAssignmentSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tải danh sách lớp học giảng viên phụ trách
  const loadClasses = useCallback(async () => {
    setIsLoadingClasses(true);
    setErrorMsg(null);
    try {
      const data = await teacherService.getClasses();
      const list = Array.isArray(data)
        ? data
        : data?.classes || data?.data || [];
      setClasses(list);
      if (list.length > 0) {
        setSelectedClass(list[0]);
      } else {
        setSelectedClass(null);
      }
    } catch (err) {
      setErrorMsg(err.message || "Không thể tải danh sách lớp học");
    } finally {
      setIsLoadingClasses(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
    teacherService
      .getCourses()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.courses || res?.data || [];
        setTeacherCourses(list);
        if (list.length > 0) setSelectedCourseForClass(list[0].id);
      })
      .catch(() => {});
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
      setSuccessMsg("Tạo lớp học mới thành công!");
      setNewClassName("");
      setIsCreatingClass(false);
      await loadClasses();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Không thể tạo lớp học mới");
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
      if (subTab === "students") {
        const data = await teacherService.getClassStudents(selectedClass.id);
        const list = Array.isArray(data)
          ? data
          : data?.students || data?.submissions || data?.data || [];
        setStudents(
          list.map((student) => ({
            ...student,
            id: student.id || student.hocVienId || student.hoc_vien_id,
            hoc_vien_id: student.hocVienId || student.hoc_vien_id || student.id,
            ho_ten: student.ho_ten || student.hoTen || student.name,
            so_dien_thoai: student.so_dien_thoai || student.soDienThoai,
            ngay_ghi_danh: student.ngay_ghi_danh || student.ngayGhiDanh,
            trang_thai_ghi_danh:
              student.trang_thai_ghi_danh || student.trangThaiGhiDanh,
          })),
        );
      } else if (subTab === "assignments") {
        const data = await teacherService.getAssignments(selectedClass.id);
        const list = Array.isArray(data)
          ? data
          : data?.assignments || data?.data || [];
        setAssignments(list);
      } else if (subTab === "lessons") {
        const data = await teacherService.getSchedules({
          classId: selectedClass.id,
        });
        const list = Array.isArray(data)
          ? data
          : data?.schedules || data?.submissions || data?.data || [];
        setSchedules(
          list.map((schedule) => ({
            ...schedule,
            ten_lop: schedule.ten_lop || schedule.tenLop,
            ngay_hoc: schedule.ngay_hoc || schedule.ngayHoc,
            gio_bat_dau: schedule.gio_bat_dau || schedule.gioBatDau,
            gio_ket_thuc: schedule.gio_ket_thuc || schedule.gioKetThuc,
            phong_hoc: schedule.phong_hoc || schedule.phongHoc,
            link_hoc_online:
              schedule.link_hoc_online || schedule.duongLinkOnline,
          })),
        );
      }
    } catch (err) {
      console.warn("Sub data error:", err);
    } finally {
      setIsLoadingSubData(false);
    }
  }, [selectedClass, subTab]);

  useEffect(() => {
    loadSubData();
  }, [loadSubData]);

  // Giao hoặc cập nhật bài tập
  const handleAddAssignment = async (e) => {
    e.preventDefault();
    if (!newAssignmentTitle.trim() || !selectedClass?.id) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const deadlineVal = newAssignmentDeadline
        ? new Date(newAssignmentDeadline).toISOString()
        : new Date(Date.now() + 7 * 86400000).toISOString();
      if (editingAssignmentId) {
        await teacherService.updateAssignment(editingAssignmentId, {
          tieuDe: newAssignmentTitle.trim(),
          moTa: newAssignmentDesc.trim() || "Bài tập rèn luyện kỹ năng",
          hanNop: deadlineVal,
        });
        setSuccessMsg("Cập nhật bài tập thành công!");
      } else {
        await teacherService.createAssignment(selectedClass.id, {
          tieuDe: newAssignmentTitle.trim(),
          moTa: newAssignmentDesc.trim() || "Bài tập rèn luyện kỹ năng",
          hanNop: deadlineVal,
        });
        setSuccessMsg("Giao bài tập mới thành công!");
      }
      setNewAssignmentTitle("");
      setNewAssignmentDesc("");
      setNewAssignmentDeadline("");
      setEditingAssignmentId(null);
      setIsAddingAssignment(false);
      await loadSubData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Không thể lưu bài tập");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenStudentDetail = async (studentId) => {
    if (!selectedClass?.id || !studentId) return;
    setLoadingStudentDetail(true);
    setSelectedStudentDetail({ loading: true });
    try {
      const detail = await teacherService.getStudentDetailInClass(
        selectedClass.id,
        studentId,
      );
      setSelectedStudentDetail(detail);
    } catch (err) {
      setSelectedStudentDetail(null);
      toast.error(err.message || "Không thể tải chi tiết học viên.");
    } finally {
      setLoadingStudentDetail(false);
    }
  };

  const handleOpenSubmissionsModal = async (asg) => {
    if (!asg?.id) return;
    setViewingAssignment(asg);
    setLoadingSubmissions(true);
    try {
      const data = await teacherService.getAssignmentSubmissions(asg.id);
      const list = Array.isArray(data)
        ? data
        : data?.submissions || data?.data || [];
      setAssignmentSubmissions(list);
    } catch (err) {
      toast.error(err.message || "Không thể tải danh sách bài nộp.");
      setAssignmentSubmissions([]);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleExportStudentsCsv = () => {
    if (!students.length) {
      toast.info("Chưa có học viên nào trong lớp để xuất.");
      return;
    }
    const headers = [
      "Ho va ten",
      "Email",
      "So dien thoai",
      "Ngay ghi danh",
      "Trang thai",
    ];
    const csvRows = [
      headers.join(","),
      ...students.map((st) =>
        [
          st.ho_ten || st.name || "",
          st.email || "",
          st.so_dien_thoai || "",
          st.ngay_ghi_danh
            ? new Date(st.ngay_ghi_danh).toLocaleDateString("vi-VN")
            : "",
          st.trang_thai_ghi_danh || "dang hoc",
        ]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(","),
      ),
    ];
    const blob = new Blob([`\uFEFF${csvRows.join("\n")}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const clsName = (
      selectedClass?.tenLop ||
      selectedClass?.ten_lop ||
      "lop_hoc"
    ).replace(/[^a-zA-Z0-9_-]/g, "_");
    a.download = `hoc_vien_${clsName}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Đã xuất file danh sách học viên (CSV).");
  };

  if (isLoadingClasses) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>
    );
  }

  if (classes.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Quản Lý Lớp Học
          </h2>
          <button
            onClick={() => setIsCreatingClass(!isCreatingClass)}
            className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo Lớp Học Mới</span>
          </button>
        </div>
        {errorMsg && (
          <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}
        {isCreatingClass && (
          <form
            onSubmit={handleCreateClass}
            className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Tạo Lớp Học Mới
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Tên lớp (VD: TOEIC K30)..."
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <select
                value={selectedCourseForClass}
                onChange={(e) => setSelectedCourseForClass(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {teacherCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.tenKhoaHoc || c.ten_khoa_hoc}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                placeholder="Sĩ số tối đa"
                value={newClassMaxStudents}
                onChange={(e) => setNewClassMaxStudents(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreatingClass(false)}
                className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg"
              >
                Lưu Lớp Học
              </button>
            </div>
          </form>
        )}
        <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
          Bạn hiện chưa được phân công phụ trách lớp học nào. Hãy bấm &quot;Tạo
          Lớp Học Mới&quot; ở trên để bắt đầu.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            onClick={() => setErrorMsg(null)}
            className="font-semibold underline ml-2"
          >
            Đóng
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button
            onClick={() => setSuccessMsg(null)}
            className="font-semibold underline ml-2"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Bộ chọn lớp phụ trách và nút tạo lớp mới */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Chọn lớp:
          </span>
          {classes.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClass(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedClass?.id === c.id
                  ? "bg-blue-700 text-white"
                  : "bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              {c.ten_lop || c.tenLop}
            </button>
          ))}
        </div>
        <button
          onClick={() => setIsCreatingClass(!isCreatingClass)}
          className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tạo Lớp Học Mới</span>
        </button>
      </div>

      {isCreatingClass && (
        <form
          onSubmit={handleCreateClass}
          className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Tạo Lớp Học Mới
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Tên lớp (VD: TOEIC K30)..."
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <select
              value={selectedCourseForClass}
              onChange={(e) => setSelectedCourseForClass(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {teacherCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.tenKhoaHoc || c.ten_khoa_hoc}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              placeholder="Sĩ số tối đa"
              value={newClassMaxStudents}
              onChange={(e) => setNewClassMaxStudents(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreatingClass(false)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg"
            >
              Lưu Lớp Học
            </button>
          </div>
        </form>
      )}

      {/* Banner lớp */}
      {selectedClass && (
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-blue-700 dark:text-blue-400">
                {selectedClass.tenKhoaHoc ||
                  selectedClass.ten_khoa_hoc ||
                  selectedClass.ma_lop ||
                  "TOEIC"}
              </span>
              {(selectedClass.ngayBatDau ||
                selectedClass.ngay_bat_dau ||
                selectedClass.ngayKetThuc ||
                selectedClass.ngay_ket_thuc) && (
                <span className="text-slate-500 dark:text-slate-400">
                  •{" "}
                  {selectedClass.ngayBatDau || selectedClass.ngay_bat_dau
                    ? new Date(
                        selectedClass.ngayBatDau || selectedClass.ngay_bat_dau,
                      ).toLocaleDateString("vi-VN")
                    : ""}{" "}
                  -{" "}
                  {selectedClass.ngayKetThuc || selectedClass.ngay_ket_thuc
                    ? new Date(
                        selectedClass.ngayKetThuc ||
                          selectedClass.ngay_ket_thuc,
                      ).toLocaleDateString("vi-VN")
                    : ""}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
              {selectedClass.tenLop || selectedClass.ten_lop}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Sĩ số tối đa:{" "}
              {selectedClass.siSoToiDa || selectedClass.si_so_toi_da || 30} •
              Trạng thái:{" "}
              {selectedClass.trangThai || selectedClass.trang_thai || "Đang mở"}
            </p>
          </div>

          {/* Tab chuyển đổi */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-none w-full sm:w-auto">
            {[
              { id: "students", label: "Học viên", count: students.length },
              { id: "lessons", label: "Lịch học", count: schedules.length },
              {
                id: "assignments",
                label: "Bài tập & Quiz",
                count: assignments.length,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  subTab === tab.id
                    ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tab 1: Học viên ghi danh */}
      {subTab === "students" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
              Danh sách học viên ghi danh ({students.length})
            </h4>
            <button
              onClick={handleExportStudentsCsv}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất danh sách (CSV)</span>
            </button>
          </div>

          {isLoadingSubData ? (
            <div className="text-center py-8 text-xs text-slate-500">
              Đang tải danh sách học viên...
            </div>
          ) : students.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
              Lớp học chưa có học viên nào ghi danh.
            </div>
          ) : (
            <>
              {/* Dạng List trên Mobile */}
              <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                {students.map((st) => (
                  <div
                    key={st.id || st.hoc_vien_id}
                    className="p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h5 className="font-semibold text-xs text-slate-900 dark:text-white">
                          {st.ho_ten || st.name}
                        </h5>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {st.email || st.code}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {st.trang_thai_ghi_danh || "Đang học"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        SĐT:{" "}
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {st.so_dien_thoai || "Chưa cập nhật"}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenStudentDetail(st.id || st.hoc_vien_id)
                        }
                        className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                      >
                        Chi tiết
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dạng Table trên Tablet & Desktop */}
              <div className="hidden md:block bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Họ và Tên</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Số điện thoại</th>
                      <th className="py-3 px-4">Ngày ghi danh</th>
                      <th className="py-3 px-4">Trạng thái</th>
                      <th className="py-3 px-4 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {students.map((st) => (
                      <tr
                        key={st.id || st.hoc_vien_id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          {st.ho_ten || st.name}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {st.email}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {st.so_dien_thoai || "-"}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {st.ngay_ghi_danh
                            ? new Date(st.ngay_ghi_danh).toLocaleDateString(
                                "vi-VN",
                              )
                            : "-"}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {st.trang_thai_ghi_danh || "Đang học"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenStudentDetail(st.id || st.hoc_vien_id)
                            }
                            className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold hover:bg-blue-100"
                          >
                            Chi tiết
                          </button>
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
      {subTab === "lessons" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
              Lịch học các buổi ({schedules.length})
            </h4>
          </div>
          {isLoadingSubData ? (
            <div className="text-center py-8 text-xs text-slate-500">
              Đang tải lịch học...
            </div>
          ) : schedules.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
              Chưa có lịch học nào được xếp cho lớp này.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {schedules.map((sch, idx) => (
                <div
                  key={sch.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      Buổi #{idx + 1}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {sch.ngay_hoc
                        ? new Date(sch.ngay_hoc).toLocaleDateString("vi-VN")
                        : ""}
                    </span>
                  </div>
                  <h5 className="font-semibold text-sm text-slate-900 dark:text-white">
                    {sch.gio_bat_dau?.slice(0, 5)} -{" "}
                    {sch.gio_ket_thuc?.slice(0, 5)}
                  </h5>
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      Phòng:{" "}
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {sch.phong_hoc || "Phòng học"}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Bài tập & Quiz */}
      {subTab === "assignments" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
              Bài tập & Quiz ({assignments.length})
            </h4>
            <button
              onClick={() => {
                setEditingAssignmentId(null);
                setNewAssignmentTitle("");
                setNewAssignmentDesc("");
                setNewAssignmentDeadline("");
                setIsAddingAssignment(!isAddingAssignment);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Giao bài mới</span>
            </button>
          </div>

          {isAddingAssignment && (
            <form
              onSubmit={handleAddAssignment}
              className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <h5 className="font-semibold text-xs text-slate-900 dark:text-white">
                {editingAssignmentId
                  ? "Cập nhật bài tập"
                  : "Tạo bài tập mới cho lớp"}
              </h5>
              <input
                type="text"
                placeholder="Tiêu đề bài tập..."
                value={newAssignmentTitle}
                onChange={(e) => setNewAssignmentTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <textarea
                rows={2}
                placeholder="Mô tả / Yêu cầu bài tập..."
                value={newAssignmentDesc}
                onChange={(e) => setNewAssignmentDesc(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <div className="flex flex-col sm:flex-row gap-2 items-center">
                <input
                  type="datetime-local"
                  value={newAssignmentDeadline}
                  onChange={(e) => setNewAssignmentDeadline(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg hover:bg-blue-800 disabled:opacity-50"
                >
                  {isSubmitting ? "Đang tạo..." : "Lưu bài tập"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingAssignment(false)}
                  className="px-3 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {isLoadingSubData ? (
            <div className="text-center py-8 text-xs text-slate-500">
              Đang tải bài tập...
            </div>
          ) : assignments.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
              Lớp chưa có bài tập nào. Hãy bấm &quot;Giao bài mới&quot; để tạo.
            </div>
          ) : (
            <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {assignments.map((asg) => {
                const asgTitle = asg.tieuDe || asg.tieu_de || asg.title;
                const asgDesc = asg.moTa || asg.mo_ta || "";
                const asgDeadline = asg.hanNop || asg.han_nop;
                return (
                  <div
                    key={asg.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <h5 className="font-semibold text-sm text-slate-900 dark:text-white">
                        {asgTitle}
                      </h5>
                      {asgDesc && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
                          {asgDesc}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          Hạn nộp:{" "}
                          <strong className="text-amber-700 dark:text-amber-400 font-medium">
                            {asgDeadline
                              ? new Date(asgDeadline).toLocaleString("vi-VN")
                              : "Không giới hạn"}
                          </strong>
                        </span>
                        {asg.soBaiNop !== undefined && (
                          <span>
                            • Đã nộp: <strong>{asg.soBaiNop}</strong> bài
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleOpenSubmissionsModal(asg)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Bài nộp
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAssignmentId(asg.id);
                          setNewAssignmentTitle(asgTitle || "");
                          setNewAssignmentDesc(asgDesc || "");
                          setNewAssignmentDeadline(
                            asgDeadline
                              ? new Date(asgDeadline).toISOString().slice(0, 16)
                              : "",
                          );
                          setIsAddingAssignment(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-blue-700 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/30"
                        title="Chỉnh sửa bài tập"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          if (
                            window.confirm("Bạn có chắc muốn xóa bài tập này?")
                          ) {
                            try {
                              await teacherService.deleteAssignment(asg.id);
                              setSuccessMsg("Đã xóa bài tập");
                              await loadSubData();
                              setTimeout(() => setSuccessMsg(null), 3000);
                            } catch (err) {
                              setErrorMsg(
                                err.message || "Không thể xóa bài tập",
                              );
                            }
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="Xóa bài tập"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedStudentDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111827] max-w-lg w-full max-h-[85vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Chi tiết học tập học viên
              </h4>
              <button
                type="button"
                onClick={() => setSelectedStudentDetail(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            {loadingStudentDetail ? (
              <p className="text-xs text-slate-500">Đang tải thông tin...</p>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {selectedStudentDetail.hoTen ||
                      selectedStudentDetail.ho_ten}
                  </p>
                  <p className="text-slate-500">
                    {selectedStudentDetail.email}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-slate-500">Chuyên cần lớp</span>
                    <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                      {selectedStudentDetail.attendance?.presentCount ?? 0} /{" "}
                      {selectedStudentDetail.attendance?.totalSessions ?? 0}{" "}
                      buổi
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-slate-500">Tiến độ khóa học</span>
                    <p className="font-bold text-sm text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {selectedStudentDetail.courseProgress?.progressPercent ??
                        0}
                      % (
                      {selectedStudentDetail.courseProgress?.completedLessons ??
                        0}
                      /{selectedStudentDetail.courseProgress?.totalLessons ?? 0}{" "}
                      bài)
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <h5 className="font-semibold text-slate-800 dark:text-slate-200">
                    Bài tập trong lớp
                  </h5>
                  {(selectedStudentDetail.assignments || []).length === 0 ? (
                    <p className="text-slate-500">Chưa có bài tập.</p>
                  ) : (
                    (selectedStudentDetail.assignments || []).map((a) => (
                      <div
                        key={a.baiTapId}
                        className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                      >
                        <span className="truncate">{a.tieuDe}</span>
                        <span className="font-semibold shrink-0 ml-2">
                          {a.diem !== null
                            ? `${a.diem}/100`
                            : a.trangThaiNop === "da nop"
                              ? "Đã nộp (Chờ chấm)"
                              : "Chưa nộp"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {viewingAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111827] max-w-xl w-full max-h-[85vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Bài nộp: {viewingAssignment.tieuDe || viewingAssignment.tieu_de}
              </h4>
              <button
                type="button"
                onClick={() => setViewingAssignment(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            {loadingSubmissions ? (
              <p className="text-xs text-slate-500">
                Đang tải danh sách bài nộp...
              </p>
            ) : assignmentSubmissions.length === 0 ? (
              <p className="text-xs text-slate-500">
                Chưa có học viên nào nộp bài này.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {assignmentSubmissions.map((s) => (
                  <div
                    key={s.id || s.submissionId}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {s.hoTenHocVien || s.hoTen || s.studentName}
                      </p>
                      <p className="text-slate-500 truncate">
                        {s.duongDanFile || s.duong_dan_file}
                      </p>
                    </div>
                    <span className="font-bold text-blue-700 dark:text-blue-400 shrink-0">
                      {s.diem != null ? `${s.diem}/100` : "Chờ chấm"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --- 4. Ngân hàng Đề thi & Chấm điểm 4 Kỹ Năng (Kết nối Backend API MSSQL Thật) ---
function TeacherGradingView() {
  const [gradeFilter, setGradeFilter] = useState("pending"); // 'pending' | 'graded'
  const [pendingList, setPendingList] = useState([]);
  const [examResults, setExamResults] = useState([]);
  const [selectedSub, setSelectedSub] = useState(null);
  const [gradeScore, setGradeScore] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const loadPendingList = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [data, etsRes] = await Promise.all([
        teacherService.getGradingPending({ status: gradeFilter }),
        teacherService.getExamResults().catch(() => []),
      ]);
      const submissions = Array.isArray(data)
        ? data
        : data?.submissions || data?.data || [];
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
        nhan_xet: submission.nhan_xet ?? submission.nhanXet ?? "",
      }));
      const etsList = Array.isArray(etsRes) ? etsRes : etsRes?.data || [];
      setPendingList(list);
      setExamResults(etsList);
      if (list.length > 0) {
        setSelectedSub(list[0]);
        setGradeScore(
          list[0].diem !== null && list[0].diem !== undefined
            ? String(list[0].diem)
            : "",
        );
        setFeedback(list[0].nhan_xet || "");
      } else {
        setSelectedSub(null);
      }
    } catch (err) {
      setErrorMsg(err.message || "Không thể tải danh sách bài chờ chấm");
    } finally {
      setIsLoading(false);
    }
  }, [gradeFilter]);

  useEffect(() => {
    loadPendingList();
  }, [loadPendingList]);

  const handleSelectSub = (sub) => {
    setSelectedSub(sub);
    setGradeScore(
      sub.diem !== null && sub.diem !== undefined ? String(sub.diem) : "",
    );
    setFeedback(sub.nhan_xet || "");
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!selectedSub?.id) return;
    const scoreNum = Number(gradeScore);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      setErrorMsg("Điểm số phải là số từ 0 đến 100");
      return;
    }
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await teacherService.gradeSubmission(selectedSub.id, {
        diem: scoreNum,
        nhanXet: feedback.trim() || "Đã chấm điểm hoàn tất.",
      });
      setSuccessMsg("Đã lưu điểm và gửi nhận xét thành công!");
      setTimeout(() => setSuccessMsg(null), 3000);
      await loadPendingList();
    } catch (err) {
      setErrorMsg(err.message || "Lưu điểm thất bại");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-60 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="lg:col-span-2 h-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Tiêu đề & Nút Làm mới */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Ngân hàng Đề thi & Chấm điểm 4 Kỹ Năng
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Chấm bài nộp trực tiếp của học viên và nhập điểm chuẩn
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            <button
              type="button"
              onClick={() => setGradeFilter("pending")}
              className={`px-3 py-1 rounded-md font-semibold ${gradeFilter === "pending" ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs" : "text-slate-600 dark:text-slate-400"}`}
            >
              Chờ chấm
            </button>
            <button
              type="button"
              onClick={() => setGradeFilter("graded")}
              className={`px-3 py-1 rounded-md font-semibold ${gradeFilter === "graded" ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs" : "text-slate-600 dark:text-slate-400"}`}
            >
              Đã chấm
            </button>
          </div>
          <button
            onClick={loadPendingList}
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            onClick={() => setErrorMsg(null)}
            className="font-semibold underline ml-2"
          >
            Đóng
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button
            onClick={() => setSuccessMsg(null)}
            className="font-semibold underline ml-2"
          >
            Đóng
          </button>
        </div>
      )}

      {pendingList.length === 0 ? (
        <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
          Hiện tại không có bài nộp nào đang chờ chấm điểm. Tất cả bài thi đã
          được hoàn tất!
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Danh sách bài nộp */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <h4 className="font-semibold text-xs uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Danh sách bài nộp ({pendingList.length})
            </h4>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              {pendingList.map((sub) => {
                const isSelected = selectedSub?.id === sub.id;
                return (
                  <div
                    key={sub.id}
                    onClick={() => handleSelectSub(sub)}
                    className={`p-3 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-blue-50/60 dark:bg-blue-950/30 border-l-2 border-l-blue-700"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        {sub.ten_lop || sub.classCode || "Lớp học"}
                      </span>
                      <span
                        className={
                          sub.diem != null
                            ? "text-emerald-700 dark:text-emerald-400 font-semibold"
                            : "text-amber-700 dark:text-amber-400 font-medium"
                        }
                      >
                        {sub.diem != null ? `${sub.diem}/100` : "Chưa chấm"}
                      </span>
                    </div>
                    <h5 className="font-semibold text-xs text-slate-900 dark:text-white mt-1">
                      {sub.ho_ten || sub.studentName || "Học viên"}
                    </h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {sub.tieu_de_bai_tap ||
                        sub.tieu_de ||
                        sub.examTitle ||
                        "Bài làm"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Khung chấm điểm chi tiết */}
          {selectedSub && (
            <div className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
              <div className="pb-3.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {selectedSub.ten_lop || selectedSub.classCode || "Lớp học"}
                </span>
                <h3 className="font-bold text-base text-slate-900 dark:text-white mt-0.5">
                  Chấm bài:{" "}
                  {selectedSub.tieu_de_bai_tap ||
                    selectedSub.tieu_de ||
                    selectedSub.examTitle ||
                    "Bài tập"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Học viên:{" "}
                  <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                    {selectedSub.ho_ten || selectedSub.studentName}
                  </strong>{" "}
                  • Nộp lúc:{" "}
                  {selectedSub.ngay_nop
                    ? new Date(selectedSub.ngay_nop).toLocaleString("vi-VN")
                    : "-"}
                </p>
              </div>

              {/* File nộp bài của học viên */}
              <div className="space-y-1.5">
                <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  <span>Nội dung / File bài làm của học viên</span>
                </h5>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                  {(() => {
                    const rawSub =
                      selectedSub.duongDanFile ||
                      selectedSub.duong_dan_file ||
                      "";
                    if (!rawSub) {
                      return (
                        <p className="text-slate-500 italic">
                          Học viên nộp trực tuyến qua hệ thống.
                        </p>
                      );
                    }
                    if (/^(https?:\/\/|\/uploads\/)/i.test(rawSub.trim())) {
                      const resolvedUrl = resolveBackendAssetUrl(rawSub.trim());
                      return (
                        <a
                          href={resolvedUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-700 dark:text-blue-400 underline font-medium flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Xem file bài làm: {rawSub}</span>
                        </a>
                      );
                    }
                    return (
                      <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                        {rawSub}
                      </p>
                    );
                  })()}
                </div>
              </div>

              {/* Form chấm điểm */}
              <form onSubmit={handleSaveGrade} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Điểm số (Thang 0 - 100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    required
                    placeholder="VD: 85"
                    value={gradeScore}
                    onChange={(e) => setGradeScore(e.target.value)}
                    className="w-32 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold text-blue-700 dark:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Lời nhận xét & Góp ý
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Nhập nhận xét chi tiết cho học viên..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isSaving ? "Đang lưu điểm..." : "Xác nhận & Lưu điểm"}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Kết quả thi ETS của học viên (SQL Server dbo.bai_lam) */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Kết quả thi phòng thi ETS của học viên
          </h3>
          <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            {examResults.length} lượt thi
          </span>
        </div>

        {examResults.length === 0 ? (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
            Chưa có học viên nào hoàn thành bài thi ETS.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                  <th className="py-2.5 pr-3 font-semibold">Học viên</th>
                  <th className="py-2.5 pr-3 font-semibold">Bài thi</th>
                  <th className="py-2.5 pr-3 font-semibold">Điểm TOEIC</th>
                  <th className="py-2.5 pr-3 font-semibold">Lần thi</th>
                  <th className="py-2.5 font-semibold">Thời gian nộp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {examResults.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {r.studentName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {r.studentEmail}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-slate-700 dark:text-slate-300">
                      {r.examTitle}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold tabular-nums">
                        {r.score} / 990
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-slate-600 dark:text-slate-400">
                      Lần {r.attempt}
                    </td>
                    <td className="py-3 text-slate-500 dark:text-slate-400">
                      {r.submittedAt
                        ? new Date(r.submittedAt).toLocaleString("vi-VN")
                        : "-"}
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
  const [teacherClasses, setTeacherClasses] = useState([]);
  const [selectedStatsClassId, setSelectedStatsClassId] = useState("");
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isScheduleFormOpen, setIsScheduleFormOpen] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [schForm, setSchForm] = useState({
    lopHocId: "",
    ngayHoc: "",
    gioBatDau: "18:30",
    gioKetThuc: "20:30",
    phongHoc: "",
    duongLinkOnline: "",
  });
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [attendanceList, setAttendanceList] = useState([]);
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(false);
  const [isSavingAttendance, setIsSavingAttendance] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [modalErrorMsg, setModalErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const loadSchedules = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [data, clsRes] = await Promise.all([
        teacherService.getSchedules(),
        teacherService.getClasses({ limit: 50 }).catch(() => ({ classes: [] })),
      ]);
      const list = Array.isArray(data)
        ? data
        : data?.schedules || data?.submissions || data?.data || [];
      const clsList = Array.isArray(clsRes)
        ? clsRes
        : clsRes?.classes || clsRes?.data || [];
      setTeacherClasses(clsList);
      if (clsList.length > 0 && !selectedStatsClassId) {
        setSelectedStatsClassId(clsList[0].id);
      }
      if (clsList.length > 0 && !schForm.lopHocId) {
        setSchForm((prev) => ({ ...prev, lopHocId: clsList[0].id }));
      }
      setSchedules(
        list.map((schedule) => ({
          ...schedule,
          ten_lop: schedule.ten_lop || schedule.tenLop,
          ngay_hoc: schedule.ngay_hoc || schedule.ngayHoc,
          gio_bat_dau: schedule.gio_bat_dau || schedule.gioBatDau,
          gio_ket_thuc: schedule.gio_ket_thuc || schedule.gioKetThuc,
          phong_hoc: schedule.phong_hoc || schedule.phongHoc,
          link_hoc_online: schedule.link_hoc_online || schedule.duongLinkOnline,
        })),
      );
    } catch (err) {
      setErrorMsg(err.message || "Không thể tải lịch dạy");
    } finally {
      setIsLoading(false);
    }
  }, [selectedStatsClassId, schForm.lopHocId]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  useEffect(() => {
    if (!selectedStatsClassId) {
      setAttendanceStats(null);
      return;
    }
    teacherService
      .getClassAttendanceStats(selectedStatsClassId)
      .then((res) => setAttendanceStats(res))
      .catch(() => setAttendanceStats(null));
  }, [selectedStatsClassId]);

  const handleSaveScheduleForm = async (e) => {
    e.preventDefault();
    if (!schForm.ngayHoc || !schForm.gioBatDau || !schForm.gioKetThuc) {
      setErrorMsg("Vui lòng nhập đầy đủ ngày học và khung giờ.");
      return;
    }
    setIsSavingSchedule(true);
    setErrorMsg(null);
    try {
      if (editingScheduleId) {
        await teacherService.updateSchedule(editingScheduleId, {
          ngayHoc: schForm.ngayHoc,
          gioBatDau: schForm.gioBatDau,
          gioKetThuc: schForm.gioKetThuc,
          phongHoc: schForm.phongHoc,
          duongLinkOnline: schForm.duongLinkOnline,
        });
        setSuccessMsg("Cập nhật buổi học thành công!");
      } else {
        await teacherService.createSchedule(schForm);
        setSuccessMsg("Tạo buổi học mới thành công!");
      }
      setIsScheduleFormOpen(false);
      setEditingScheduleId(null);
      await loadSchedules();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Không thể lưu buổi học.");
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    if (!window.confirm("Bạn có chắc muốn xóa buổi học này?")) return;
    setErrorMsg(null);
    try {
      await teacherService.deleteSchedule(scheduleId);
      setSuccessMsg("Đã xóa buổi học.");
      await loadSchedules();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(
        err.message ||
          "Không thể xóa buổi học (Có thể đã có dữ liệu điểm danh).",
      );
    }
  };

  // Mở modal điểm danh
  const handleOpenAttendance = async (sch) => {
    setSelectedSchedule(sch);
    setIsAttendanceModalOpen(true);
    setIsLoadingAttendance(true);
    setErrorMsg(null);
    setModalErrorMsg(null);
    try {
      const data = await teacherService.getAttendance(sch.id);
      const list = Array.isArray(data)
        ? data
        : data?.students ||
          data?.attendance ||
          data?.submissions ||
          data?.data ||
          [];
      setAttendanceList(
        list.map((st) => ({
          ...st,
          id: st.id || st.hocVienId || st.hoc_vien_id,
          hoc_vien_id: st.hocVienId || st.hoc_vien_id || st.id,
          ho_ten: st.ho_ten || st.hoTen || st.name,
          trang_thai: st.trang_thai || st.trangThaiDiemDanh,
          status: (() => {
            const stCode = st.trang_thai || st.trangThaiDiemDanh;
            if (stCode === "co mat") return "present";
            if (stCode === "di tre") return "late";
            if (stCode === "co phep") return "excused";
            return "absent";
          })(),
        })),
      );
    } catch (err) {
      setModalErrorMsg(err.message || "Không thể tải danh sách điểm danh");
    } finally {
      setIsLoadingAttendance(false);
    }
  };

  const updateAttendanceStatus = (studentId, newStatus) => {
    setAttendanceList((prev) =>
      prev.map((item) =>
        item.id === studentId ||
        item.hoc_vien_id === studentId ||
        item.hocVienId === studentId
          ? { ...item, status: newStatus }
          : item,
      ),
    );
  };

  // Lưu điểm danh vào CSDL SQL Server
  const handleSaveAttendance = async () => {
    if (!selectedSchedule?.id) return;
    setIsSavingAttendance(true);
    setModalErrorMsg(null);
    try {
      const payload = attendanceList.map((st) => ({
        hocVienId: st.hoc_vien_id || st.hocVienId || st.id,
        trangThai:
          st.status === "present"
            ? "co mat"
            : st.status === "late"
              ? "di tre"
              : st.status === "excused"
                ? "co phep"
                : "vang mat",
      }));
      await teacherService.saveAttendance(selectedSchedule.id, payload);
      setSuccessMsg("Đã lưu dữ liệu điểm danh thành công!");
      setIsAttendanceModalOpen(false);
      await loadSchedules();
      if (selectedStatsClassId) {
        teacherService
          .getClassAttendanceStats(selectedStatsClassId)
          .then(setAttendanceStats)
          .catch(() => {});
      }
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setModalErrorMsg(
        err.message ||
          "Không thể lưu điểm danh (Không được điểm danh ngày tương lai).",
      );
    } finally {
      setIsSavingAttendance(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-60 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Lịch Giảng Dạy & Điểm Danh Nhanh
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Theo dõi lịch dạy, tạo buổi học và thực hiện điểm danh học viên
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setEditingScheduleId(null);
              setSchForm({
                lopHocId: teacherClasses[0]?.id || "",
                ngayHoc: new Date().toISOString().slice(0, 10),
                gioBatDau: "18:30",
                gioKetThuc: "20:30",
                phongHoc: "",
                duongLinkOnline: "",
              });
              setIsScheduleFormOpen((prev) => !prev);
            }}
            className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm buổi học</span>
          </button>
          <button
            onClick={loadSchedules}
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {teacherClasses.length > 0 && attendanceStats && (
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600 dark:text-slate-400">
              Thống kê chuyên cần lớp:
            </span>
            <select
              value={selectedStatsClassId}
              onChange={(e) => setSelectedStatsClassId(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
            >
              {teacherClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.tenLop || c.ten_lop}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-medium">
            <span className="text-emerald-700 dark:text-emerald-400">
              Tỷ lệ: <strong>{attendanceStats.attendanceRate}%</strong>
            </span>
            <span>Có mặt: {attendanceStats.presentCount}</span>
            <span>Trễ: {attendanceStats.lateCount}</span>
            <span>Có phép: {attendanceStats.excusedCount}</span>
            <span>Vắng: {attendanceStats.absentCount}</span>
          </div>
        </div>
      )}

      {isScheduleFormOpen && (
        <form
          onSubmit={handleSaveScheduleForm}
          className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <h4 className="text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
            {editingScheduleId ? "Cập nhật buổi học" : "Tạo buổi học mới"}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {!editingScheduleId && (
              <select
                value={schForm.lopHocId}
                onChange={(e) =>
                  setSchForm({ ...schForm, lopHocId: e.target.value })
                }
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {teacherClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.tenLop || c.ten_lop}
                  </option>
                ))}
              </select>
            )}
            <input
              type="date"
              required
              value={schForm.ngayHoc}
              onChange={(e) =>
                setSchForm({ ...schForm, ngayHoc: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="time"
              required
              value={schForm.gioBatDau}
              onChange={(e) =>
                setSchForm({ ...schForm, gioBatDau: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="time"
              required
              value={schForm.gioKetThuc}
              onChange={(e) =>
                setSchForm({ ...schForm, gioKetThuc: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="text"
              placeholder="Phòng học offline (VD: P.201)..."
              value={schForm.phongHoc}
              onChange={(e) =>
                setSchForm({ ...schForm, phongHoc: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="url"
              placeholder="Link học online (Google Meet/Zoom)..."
              value={schForm.duongLinkOnline}
              onChange={(e) =>
                setSchForm({ ...schForm, duongLinkOnline: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsScheduleFormOpen(false)}
              className="px-3 py-1.5 text-xs text-slate-600 rounded-lg hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSavingSchedule}
              className="px-4 py-1.5 bg-blue-700 text-white text-xs font-semibold rounded-lg disabled:opacity-50"
            >
              {isSavingSchedule ? "Đang lưu..." : "Lưu buổi học"}
            </button>
          </div>
        </form>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            onClick={() => setErrorMsg(null)}
            className="font-semibold underline ml-2"
          >
            Đóng
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button
            onClick={() => setSuccessMsg(null)}
            className="font-semibold underline ml-2"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Danh sách ca học */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800">
        {schedules.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Hiện tại bạn chưa có lịch giảng dạy nào được phân công.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {schedules.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                      {item.ma_lop || item.ten_lop || "Lớp học"}
                    </span>
                    <h4 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white mt-0.5">
                      {item.ten_lop || "Buổi học"}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {item.ngay_hoc
                          ? new Date(item.ngay_hoc).toLocaleDateString("vi-VN")
                          : ""}
                      </span>
                      <span>•</span>
                      <span>
                        {item.gio_bat_dau?.slice(0, 5)} -{" "}
                        {item.gio_ket_thuc?.slice(0, 5)}
                      </span>
                      <span>•</span>
                      <span>{item.phong_hoc || "Phòng học"}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  {item.link_hoc_online ? (
                    <a
                      href={item.link_hoc_online}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Vào lớp</span>
                    </a>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
                      {item.phong_hoc || "Phòng học"}
                    </span>
                  )}
                  <button
                    onClick={() => handleOpenAttendance(item)}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                  >
                    Điểm danh
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingScheduleId(item.id);
                      setSchForm({
                        lopHocId: item.lopHocId || item.lop_hoc_id || "",
                        ngayHoc: item.ngay_hoc
                          ? new Date(item.ngay_hoc).toISOString().slice(0, 10)
                          : "",
                        gioBatDau: item.gio_bat_dau?.slice(0, 5) || "18:30",
                        gioKetThuc: item.gio_ket_thuc?.slice(0, 5) || "20:30",
                        phongHoc: item.phong_hoc || "",
                        duongLinkOnline: item.link_hoc_online || "",
                      });
                      setIsScheduleFormOpen(true);
                    }}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-blue-700"
                    title="Sửa lịch buổi học"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSchedule(item.id)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600"
                    title="Xóa buổi học"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal điểm danh */}
      {isAttendanceModalOpen && selectedSchedule && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#111827] max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  Điểm danh buổi học: {selectedSchedule.ten_lop}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ngày:{" "}
                  {selectedSchedule.ngay_hoc
                    ? new Date(selectedSchedule.ngay_hoc).toLocaleDateString(
                        "vi-VN",
                      )
                    : ""}{" "}
                  ({selectedSchedule.gio_bat_dau?.slice(0, 5)} -{" "}
                  {selectedSchedule.gio_ket_thuc?.slice(0, 5)})
                </p>
              </div>
              <button
                onClick={() => setIsAttendanceModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {modalErrorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
                <span>{modalErrorMsg}</span>
                <button
                  type="button"
                  onClick={() => setModalErrorMsg(null)}
                  className="font-semibold underline ml-2"
                >
                  Đóng
                </button>
              </div>
            )}

            {isLoadingAttendance ? (
              <div className="text-center py-8 text-xs text-slate-500">
                Đang tải danh sách học viên...
              </div>
            ) : attendanceList.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">
                Không có học viên nào được ghi nhận cho buổi này.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                {attendanceList.map((st) => (
                  <div
                    key={st.id || st.hoc_vien_id}
                    className="p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <h5 className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                        {st.ho_ten || st.name}
                      </h5>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {st.email || st.code}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {[
                        {
                          key: "present",
                          label: "Có mặt",
                          color: "bg-emerald-600 text-white",
                        },
                        {
                          key: "late",
                          label: "Trễ",
                          color: "bg-amber-600 text-white",
                        },
                        {
                          key: "excused",
                          label: "Có phép",
                          color: "bg-sky-600 text-white",
                        },
                        {
                          key: "absent",
                          label: "Vắng",
                          color: "bg-rose-600 text-white",
                        },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            updateAttendanceStatus(
                              st.id || st.hoc_vien_id || st.hocVienId,
                              opt.key,
                            )
                          }
                          className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                            st.status === opt.key
                              ? opt.color
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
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
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={isSavingAttendance || attendanceList.length === 0}
                onClick={handleSaveAttendance}
                className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold disabled:opacity-50"
              >
                {isSavingAttendance ? "Đang lưu..." : "Lưu điểm danh"}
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
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classReport, setClassReport] = useState(null);
  const [savedReports, setSavedReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const loadReport = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [data, clsRes, repList] = await Promise.all([
        teacherService.getOverviewReport(),
        teacherService.getClasses({ limit: 50 }).catch(() => ({ classes: [] })),
        teacherService.getReports().catch(() => []),
      ]);
      setOverview(data);
      const clsList = Array.isArray(clsRes)
        ? clsRes
        : clsRes?.classes || clsRes?.data || [];
      setClasses(clsList);
      if (clsList.length > 0 && !selectedClassId) {
        setSelectedClassId(clsList[0].id);
      }
      setSavedReports(Array.isArray(repList) ? repList : repList?.data || []);
    } catch (err) {
      setErrorMsg(err.message || "Không thể tải báo cáo");
    } finally {
      setIsLoading(false);
    }
  }, [selectedClassId]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  useEffect(() => {
    if (!selectedClassId) {
      setClassReport(null);
      return;
    }
    teacherService
      .getClassReport(selectedClassId)
      .then((res) => setClassReport(res))
      .catch(() => setClassReport(null));
  }, [selectedClassId]);

  const handleCreateReport = async () => {
    setIsExporting(true);
    setErrorMsg(null);
    try {
      await teacherService.createReport({
        loaiBaoCao: "khoa hoc",
        boLoc: {
          generatedAt: new Date().toISOString(),
          classId: selectedClassId || null,
          overview,
        },
      });
      setSuccessMsg("Đã tạo và lưu báo cáo vào hệ thống!");
      const repList = await teacherService.getReports().catch(() => []);
      setSavedReports(Array.isArray(repList) ? repList : repList?.data || []);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Không thể tạo báo cáo");
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-60 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Báo Cáo & Thống Kê Giảng Dạy
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Trích xuất tình hình chuyên cần và kết quả đào tạo thực tế từ hệ
            thống
          </p>
        </div>
        <button
          onClick={handleCreateReport}
          disabled={isExporting}
          className="self-start sm:self-auto px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? "Đang tạo..." : "Lưu Báo Cáo"}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            onClick={() => setErrorMsg(null)}
            className="font-semibold underline ml-2"
          >
            Đóng
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{successMsg}</span>
          <button
            onClick={() => setSuccessMsg(null)}
            className="font-semibold underline ml-2"
          >
            Đóng
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <h4 className="font-semibold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Tỉ lệ chuyên cần
          </h4>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {Number(
              overview?.attendance?.attendanceRate ??
                overview?.avgAttendance ??
                0,
            ).toFixed(1)}
            %
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tỉ lệ điểm danh có mặt thực tế trên toàn bộ ca dạy.
          </p>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <h4 className="font-semibold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Tổng số học viên
          </h4>
          <p className="text-2xl sm:text-3xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">
            {overview?.students?.totalActive ?? overview?.totalStudents ?? 0}{" "}
            <span className="text-sm font-normal text-slate-500">học viên</span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tổng số học viên đang theo học hoặc đã mua khóa học của bạn.
          </p>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
          <h4 className="font-semibold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Tổng số lớp phụ trách
          </h4>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {overview?.classes?.total ?? overview?.totalClasses ?? 0}{" "}
            <span className="text-sm font-normal text-slate-500">lớp</span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Số lớp học đang được phân công giảng dạy.
          </p>
        </div>
      </div>

      {classes.length > 0 && (
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Hiệu suất chi tiết theo lớp
            </h3>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.tenLop || c.ten_lop}
                </option>
              ))}
            </select>
          </div>
          {classReport && (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-4 text-slate-600 dark:text-slate-300">
                <span>
                  Tổng bài tập:{" "}
                  <strong>
                    {classReport.assignments?.totalAssignments ?? 0}
                  </strong>
                </span>
                <span>
                  Lượt nộp:{" "}
                  <strong>
                    {classReport.assignments?.totalSubmissions ?? 0}
                  </strong>
                </span>
                <span>
                  Điểm TB lớp:{" "}
                  <strong>
                    {classReport.assignments?.classAvgScore ?? "—"}
                  </strong>
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="py-2 pr-3">Học viên</th>
                      <th className="py-2 pr-3">Điểm TB bài tập</th>
                      <th className="py-2">Chuyên cần</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(classReport.students || []).map((st) => (
                      <tr key={st.hocVienId}>
                        <td className="py-2 pr-3 font-medium text-slate-900 dark:text-white">
                          {st.hoTen}
                        </td>
                        <td className="py-2 pr-3">{st.diemTrungBinh ?? "—"}</td>
                        <td className="py-2">
                          {st.attendanceRate}% ({st.soBuoiCoMat}/
                          {st.tongBuoiDiemDanh})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Lịch sử báo cáo đã lưu ({savedReports.length})
        </h3>
        {savedReports.length === 0 ? (
          <p className="text-xs text-slate-500">
            Chưa có báo cáo nào được lưu.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {savedReports.map((rep) => (
              <div
                key={rep.id}
                className="py-2 flex items-center justify-between"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  Loại: {rep.loaiBaoCao}
                </span>
                <span className="text-slate-500">
                  {rep.ngayTao
                    ? new Date(rep.ngayTao).toLocaleString("vi-VN")
                    : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// --- 6b. Hỗ trợ Giảng viên ---
function TeacherSupportView() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("ky thuat");
  const [priority, setPriority] = useState("trung binh");
  const [content, setContent] = useState("");
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teacherService.getTickets();
      const rows = Array.isArray(res) ? res : res?.tickets || res?.data || [];
      setTickets(rows);
    } catch (e) {
      setErr(e.message || "Không thể tải danh sách yêu cầu hỗ trợ.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    setErr(null);
    try {
      await teacherService.createTicket({
        tieuDe: title.trim(),
        danhMuc: category,
        doUuTien: priority,
        noiDung: content.trim(),
      });
      setTitle("");
      setContent("");
      setOk("Đã gửi yêu cầu hỗ trợ đến ban quản trị!");
      await loadTickets();
      setTimeout(() => setOk(null), 3000);
    } catch (e2) {
      setErr(e2.message || "Không thể gửi yêu cầu hỗ trợ.");
    } finally {
      setSubmitting(false);
    }
  };

  const openDetail = async (ticketId) => {
    try {
      const res = await teacherService.getTicketDetail(ticketId);
      setSelectedTicket(res);
    } catch (e2) {
      setErr(e2.message || "Không thể tải chi tiết yêu cầu.");
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!selectedTicket?.id || !replyText.trim()) return;
    try {
      await teacherService.replyTicket(selectedTicket.id, replyText.trim());
      setReplyText("");
      await openDetail(selectedTicket.id);
      await loadTickets();
    } catch (e2) {
      setErr(e2.message || "Không thể gửi phản hồi.");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Hỗ Trợ Giảng Viên
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Gửi yêu cầu kỹ thuật hoặc đề xuất vận hành tới quản trị viên
        </p>
      </div>
      {err && (
        <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
          {err}
        </div>
      )}
      {ok && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-700 dark:text-emerald-300">
          {ok}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs"
      >
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Tạo yêu cầu hỗ trợ mới
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Tiêu đề yêu cầu..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="ky thuat">Kỹ thuật</option>
            <option value="khoa hoc">Khóa học</option>
            <option value="tai khoan">Tài khoản</option>
            <option value="khac">Khác</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="thap">Ưu tiên: Thấp</option>
            <option value="trung binh">Ưu tiên: Trung bình</option>
            <option value="cao">Ưu tiên: Cao</option>
          </select>
        </div>
        <textarea
          rows={3}
          placeholder="Mô tả chi tiết vấn đề..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold disabled:opacity-50"
        >
          {submitting ? "Đang gửi..." : "Gửi yêu cầu"}
        </button>
      </form>

      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Danh sách yêu cầu đã gửi ({tickets.length})
        </h3>
        {loading ? (
          <p className="text-slate-500">Đang tải...</p>
        ) : tickets.length === 0 ? (
          <p className="text-slate-500">Bạn chưa gửi yêu cầu hỗ trợ nào.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="py-2.5 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {t.tieuDe}
                  </p>
                  <p className="text-slate-500">
                    {t.danhMuc} • {t.trangThai} • {t.soPhanHoi || 0} phản hồi
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openDetail(t.id)}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold"
                >
                  Chi tiết
                </button>
              </div>
            ))}
          </div>
        )}
        {selectedTicket && (
          <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex justify-between items-center">
              <strong className="text-sm text-slate-900 dark:text-white">
                {selectedTicket.tieuDe}
              </strong>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-slate-500"
              >
                Đóng
              </button>
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {(selectedTicket.messages || []).map((m) => (
                <div
                  key={m.id}
                  className="p-2.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <strong>{m.hoTenNguoiGui}</strong>
                    <span>
                      {m.ngayGui
                        ? new Date(m.ngayGui).toLocaleString("vi-VN")
                        : ""}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-800 dark:text-slate-200">
                    {m.noiDung}
                  </p>
                </div>
              ))}
            </div>
            {selectedTicket.trangThai !== "da dong" && (
              <form onSubmit={handleReply} className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Nhập phản hồi..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-blue-700 text-white font-semibold"
                >
                  Gửi
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// --- 7. Trang Chỉnh Sửa Hồ Sơ Tài Khoản Toàn Diện ---
function UserProfileEditView({ role = "teacher" }) {
  const { user, updateUser } = useAuth();
  const portalSql = usePortalSql();
  const toast = useToastContext();
  const isTeacher = role === "teacher";
  const defaultData = isTeacher ? MOCK_DATA.teacher : null;
  const studentTargetFromSql = portalSql?.sqlOverview?.user?.target || "";
  const derivedStudentCode = user?.id
    ? `HV-${String(user.id).replace(/-/g, "").slice(0, 6).toUpperCase()}`
    : "Học viên";

  // State chỉnh sửa thông tin cá nhân
  const [profileForm, setProfileForm] = useState({
    name: user?.hoTen || (isTeacher ? defaultData.name : ""),
    email: user?.email || (isTeacher ? defaultData.email : ""),
    phone: user?.soDienThoai || portalSql?.sqlOverview?.user?.phone || "",
    title: isTeacher ? defaultData.title || "Giảng viên Chuyên gia TOEIC" : "",
    studentCode: derivedStudentCode,
    targetScore: studentTargetFromSql,
  });

  // State đổi mật khẩu
  const [pwdForm, setPwdForm] = useState({
    currentPwd: "",
    newPwd: "",
    confirmPwd: "",
  });
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState(false);

  // State lưu thông tin
  const [saveProfileToast, setSaveProfileToast] = useState(false);

  // Tab con trong trang Profile
  const [activeTab, setActiveTab] = useState("info"); // 'info' | 'security' | 'support'

  useEffect(() => {
    if (isTeacher) {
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
        .catch(() => {});
      return;
    }

    studentPortalService
      .getProfile()
      .then((res) => {
        const data = res?.data || res;
        if (data) {
          setProfileForm((prev) => ({
            ...prev,
            name: data.ho_ten || data.hoTen || prev.name,
            email: data.email || prev.email,
            phone: data.so_dien_thoai || data.soDienThoai || prev.phone,
            studentCode: data.id
              ? `HV-${String(data.id).replace(/-/g, "").slice(0, 6).toUpperCase()}`
              : prev.studentCode,
          }));
        }
      })
      .catch(() => {});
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
        const trimmedName = profileForm.name.trim();
        const trimmedPhone = profileForm.phone.trim();
        await studentPortalService.updateProfile({
          hoTen: trimmedName,
          soDienThoai: trimmedPhone,
        });
        updateUser({
          hoTen: trimmedName,
          soDienThoai: trimmedPhone,
        });
        await portalSql?.refreshSqlOverview?.();
      }
      setSaveProfileToast(true);
      setTimeout(() => setSaveProfileToast(false), 2500);
    } catch (err) {
      toast.error(err?.message || "Không thể cập nhật hồ sơ");
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPwdError("");
    if (!pwdForm.currentPwd) {
      setPwdError("Vui lòng nhập mật khẩu hiện tại.");
      return;
    }
    const minLen = isTeacher ? 8 : 6;
    if (pwdForm.newPwd.length < minLen) {
      setPwdError(`Mật khẩu mới phải có tối thiểu ${minLen} ký tự.`);
      return;
    }
    if (pwdForm.newPwd !== pwdForm.confirmPwd) {
      setPwdError("Mật khẩu xác nhận không khớp với mật khẩu mới.");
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
      setPwdError(err?.message || "Đổi mật khẩu thất bại.");
      return;
    }

    setPwdSuccess(true);
    setPwdForm({ currentPwd: "", newPwd: "", confirmPwd: "" });
    setTimeout(() => setPwdSuccess(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Tiêu đề & Chọn tab */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Hồ Sơ & Tài Khoản {isTeacher ? "Giảng Viên" : "Học Viên"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Quản lý thông tin cá nhân, cập nhật mục tiêu học tập và bảo mật mật
            khẩu
          </p>
        </div>

        {/* Thanh tab con */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg self-start sm:self-auto border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab("info")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === "info"
                ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Thông Tin Cá Nhân</span>
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === "security"
                ? "bg-white dark:bg-[#111827] text-blue-700 dark:text-blue-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Bảo Mật & Mật Khẩu</span>
          </button>
        </div>
      </div>

      {saveProfileToast && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Đã cập nhật thông tin hồ sơ tài khoản thành công!</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 1: THÔNG TIN CÁ NHÂN */}
      {/* ======================================================== */}
      {activeTab === "info" && (
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
          {/* Avatar & Header Profile */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="relative self-start sm:self-auto">
              <img
                src={
                  user?.anhDaiDien ||
                  (isTeacher
                    ? defaultData.avatar
                    : `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="%231d4ed8"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="44" font-weight="bold">${encodeURIComponent((profileForm.name || user?.hoTen || "HV").trim().slice(0, 2).toUpperCase())}</text></svg>`)
                }
                alt="Avatar"
                className="w-18 h-18 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
              />
              <button
                type="button"
                onClick={() => toast.info("Chức năng tải ảnh đại diện mới")}
                className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-lg bg-blue-700 text-white border border-white dark:border-slate-900 hover:bg-blue-800 transition-colors"
                title="Đổi ảnh đại diện"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {profileForm.name || "Học viên"}
                </h3>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  •{" "}
                  {isTeacher
                    ? "Giảng Viên"
                    : `Mã HV: ${profileForm.studentCode}`}
                </span>
              </div>
              <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                {isTeacher
                  ? profileForm.title
                  : `Mục tiêu điểm số: ${profileForm.targetScore || "Chưa đặt mục tiêu"}`}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {profileForm.email}
              </p>
            </div>
          </div>

          {/* Form chỉnh sửa chi tiết */}
          <form onSubmit={handleSaveProfile} className="space-y-5 text-xs">
            <h4 className="font-semibold text-xs uppercase text-slate-500 dark:text-slate-400 tracking-wider">
              Thông tin liên hệ & cá nhân
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Họ và tên (*)
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Địa chỉ Email
                </label>
                <input
                  type="email"
                  disabled
                  title="Email đăng nhập được dùng để định danh tài khoản"
                  value={profileForm.email}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/60 text-slate-500 font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  placeholder="Nhập số điện thoại liên hệ..."
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {isTeacher
                ? "."
                : `Mã học viên: ${profileForm.studentCode}${profileForm.targetScore ? ` • Mục tiêu lớp hiện tại: ${profileForm.targetScore}` : ""}`}
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center gap-2 transition-colors"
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
      {activeTab === "security" && (
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 max-w-lg space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Thiết Lập Mật Khẩu Mới
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Để bảo vệ an toàn tài khoản, mật khẩu cần có tối thiểu{" "}
              {isTeacher ? 8 : 6} ký tự
            </p>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Mật khẩu hiện tại (*)
              </label>
              <input
                type="password"
                required
                placeholder="Nhập mật khẩu hiện tại của bạn"
                value={pwdForm.currentPwd}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, currentPwd: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Mật khẩu mới (*)
              </label>
              <input
                type="password"
                required
                placeholder={`Tối thiểu ${isTeacher ? 8 : 6} ký tự`}
                value={pwdForm.newPwd}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, newPwd: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Xác nhận mật khẩu mới (*)
              </label>
              <input
                type="password"
                required
                placeholder="Nhập lại mật khẩu mới"
                value={pwdForm.confirmPwd}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, confirmPwd: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>

            {pwdError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pwdError}</span>
              </div>
            )}

            {pwdSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-medium flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>
                  Đổi mật khẩu thành công! Hãy ghi nhớ mật khẩu mới của bạn.
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center justify-center gap-2 transition-colors"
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
  setPracticeTab,
}) {
  switch (currentTab) {
    case "learning":
      return (
        <StudentLearningDashboardView
          activeTab={homeTab}
          setActiveTab={setHomeTab}
          setTab={setTab}
        />
      );
    case "commerce":
      return (
        <StudentCommerceView
          activeTab={commerceTab}
          setActiveTab={setCommerceTab}
          setTab={setTab}
        />
      );
    case "practice":
      return (
        <StudentLearningPracticeView
          activeTab={practiceTab}
          setActiveTab={setPracticeTab}
        />
      );
    case "certificates":
      return <StudentCertificatesView />;
    case "profile":
      return <UserProfileEditView role="student" />;
    default:
      return (
        <StudentLearningDashboardView
          activeTab={homeTab}
          setActiveTab={setHomeTab}
          setTab={setTab}
        />
      );
  }
}

function StudentLearningDashboardView({ activeTab, setActiveTab, setTab }) {
  return (
    <div className="space-y-5">
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "overview"
              ? "bg-white text-blue-700 shadow-xs dark:bg-[#111827] dark:text-blue-400"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Tổng quan học tập</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("schedule")}
          className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "schedule"
              ? "bg-white text-blue-700 shadow-xs dark:bg-[#111827] dark:text-blue-400"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Lịch học & điểm danh</span>
        </button>
      </div>
      {activeTab === "schedule" ? (
        <StudentScheduleView />
      ) : (
        <StudentMyLearningView setTab={setTab} />
      )}
    </div>
  );
}

function StudentCommerceView({ activeTab, setActiveTab, setTab }) {
  return (
    <div className="space-y-5">
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setActiveTab("checkout")}
          className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "checkout"
              ? "bg-white text-blue-700 shadow-xs dark:bg-[#111827] dark:text-blue-400"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Giỏ hàng & thanh toán</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "history"
              ? "bg-white text-blue-700 shadow-xs dark:bg-[#111827] dark:text-blue-400"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Lịch sử giao dịch</span>
        </button>
      </div>
      {activeTab === "history" ? (
        <StudentHistorySupportView setTab={setTab} />
      ) : (
        <StudentCheckoutView setTab={setTab} />
      )}
    </div>
  );
}

function StudentLearningPracticeView({ activeTab, setActiveTab }) {
  return (
    <div className="space-y-5">
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setActiveTab("player")}
          className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "player"
              ? "bg-white text-blue-700 shadow-xs dark:bg-[#111827] dark:text-blue-400"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          <span>Trình phát bài học</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("exam")}
          className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "exam"
              ? "bg-white text-blue-700 shadow-xs dark:bg-[#111827] dark:text-blue-400"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Phòng thi ETS</span>
        </button>
      </div>
      {activeTab === "exam" ? (
        <StudentExamQuizView />
      ) : (
        <StudentCoursePlayerView />
      )}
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
    name: sqlData?.user?.name || user?.hoTen || "Học viên",
    target:
      sqlData?.user?.target ||
      (sqlData?.enrolledCourses?.length > 0 ? "TOEIC Mục tiêu" : null),
    enrolledCourses: sqlData?.enrolledCourses || [],
    enrolledClasses: sqlData?.enrolledClasses || [],
    assignments: sqlData?.assignments || [],
  };
  const avgProgress =
    student.enrolledCourses.length > 0
      ? Math.round(
          student.enrolledCourses.reduce(
            (sum, c) => sum + Number(c.progress || 0),
            0,
          ) / student.enrolledCourses.length,
        )
      : 0;

  const handleSubmitAssignment = async (assignmentId) => {
    const fileUrl = String(submissionInputs[assignmentId] || "").trim();
    if (!fileUrl) {
      toast?.error?.("Vui lòng nhập đường dẫn hoặc nội dung bài nộp");
      return;
    }
    try {
      setSubmittingId(assignmentId);
      await studentPortalService.submitAssignment(assignmentId, fileUrl);
      toast?.success?.("Nộp bài tập thành công!");
      await portalSql?.refreshSqlOverview?.();
    } catch (error) {
      toast?.error?.(error?.message || "Không thể nộp bài tập");
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header tổng quan học tập */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Không Gian Học Tập Cá Nhân
            </p>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Chào mừng trở lại, {user?.hoTen || student.name}
            </h2>

            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed max-w-xl">
              {student.enrolledCourses.length > 0 ? (
                <>
                  Mục tiêu hiện tại:{" "}
                  <strong className="font-semibold text-slate-900 dark:text-white">
                    {student.target || "Đang học"}
                  </strong>
                  . Bạn đã hoàn thành{" "}
                  <strong className="font-semibold text-blue-700 dark:text-blue-400">
                    {avgProgress}% lộ trình
                  </strong>{" "}
                  trung bình các khóa học đã đăng ký.
                </>
              ) : (
                "Bạn chưa đăng ký khóa học nào. Hãy khám phá Cửa hàng để chọn lộ trình TOEIC phù hợp và bắt đầu học ngay hôm nay."
              )}
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1.5">
              {student.enrolledCourses.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setTab("player")}
                  className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Tiếp tục học bài gần nhất</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/store")}
                  className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <span>Khám phá khóa học tại Cửa hàng</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setTab("exam")}
                className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <span>Làm bài thi thử ETS</span>
              </button>
            </div>
          </div>

          {/* Tóm tắt tiến độ trung bình */}
          <div className="lg:border-l lg:border-slate-200 lg:dark:border-slate-800 lg:pl-6 flex items-center gap-4 shrink-0 lg:min-w-[260px]">
            <div className="space-y-2 w-full">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Tiến độ lộ trình
                </span>
                <span className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {avgProgress}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-300"
                  style={{ width: `${avgProgress}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {student.target ||
                  (student.enrolledCourses.length > 0
                    ? `${student.enrolledCourses.length} khóa học đã mở khóa`
                    : "Chưa đăng ký khóa học")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Khóa học đã đăng ký */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Khóa học đã đăng ký ({student.enrolledCourses.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chọn khóa học để tiếp tục xem bài giảng và tài liệu
            </p>
          </div>
        </div>

        {student.enrolledCourses.length === 0 ? (
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Bạn chưa đăng ký khóa học nào
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hãy chọn khóa học phù hợp tại Cửa hàng để bắt đầu lộ trình luyện
              thi của bạn.
            </p>
            <button
              type="button"
              onClick={() => navigate("/store")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
            >
              Khám phá khóa học tại Cửa hàng
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {student.enrolledCourses.map((crs) => (
              <div
                key={crs.id}
                onClick={() => {
                  portalSql?.setSelectedCourseId?.(crs.id);
                  setTab("player");
                }}
                className="group cursor-pointer bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-blue-700/60 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="h-40 sm:h-44 overflow-hidden bg-slate-100 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-800">
                    <img
                      src={crs.banner}
                      alt={crs.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 space-y-3.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                        <span className="truncate">
                          {crs.teacher || "Giảng viên TOEIC Master"}
                        </span>
                        <span className="shrink-0 font-medium text-emerald-700 dark:text-emerald-400">
                          {crs.completedLessons}/{crs.totalLessons} bài
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                        {crs.title}
                      </h4>
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {crs.lastAccessed ? (
                          <>
                            Gần nhất:{" "}
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              {crs.lastAccessed}
                            </span>
                          </>
                        ) : (
                          "Nội dung bài học đang được cập nhật"
                        )}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">
                          Tiến độ khóa học
                        </span>
                        <span className="text-blue-700 dark:text-blue-400 font-semibold tabular-nums">
                          {crs.progress}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-700 h-full rounded-full transition-all duration-300"
                          style={{ width: `${crs.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      portalSql?.setSelectedCourseId?.(crs.id);
                      setTab("player");
                    }}
                    className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Vào học ngay</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lớp học trực tiếp đang tham gia */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Lớp học trực tiếp đang tham gia
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Theo dõi lịch học cố định và tình trạng chuyên cần trên lớp
            </p>
          </div>
        </div>

        <div>
          {student.enrolledClasses.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Bạn chưa tham gia lớp học trực tiếp nào.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {student.enrolledClasses.map((cls) => (
                <div
                  key={cls.id}
                  onClick={() => setTab("schedule")}
                  className="py-4 first:pt-0 last:pb-0 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                        Đang theo học
                      </span>
                      {cls.attendanceRate != null && (
                        <span className="font-medium text-slate-600 dark:text-slate-400">
                          • Chuyên cần:{" "}
                          <strong className="text-slate-900 dark:text-white">
                            {cls.attendanceRate}%
                          </strong>
                        </span>
                      )}
                    </div>

                    <h5 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
                      {cls.name}
                    </h5>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      {cls.teacher && (
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            GV:{" "}
                            <strong className="text-slate-800 dark:text-slate-200 font-medium">
                              {cls.teacher}
                            </strong>
                          </span>
                        </span>
                      )}
                      {cls.schedule && (
                        <>
                          {cls.teacher && <span>•</span>}
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{cls.schedule}</span>
                          </span>
                        </>
                      )}
                      {cls.room && (
                        <>
                          {(cls.teacher || cls.schedule) && <span>•</span>}
                          <span className="font-medium text-blue-700 dark:text-blue-400">
                            {cls.room}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTab("schedule");
                    }}
                    className="self-start sm:self-auto px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Xem thời khóa biểu</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bài tập được giao từ giảng viên (SQL Server dbo.bai_tap & dbo.bai_tap_nop) */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Bài tập được giao
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Danh sách bài tập từ giảng viên các lớp bạn đang theo học
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 self-start sm:self-auto">
            {student.assignments.length} bài tập
          </span>
        </div>

        {student.assignments.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Chưa có bài tập nào được giao cho lớp của bạn.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {student.assignments.map((bt) => {
              const isSubmitted = Boolean(bt.submissionId);
              const inputVal =
                submissionInputs[bt.id] !== undefined
                  ? submissionInputs[bt.id]
                  : bt.submittedFile || "";
              return (
                <div
                  key={bt.id}
                  className="py-4 first:pt-0 last:pb-0 space-y-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1 text-xs">
                      <span className="font-semibold text-blue-700 dark:text-blue-400">
                        {bt.className}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">
                        •
                      </span>
                      {isSubmitted ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium">
                          Đã nộp {bt.submittedAt ? `(${bt.submittedAt})` : ""}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[11px] font-medium">
                          Chưa nộp
                        </span>
                      )}
                      {bt.score !== null && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-semibold">
                          Điểm: {bt.score}
                        </span>
                      )}
                    </div>
                    <h4 className="font-semibold text-slate-900 dark:text-white text-sm">
                      {bt.title}
                    </h4>
                    {bt.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 whitespace-pre-line">
                        {bt.description}
                      </p>
                    )}
                    {bt.dueDate && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Hạn nộp:{" "}
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {bt.dueDate}
                        </span>
                      </p>
                    )}
                    {bt.feedback && (
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-2 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-lg border border-emerald-200/70 dark:border-emerald-900">
                        Nhận xét của giảng viên: {bt.feedback}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={inputVal}
                      onChange={(e) =>
                        setSubmissionInputs((prev) => ({
                          ...prev,
                          [bt.id]: e.target.value,
                        }))
                      }
                      placeholder="Nhập link bài làm (Google Drive, Docs...) hoặc nội dung trả lời"
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                    />
                    <button
                      type="button"
                      disabled={submittingId === bt.id}
                      onClick={() => handleSubmitAssignment(bt.id)}
                      className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      {submittingId === bt.id
                        ? "Đang nộp..."
                        : isSubmitted
                          ? "Nộp lại"
                          : "Nộp bài"}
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
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdInvoiceCode, setCreatedInvoiceCode] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [qrOrders, setQrOrders] = useState([]);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const handledPaymentReturnRef = useRef("");
  const refreshSqlOverview = portalSql?.refreshSqlOverview;

  const enrolledCourses = portalSql?.sqlOverview?.enrolledCourses || [];
  const availableCourses = storeCourses.filter(
    (course) =>
      !enrolledCourses.some(
        (enrolled) =>
          String(enrolled.id).toLowerCase() === String(course.id).toLowerCase(),
      ),
  );
  const purchasableCourse =
    availableCourses.find(
      (course) =>
        String(course.id).toLowerCase() ===
        String(selectedCourseId).toLowerCase(),
    ) ||
    availableCourses[0] ||
    null;
  const originalTotal = Number(purchasableCourse?.price || 0);
  const finalTotal = Math.max(0, originalTotal - discountAmount);

  useEffect(() => {
    let isActive = true;
    studentPortalService
      .getStoreCourses()
      .then((res) => {
        if (isActive && res?.success && Array.isArray(res.data))
          setStoreCourses(res.data);
      })
      .catch(() => {});
    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search || "");
    const paymentState = params.get("payment");
    const orderIdParam = params.get("orderId");
    if (!paymentState) return;
    const returnKey = `${paymentState}:${orderIdParam || ""}`;
    if (handledPaymentReturnRef.current === returnKey) return;

    if (paymentState === "cancel") {
      handledPaymentReturnRef.current = returnKey;
      toast.info("Bạn đã hủy giao dịch thanh toán.");
      navigate("/hoc-vien", { replace: true });
      return;
    }
    if (paymentState === "error") {
      handledPaymentReturnRef.current = returnKey;
      toast.error("Thanh toán chưa thành công. Vui lòng thử lại.");
      navigate("/hoc-vien", { replace: true });
      return;
    }
    if (paymentState === "success" && orderIdParam) {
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
            toast.success(
              `Thanh toán thành công! Đã mở khóa "${data.courseTitle || "khóa học"}".`,
            );
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active) navigate("/hoc-vien", { replace: true });
        });
      return () => {
        active = false;
      };
    }
  }, [location.search, navigate, refreshSqlOverview, toast]);

  const handleApplyCoupon = async () => {
    if (!purchasableCourse?.id) {
      toast.warning("Vui lòng chọn khóa học cần thanh toán");
      return;
    }
    if (!couponCode.trim()) {
      toast.warning("Vui lòng nhập mã giảm giá");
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
          toast.warning(
            "Mã giảm giá này làm số tiền thanh toán về 0đ, chưa hỗ trợ qua QR.",
          );
          return;
        }
        const disc = Number(res.data.discountAmount ?? 0);
        setDiscountAmount(disc);
        setCouponApplied(true);
        toast.success(
          `Đã áp dụng mã giảm giá ${disc.toLocaleString("vi-VN")}đ!`,
        );
        return;
      }
      throw new Error("Mã giảm giá không hợp lệ hoặc đã hết hạn");
    } catch (err) {
      setDiscountAmount(0);
      setCouponApplied(false);
      toast.error(err.message || "Mã giảm giá không hợp lệ");
    }
  };

  const handleCheckoutNow = async () => {
    if (isSubmittingOrder || !purchasableCourse?.id) return;
    setIsSubmittingOrder(true);
    try {
      const res = await studentPortalService.initQRPayment({
        courseId: purchasableCourse.id,
        couponCode: couponApplied ? couponCode.trim() : null,
        paymentMethod: "BANK",
        returnPath: "/hoc-vien",
      });
      const orderObj = res?.data?.order;
      if (!res?.success || !orderObj || orderObj.status !== "pending") {
        throw new Error("Máy chủ chưa xác nhận trạng thái đơn hàng.");
      }
      setCreatedInvoiceCode(
        orderObj.transferContent ||
          orderObj.orderCode ||
          String(orderObj.orderId),
      );
      setQrOrders([orderObj]);
      setIsQrModalOpen(true);
      toast.info(
        "Vui lòng quét mã QR và giữ đúng nội dung chuyển khoản để hệ thống tự động mở khóa học.",
      );
      setIsSuccess(true);
    } catch (err) {
      toast.error(err.message || "Không thể tạo đơn hàng. Vui lòng thử lại.");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Giỏ Hàng & Thanh Toán
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Kiểm tra thông tin khóa học, áp dụng mã ưu đãi và thanh toán qua mã QR
          ngân hàng
        </p>
      </div>

      {isSuccess ? (
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-amber-200 dark:border-amber-900 p-8 sm:p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center justify-center mx-auto">
            <CheckCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Đơn Hàng Đang Chờ Thanh Toán
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Mã nội dung chuyển khoản{" "}
            <strong className="text-slate-900 dark:text-white font-mono">
              {createdInvoiceCode}
            </strong>{" "}
            đã được tạo. Khóa học sẽ tự động mở khóa ngay sau khi bạn chuyển
            khoản thành công.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            {qrOrders.length > 0 && (
              <button
                onClick={() => setIsQrModalOpen(true)}
                className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2"
              >
                <span>Mở Mã QR Thanh Toán</span>
              </button>
            )}
            <button
              onClick={() => setIsSuccess(false)}
              className="px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
              <span>Đóng</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 space-y-4">
            {/* Thẻ khóa học đăng ký */}
            <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                  Khóa học đăng ký
                </h4>
                <span className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  {availableCourses.length > 0
                    ? `${availableCourses.length} khóa khả dụng`
                    : "Đã sở hữu toàn bộ"}
                </span>
              </div>

              {availableCourses.length > 1 && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Chọn khóa học muốn đăng ký
                  </label>
                  <select
                    value={purchasableCourse?.id || ""}
                    onChange={(e) => {
                      setSelectedCourseId(e.target.value);
                      setCouponApplied(false);
                      setDiscountAmount(0);
                    }}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  >
                    {availableCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title} —{" "}
                        {Number(course.price || 0).toLocaleString("vi-VN")} đ
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="py-3 border-y border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {purchasableCourse?.title ||
                        "Không có khóa học mới để đăng ký"}
                    </h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {purchasableCourse?.teacher ||
                        (availableCourses.length === 0
                          ? "Bạn đã sở hữu toàn bộ khóa học hiện có"
                          : "Giảng viên TOEIC Master")}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white shrink-0 tabular-nums">
                  {originalTotal.toLocaleString("vi-VN")} đ
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Mã ưu đãi học phí
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    placeholder="Nhập mã giảm giá (VD: TOEIC20, GIAM300K)"
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      setCouponApplied(false);
                      setDiscountAmount(0);
                    }}
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-semibold uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Áp dụng
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tóm tắt thanh toán */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 h-fit">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white pb-2.5 border-b border-slate-100 dark:border-slate-800">
              Tóm tắt đơn hàng
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Học phí gốc</span>
                <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                  {originalTotal.toLocaleString("vi-VN")} đ
                </span>
              </div>
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-medium">
                <span>Ưu đãi mã giảm giá</span>
                <span className="tabular-nums">
                  -{discountAmount.toLocaleString("vi-VN")} đ
                </span>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-baseline">
                <span className="font-semibold text-xs text-slate-900 dark:text-white">
                  Tổng thanh toán
                </span>
                <span className="font-bold text-lg text-blue-700 dark:text-blue-400 tabular-nums">
                  {finalTotal.toLocaleString("vi-VN")} đ
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckoutNow}
              disabled={isSubmittingOrder || !purchasableCourse}
              className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 disabled:cursor-wait text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>
                {isSubmittingOrder
                  ? "Đang tạo mã QR…"
                  : "Thanh Toán Qua QR Ngân Hàng"}
              </span>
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
              String(o.orderId).toLowerCase() ===
              String(paidData.orderId).toLowerCase()
                ? {
                    ...o,
                    status: "paid",
                    paid: true,
                    unlocked: true,
                    transactionCode: paidData.transactionCode,
                  }
                : o,
            ),
          );
          await portalSql?.refreshSqlOverview?.();
        }}
        onGoToLearning={() => {
          setIsQrModalOpen(false);
          setIsSuccess(false);
          setTab?.("mylearning");
        }}
      />
    </div>
  );
}

// --- 4. Trình phát Bài học (Đọc chương & bài học từ dbo.chuong_khoa_hoc & dbo.noi_dung_khoa_hoc trong SQL Server) ---
function getYoutubeEmbedUrl(rawUrl) {
  const url = String(rawUrl || "").trim();
  if (!url) return null;
  if (/youtube\.com\/embed\//i.test(url)) return url;
  const watchMatch = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{6,})/i,
  );
  if (watchMatch?.[1]) {
    return `https://www.youtube.com/embed/${watchMatch[1]}`;
  }
  return null;
}

function StudentCoursePlayerView() {
  const portalSql = usePortalSql();
  const toast = useToastContext();
  const enrolledCourses = portalSql?.sqlOverview?.enrolledCourses || [];
  const sqlChapters = portalSql?.sqlOverview?.curriculumChapters || [];
  const selectedCourseId = portalSql?.selectedCourseId || "";
  const setSelectedCourseId = portalSql?.setSelectedCourseId;
  const activeCourseId = enrolledCourses.some(
    (c) =>
      String(c.id).toLowerCase() === String(selectedCourseId).toLowerCase(),
  )
    ? selectedCourseId
    : enrolledCourses[0]?.id || "";
  const activeCourse =
    enrolledCourses.find(
      (c) =>
        String(c.id).toLowerCase() === String(activeCourseId).toLowerCase(),
    ) || enrolledCourses[0];

  const chapters = activeCourseId
    ? sqlChapters.filter(
        (ch) =>
          String(ch.courseId).toLowerCase() ===
          String(activeCourseId).toLowerCase(),
      )
    : sqlChapters;
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLessonId, setCurrentLessonId] = useState("");
  const [currentLesson, setCurrentLesson] = useState("");
  const [togglingComplete, setTogglingComplete] = useState(false);
  const [lessonNotes, setLessonNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [noteTimestamp, setNoteTimestamp] = useState("00:00");
  const [savingNote, setSavingNote] = useState(false);

  const allLessons = chapters.flatMap((c) => c.lessons || []);
  const activeLessonObj =
    allLessons.find((l) => String(l.id) === String(currentLessonId)) ||
    allLessons.find((l) => l.title === currentLesson) ||
    allLessons[0] ||
    null;

  useEffect(() => {
    if (allLessons.length === 0) {
      setCurrentLessonId("");
      setCurrentLesson("");
      return;
    }
    const stillExists = allLessons.some(
      (l) => String(l.id) === String(currentLessonId),
    );
    if (!stillExists) {
      setCurrentLessonId(allLessons[0].id);
      setCurrentLesson(allLessons[0].title);
    }
  }, [activeCourseId, chapters.length, allLessons.length]);

  const loadLessonNotes = useCallback(async () => {
    if (!activeCourseId || !activeLessonObj?.id) {
      setLessonNotes([]);
      return;
    }
    try {
      setLoadingNotes(true);
      const res = await studentPortalService.getLessonNotes(
        activeCourseId,
        activeLessonObj.id,
      );
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setLessonNotes(list);
    } catch {
      setLessonNotes([]);
    } finally {
      setLoadingNotes(false);
    }
  }, [activeCourseId, activeLessonObj?.id]);

  useEffect(() => {
    loadLessonNotes();
  }, [loadLessonNotes]);

  const handleToggleLessonComplete = async () => {
    if (!activeCourseId || !activeLessonObj?.id || togglingComplete) return;
    setTogglingComplete(true);
    try {
      if (activeLessonObj.completed) {
        await studentPortalService.uncompleteLesson(
          activeCourseId,
          activeLessonObj.id,
        );
        toast?.info?.("Đã bỏ đánh dấu hoàn thành bài học.");
      } else {
        await studentPortalService.completeLesson(
          activeCourseId,
          activeLessonObj.id,
        );
        toast?.success?.("Đã hoàn thành bài học!");
      }
      await portalSql?.refreshSqlOverview?.();
    } catch (err) {
      toast?.error?.(err?.message || "Không thể cập nhật tiến độ bài học");
    } finally {
      setTogglingComplete(false);
    }
  };

  const handleAddLessonNote = async (e) => {
    e.preventDefault();
    if (
      !activeCourseId ||
      !activeLessonObj?.id ||
      !noteInput.trim() ||
      savingNote
    )
      return;
    setSavingNote(true);
    try {
      await studentPortalService.addLessonNote(
        activeCourseId,
        activeLessonObj.id,
        {
          noiDung: noteInput.trim(),
          mocThoiGian: noteTimestamp.trim() || "00:00",
        },
      );
      setNoteInput("");
      toast?.success?.("Đã lưu ghi chú cá nhân.");
      await loadLessonNotes();
    } catch (err) {
      toast?.error?.(err?.message || "Không thể lưu ghi chú.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteLessonNote = async (noteId) => {
    if (!activeCourseId || !activeLessonObj?.id || !noteId) return;
    try {
      await studentPortalService.deleteLessonNote(
        activeCourseId,
        activeLessonObj.id,
        noteId,
      );
      await loadLessonNotes();
      toast?.info?.("Đã xóa ghi chú.");
    } catch (err) {
      toast?.error?.(err?.message || "Không thể xóa ghi chú.");
    }
  };

  if (enrolledCourses.length === 0) {
    return (
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
        <p className="text-base font-bold text-slate-900 dark:text-white">
          Bạn chưa đăng ký khóa học nào
        </p>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Hãy chọn và thanh toán khóa học tại Cửa hàng để mở khóa bài giảng và
          tài liệu.
        </p>
        <a
          href="/store"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors"
        >
          Khám phá khóa học tại Cửa hàng
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
            <BookOpen className="w-3.5 h-3.5" />
            {enrolledCourses.length > 1 ? (
              <select
                value={activeCourseId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedCourseId?.(nextId);
                  const nextChapters = sqlChapters.filter(
                    (ch) =>
                      String(ch.courseId).toLowerCase() ===
                      String(nextId).toLowerCase(),
                  );
                  if (nextChapters[0]?.lessons?.[0]) {
                    setCurrentLessonId(nextChapters[0].lessons[0].id);
                    setCurrentLesson(nextChapters[0].lessons[0].title);
                  }
                }}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300 focus:outline-none"
              >
                {enrolledCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            ) : (
              <span>{activeCourse?.title || ""}</span>
            )}
          </div>
          <h2 className="text-sm sm:text-lg font-bold text-slate-900 dark:text-white line-clamp-1">
            {activeLessonObj?.title ||
              activeCourse?.title ||
              "Nội dung khóa học"}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {activeLessonObj?.id && (
            <button
              type="button"
              disabled={togglingComplete}
              onClick={handleToggleLessonComplete}
              className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                activeLessonObj.completed
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-blue-700 text-white hover:bg-blue-800"
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>
                {togglingComplete
                  ? "Đang lưu..."
                  : activeLessonObj.completed
                    ? "Đã hoàn thành"
                    : "Đánh dấu hoàn thành"}
              </span>
            </button>
          )}
          <span className="text-xs px-2.5 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold tabular-nums">
            Tiến độ: {activeCourse?.progress ?? 0}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          {/* Video Container 16:9 */}
          <div className="bg-slate-950 rounded-xl overflow-hidden aspect-video max-h-[360px] sm:max-h-[400px] lg:max-h-[430px] w-full relative flex items-center justify-center border border-slate-800">
            {(() => {
              if (activeLessonObj?.videoUrl) {
                const ytEmbedUrl = getYoutubeEmbedUrl(activeLessonObj.videoUrl);
                if (ytEmbedUrl) {
                  return (
                    <iframe
                      key={`${activeLessonObj.id}_${ytEmbedUrl}`}
                      title={activeLessonObj.title || "Bài giảng video"}
                      src={ytEmbedUrl}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  );
                }
                return (
                  <video
                    key={`${activeLessonObj.id}_${activeLessonObj.videoUrl}`}
                    controls
                    className="w-full h-full object-contain bg-black"
                    src={resolveBackendAssetUrl(activeLessonObj.videoUrl)}
                  />
                );
              }
              if (allLessons.length === 0) {
                return (
                  <div className="text-center text-white space-y-2 p-6">
                    <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
                    <p className="text-sm font-semibold text-white">
                      Khóa học chưa có video bài giảng
                    </p>
                    <p className="text-xs text-slate-400">
                      Nội dung chương trình cho khóa học này đang được giảng
                      viên cập nhật.
                    </p>
                  </div>
                );
              }
              return (
                <div className="text-center text-white space-y-3 p-4">
                  <button
                    type="button"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-700 hover:bg-blue-600 text-white flex items-center justify-center mx-auto transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6" />
                    ) : (
                      <Play className="w-6 h-6 ml-0.5 fill-white" />
                    )}
                  </button>
                  <p className="text-xs sm:text-sm font-medium text-slate-300">
                    {activeLessonObj?.contentType === "bai doc"
                      ? "Bài đọc hiểu / Tài liệu văn bản (xem nội dung bên dưới)"
                      : isPlaying
                        ? "Đang phát bài giảng..."
                        : "Bài giảng này chưa có liên kết video trực tiếp"}
                  </p>
                </div>
              );
            })()}
          </div>

          {activeLessonObj?.contentText && (
            <div className="p-4 sm:p-5 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Nội dung bài học
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {activeLessonObj.contentText}
              </p>
            </div>
          )}

          {/* Tài liệu đính kèm bài giảng (chỉ hiện khi bài học có tài liệu thật) */}
          {activeLessonObj?.attachment && (
            <div className="p-4 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white truncate">
                    {activeLessonObj.attachment}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tài liệu đính kèm bài giảng
                  </p>
                </div>
              </div>
              {/^(https?:\/\/|\/uploads\/)/i.test(
                activeLessonObj.attachment,
              ) ? (
                <a
                  href={resolveBackendAssetUrl(activeLessonObj.attachment)}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải / Mở tài liệu</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    toast?.info?.(
                      `Tài liệu đính kèm: ${activeLessonObj.attachment}`,
                    )
                  }
                  className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Xem tên file</span>
                </button>
              )}
            </div>
          )}

          {/* Ghi chú cá nhân bài học (dbo.ghi_chu_bai_hoc) */}
          {activeLessonObj?.id && (
            <div className="p-4 sm:p-5 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white">
                  Ghi chú cá nhân của bạn ({lessonNotes.length})
                </h4>
              </div>
              <form
                onSubmit={handleAddLessonNote}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={noteTimestamp}
                  onChange={(e) => setNoteTimestamp(e.target.value)}
                  placeholder="00:00"
                  maxLength={20}
                  className="w-full sm:w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                />
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Thêm ghi chú kiến thức quan trọng tại bài học này..."
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={savingNote || !noteInput.trim()}
                  className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold shrink-0"
                >
                  {savingNote ? "Đang lưu..." : "Lưu ghi chú"}
                </button>
              </form>
              {loadingNotes ? (
                <p className="text-xs text-slate-500">Đang tải ghi chú...</p>
              ) : lessonNotes.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Chưa có ghi chú nào cho bài học này.
                </p>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {lessonNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <span className="inline-block font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                          {note.timestamp || "00:00"}
                        </span>
                        <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                          {note.content}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteLessonNote(note.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 shrink-0"
                        title="Xóa ghi chú"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Playlist */}
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
              Nội dung bài học
            </h4>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {chapters.length} chương
            </span>
          </div>

          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {chapters.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
                Khóa học này chưa có chương bài giảng nào được xuất bản.
              </div>
            ) : (
              chapters.map((chap) => (
                <div key={chap.id} className="space-y-1.5">
                  <h5 className="font-semibold text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    {chap.title}
                  </h5>
                  <div className="space-y-1">
                    {chap.lessons.map((les) => {
                      const isCurrent = activeLessonObj
                        ? String(activeLessonObj.id) === String(les.id)
                        : false;
                      return (
                        <div
                          key={les.id}
                          onClick={() => {
                            setCurrentLessonId(les.id);
                            setCurrentLesson(les.title);
                          }}
                          className={`p-2.5 rounded-lg border cursor-pointer flex items-center justify-between gap-2.5 text-xs transition-colors ${
                            isCurrent
                              ? "border-blue-700 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold"
                              : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {les.completed ? (
                              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : isCurrent ? (
                              <Play className="w-4 h-4 text-blue-700 fill-blue-700 shrink-0" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
                            )}
                            <span className="truncate">{les.title}</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 shrink-0">
                            {les.duration}
                          </span>
                        </div>
                      );
                    })}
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

// --- 5. Phòng thi & Làm bài (Exam / Quiz có sticky timer trên mobile) ---
function StudentExamQuizView() {
  const toast = useToastContext();
  const [modeTab, setModeTab] = useState("ets"); // 'ets' | 'quiz' | 'scores'
  const [examStatus, setExamStatus] = useState("in_progress");
  const [timeLeft, setTimeLeft] = useState(7200);
  const [etsTest, setEtsTest] = useState(null);
  const [loadingTest, setLoadingTest] = useState(true);
  const [submittingTest, setSubmittingTest] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [examResult, setExamResult] = useState(null);
  const autoSubmittedRef = useRef(false);

  // Quiz state
  const [quizzes, setQuizzes] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizResult, setQuizResult] = useState(null);

  // Scores history state
  const [quizScores, setQuizScores] = useState([]);
  const [examScores, setExamScores] = useState([]);
  const [loadingScores, setLoadingScores] = useState(false);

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
          autoSubmittedRef.current = false;
        }
      } catch (err) {
        toast?.error?.(err?.message || "Không thể tải đề thi thử lúc này");
      } finally {
        if (mounted) setLoadingTest(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const loadQuizzes = useCallback(async () => {
    try {
      setLoadingQuizzes(true);
      const res = await studentPortalService.getAvailableQuizzes();
      const rows = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setQuizzes(rows);
    } catch {
      setQuizzes([]);
    } finally {
      setLoadingQuizzes(false);
    }
  }, []);

  const loadScores = useCallback(async () => {
    try {
      setLoadingScores(true);
      const [qRes, eRes] = await Promise.all([
        studentPortalService.getMyScores(),
        studentPortalService.getMyExamScores(),
      ]);
      setQuizScores(
        Array.isArray(qRes?.data) ? qRes.data : Array.isArray(qRes) ? qRes : [],
      );
      setExamScores(
        Array.isArray(eRes?.data) ? eRes.data : Array.isArray(eRes) ? eRes : [],
      );
    } catch {
      // ignore
    } finally {
      setLoadingScores(false);
    }
  }, []);

  useEffect(() => {
    if (modeTab === "quiz") loadQuizzes();
    if (modeTab === "scores") loadScores();
  }, [modeTab, loadQuizzes, loadScores]);

  const handleSubmitEts = useCallback(
    async (isAuto = false) => {
      if (submittingTest || !etsTest?.id) return;
      try {
        setSubmittingTest(true);
        const res = await studentPortalService.submitEtsTest(
          etsTest.id,
          selectedAnswers,
        );
        setExamResult(res?.data || res);
        setExamStatus("submitted");
        toast?.success?.(
          isAuto
            ? "Hết giờ làm bài! Hệ thống đã tự động nộp bài và chấm điểm."
            : "Đã nộp bài và lưu điểm!",
        );
      } catch (err) {
        toast?.error?.(err?.message || "Không thể nộp bài thi");
      } finally {
        setSubmittingTest(false);
      }
    },
    [etsTest?.id, selectedAnswers, submittingTest, toast],
  );

  useEffect(() => {
    if (examStatus !== "in_progress" || modeTab !== "ets" || !etsTest?.id)
      return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [examStatus, modeTab, etsTest?.id]);

  useEffect(() => {
    if (
      examStatus === "in_progress" &&
      modeTab === "ets" &&
      etsTest?.id &&
      timeLeft === 0 &&
      !loadingTest &&
      !submittingTest &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true;
      handleSubmitEts(true);
    }
  }, [
    examStatus,
    modeTab,
    etsTest?.id,
    timeLeft,
    loadingTest,
    submittingTest,
    handleSubmitEts,
  ]);

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const reachedMaxAttempts =
    etsTest?.maxAttempts &&
    examResult?.attempt &&
    Number(examResult.attempt) >= Number(etsTest.maxAttempts);

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-[#111827] p-2 rounded-xl border border-slate-200 dark:border-slate-800">
        {[
          { id: "ets", label: "Thi thử ETS Mock Test" },
          { id: "quiz", label: "Luyện tập Quiz theo bài học" },
          { id: "scores", label: "Lịch sử điểm số" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setModeTab(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              modeTab === tab.id
                ? "bg-blue-700 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {modeTab === "quiz" ? (
        <div className="space-y-4">
          {activeQuiz ? (
            <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {activeQuiz.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeQuiz.questions?.length || 0} câu hỏi • Thời gian tham
                    khảo {activeQuiz.timeLimitMinutes || 15} phút
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveQuiz(null);
                    setQuizAnswers({});
                    setQuizResult(null);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  Quay lại danh sách Quiz
                </button>
              </div>

              {quizResult ? (
                <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
                  <p className="text-xs font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                    Kết quả làm bài
                  </p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {quizResult.diem_so ?? quizResult.diem ?? 0} / 100 điểm
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Trả lời đúng {quizResult.so_cau_dung ?? 0}/
                    {quizResult.tong_so_cau ?? activeQuiz.questions.length} câu
                    • Lần thứ {quizResult.lan_lam_thu ?? 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizResult(null);
                    }}
                    className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold"
                  >
                    Làm lại bài Quiz
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {(activeQuiz.questions || []).map((q, qIdx) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        Câu {qIdx + 1}: {q.text}
                      </p>
                      <div className="space-y-2">
                        {(q.choices || []).map((choice) => {
                          const isSelected =
                            String(quizAnswers[q.id] || "").toLowerCase() ===
                            String(choice.id).toLowerCase();
                          return (
                            <button
                              key={choice.id}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: choice.id,
                                }))
                              }
                              className={`w-full text-left p-2.5 rounded-lg border text-xs sm:text-sm transition-colors ${
                                isSelected
                                  ? "border-blue-700 bg-blue-50/70 dark:bg-blue-950/40 font-semibold text-blue-900 dark:text-blue-200"
                                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                              }`}
                            >
                              {choice.text}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={submittingQuiz}
                      onClick={async () => {
                        try {
                          setSubmittingQuiz(true);
                          const res = await studentPortalService.submitExam(
                            activeQuiz.id,
                            quizAnswers,
                          );
                          const sub =
                            res?.data?.submission ||
                            res?.submission ||
                            res?.data ||
                            res;
                          setQuizResult(sub);
                          toast?.success?.("Đã chấm điểm Quiz thành công!");
                          loadQuizzes();
                        } catch (err) {
                          toast?.error?.(
                            err?.message || "Không thể nộp bài Quiz",
                          );
                        } finally {
                          setSubmittingQuiz(false);
                        }
                      }}
                      className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold"
                    >
                      {submittingQuiz ? "Đang chấm điểm..." : "Nộp bài Quiz"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Danh sách Quiz luyện tập
                </h3>
                <span className="text-xs text-slate-500">
                  {quizzes.length} bài quiz
                </span>
              </div>
              {loadingQuizzes ? (
                <p className="text-xs text-slate-500">
                  Đang tải danh sách bài Quiz...
                </p>
              ) : quizzes.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Hiện chưa có bài Quiz khả dụng cho khóa học của bạn.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {quizzes.map((qz) => (
                    <div
                      key={qz.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                          {qz.courseTitle || "Luyện tập chung"}
                        </span>
                        <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                          {qz.title}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {qz.questionCount} câu hỏi • {qz.timeLimitMinutes}{" "}
                          phút
                          {qz.lastScore != null
                            ? ` • Điểm gần nhất: ${qz.lastScore}`
                            : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await studentPortalService.getQuiz(
                              qz.id,
                            );
                            setActiveQuiz(res?.data || res);
                            setQuizAnswers({});
                            setQuizResult(null);
                          } catch (err) {
                            toast?.error?.(
                              err?.message || "Không thể tải đề Quiz",
                            );
                          }
                        }}
                        className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold w-fit"
                      >
                        Làm bài ngay
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : modeTab === "scores" ? (
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Lịch sử điểm thi & Quiz
          </h3>
          {loadingScores ? (
            <p className="text-xs text-slate-500">
              Đang tải lịch sử điểm số...
            </p>
          ) : (
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Bài thi ETS Mock Test ({examScores.length})
                </h4>
                {examScores.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Chưa có bài thi ETS nào được nộp.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                    {examScores.map((s) => (
                      <div
                        key={s.id}
                        className="p-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {s.tieu_de}
                          </p>
                          <p className="text-slate-500">
                            Lần thứ {s.lan_lam_thu} •{" "}
                            {s.ngay_nop
                              ? new Date(s.ngay_nop).toLocaleString("vi-VN")
                              : ""}
                          </p>
                        </div>
                        <span className="font-bold text-blue-700 dark:text-blue-400 text-sm tabular-nums">
                          {s.diem_so} / 990
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Bài tập Quiz ({quizScores.length})
                </h4>
                {quizScores.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Chưa có bài Quiz nào được nộp.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                    {quizScores.map((s) => (
                      <div
                        key={s.id}
                        className="p-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {s.tieu_de}
                          </p>
                          <p className="text-slate-500">
                            Lần thứ {s.lan_lam_thu} •{" "}
                            {s.ngay_nop
                              ? new Date(s.ngay_nop).toLocaleString("vi-VN")
                              : ""}
                          </p>
                        </div>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm tabular-nums">
                          {s.diem_so} / 100
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : examStatus === "submitted" ? (
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 max-w-2xl mx-auto space-y-5 text-center">
          <div className="w-14 h-14 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Hoàn thành bài thi
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Kết Quả Thi TOEIC Mock Test
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Listening
              </span>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {examResult?.listeningScore ?? 0}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Reading
              </span>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {examResult?.readingScore ?? 0}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-blue-700 text-white">
              <span className="text-xs font-medium text-blue-100">
                Tổng điểm
              </span>
              <p className="text-xl font-bold mt-1 tabular-nums">
                {examResult?.totalScore ?? 0} / 990
              </p>
            </div>
          </div>
          {examResult && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Đúng {examResult.correctCount}/{examResult.totalQuestions} câu •
              Lần thi thứ {examResult.attempt} (đã lưu kết quả bài thi)
            </p>
          )}

          {reachedMaxAttempts ? (
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              Bạn đã sử dụng tối đa {etsTest.maxAttempts} lượt thi cho bài kiểm
              tra này.
            </p>
          ) : (
            <button
              onClick={() => {
                setSelectedAnswers({});
                setExamResult(null);
                autoSubmittedRef.current = false;
                setTimeLeft(Number(etsTest?.timeLimitMinutes || 120) * 60);
                setExamStatus("in_progress");
              }}
              className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Làm lại bài thi
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Header phòng thi responsive */}
          <div className="sticky top-16 z-30 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  Phòng Thi Trực Tuyến Chuẩn IIG
                </span>
                <h3 className="font-bold text-xs sm:text-base text-slate-900 dark:text-white truncate">
                  {etsTest?.title ||
                    "ETS 2024 Actual Test — Listening & Reading"}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 font-mono font-bold text-xs sm:text-sm tabular-nums">
                <Clock className="w-4 h-4" />
                <span>{formatTimer(timeLeft)}</span>
              </div>
              <button
                disabled={submittingTest || !etsTest?.id}
                onClick={() => handleSubmitEts(false)}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                {submittingTest ? "Đang chấm..." : "Nộp Bài"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-4">
              {loadingTest ? (
                <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                  Đang tải đề thi thử ETS...
                </div>
              ) : (etsTest?.questions || []).length === 0 ? (
                <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                  Chưa có câu hỏi nào trong đề thi ETS.
                </div>
              ) : (
                (etsTest?.questions || []).map((q, qIdx) => (
                  <div
                    key={q.id}
                    id={`ets-q-${q.id}`}
                    className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                      <span className="font-semibold text-blue-700 dark:text-blue-400">
                        {String(q.skill || "").toLowerCase() === "doc"
                          ? "Reading (Đọc)"
                          : String(q.skill || "").toLowerCase() === "nghe"
                            ? "Listening (Nghe)"
                            : q.skill || "TOEIC"}
                      </span>
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        Câu {qIdx + 1} / {etsTest.questions.length}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                      {q.text}
                    </p>

                    <div className="space-y-2">
                      {(q.choices || []).map((choice, cIdx) => {
                        const optKey =
                          ["A", "B", "C", "D"][cIdx] || String(cIdx + 1);
                        const isSelected =
                          String(selectedAnswers[q.id] || "").toLowerCase() ===
                          String(choice.id).toLowerCase();
                        return (
                          <div
                            key={choice.id}
                            onClick={() =>
                              setSelectedAnswers((prev) => ({
                                ...prev,
                                [q.id]: choice.id,
                              }))
                            }
                            className={`p-3 rounded-lg border cursor-pointer text-xs sm:text-sm flex items-center justify-between gap-3 transition-colors ${
                              isSelected
                                ? "border-blue-700 bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-blue-200 font-semibold"
                                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-semibold transition-colors ${
                                  isSelected
                                    ? "bg-blue-700 text-white"
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                                }`}
                              >
                                {optKey}
                              </div>
                              <span>{choice.text}</span>
                            </div>
                            {isSelected && (
                              <CheckCircle className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Bảng câu hỏi */}
            <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3.5 h-fit">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Danh sách câu hỏi
                </h4>
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                  {Object.keys(selectedAnswers).length}/
                  {(etsTest?.questions || []).length} đã chọn
                </span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-2">
                {(etsTest?.questions || []).map((q, idx) => {
                  const isDone = Boolean(selectedAnswers[q.id]);
                  return (
                    <button
                      type="button"
                      key={q.id}
                      onClick={() => {
                        document
                          .getElementById(`ets-q-${q.id}`)
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                      }}
                      className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                        isDone
                          ? "bg-blue-700 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {idx + 1}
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
  const navigate = useNavigate();
  const sqlSchedules = portalSql?.sqlOverview?.schedules || [];
  const enrolledClasses = portalSql?.sqlOverview?.enrolledClasses || [];
  const [selectedClassFilter, setSelectedClassFilter] = useState("all");

  const activeClass =
    enrolledClasses.find((c) => String(c.id) === String(selectedClassFilter)) ||
    enrolledClasses[0] ||
    null;

  const filteredSchedules =
    selectedClassFilter === "all"
      ? sqlSchedules
      : sqlSchedules.filter(
          (s) => String(s.classId || "") === String(selectedClassFilter),
        );

  const scheduleItems = filteredSchedules.map((s, idx) => ({
    id: s.id || s.sessionNumber || idx + 1,
    sessionNumber: s.sessionNumber || idx + 1,
    title: s.title,
    date: s.date,
    room: s.room,
    onlineLink: s.onlineLink,
    status: s.status,
    attendanceStatus: s.attendanceStatus,
  }));

  const getAttendanceBadge = (statusText, rawAtt) => {
    const raw = String(rawAtt || "").toLowerCase();
    if (raw === "co mat")
      return "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300";
    if (raw === "di tre" || raw === "co phep")
      return "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300";
    if (raw === "vang" || raw === "vang mat")
      return "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300";
    if (statusText === "Hôm nay") return "bg-blue-700 text-white";
    return "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300";
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Thời Khóa Biểu & Chuyên Cần
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Lịch học, phòng học offline / Meet và lịch sử điểm danh
        </p>
      </div>

      {enrolledClasses.length === 0 && scheduleItems.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
          <Calendar className="w-8 h-8 text-blue-700 dark:text-blue-400 mx-auto" />
          <p className="text-base font-bold text-slate-900 dark:text-white">
            Bạn chưa có lịch học nào
          </p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Lịch học và điểm danh sẽ tự động hiển thị khi bạn đăng ký khóa học
            có lớp học trực tiếp.
          </p>
          <button
            type="button"
            onClick={() => navigate("/store")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            Khám phá khóa học tại Cửa hàng
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {enrolledClasses.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {enrolledClasses.map((cls) => (
                <div
                  key={cls.id}
                  onClick={() =>
                    setSelectedClassFilter((prev) =>
                      String(prev) === String(cls.id) ? "all" : cls.id,
                    )
                  }
                  className={`cursor-pointer rounded-xl border p-4 transition-colors space-y-1.5 ${
                    String(selectedClassFilter) === String(cls.id)
                      ? "border-blue-700 bg-blue-50/50 dark:bg-blue-950/30"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase text-blue-700 dark:text-blue-400">
                        {cls.courseTitle || "Lớp học đang theo học"}
                      </span>
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                        {cls.name}
                      </h4>
                    </div>
                    {cls.attendanceRate != null && (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold shrink-0">
                        Chuyên cần: {cls.attendanceRate}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {cls.teacher ? `GV: ${cls.teacher} • ` : ""}
                    {cls.schedule || "Xem lịch từng buổi bên dưới"}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  Lịch học chi tiết
                </span>
                <h4 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                  {selectedClassFilter === "all"
                    ? "Tất cả buổi học của bạn"
                    : activeClass?.name || "Lớp học của bạn"}
                </h4>
              </div>
              {enrolledClasses.length > 1 && (
                <select
                  value={selectedClassFilter}
                  onChange={(e) => setSelectedClassFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                >
                  <option value="all">
                    Tất cả lớp ({sqlSchedules.length} buổi)
                  </option>
                  {enrolledClasses.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {scheduleItems.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Chưa có buổi học nào được lên lịch.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {scheduleItems.map((s) => (
                  <div
                    key={s.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center font-semibold text-xs shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        #{s.sessionNumber}
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                          Buổi #{s.sessionNumber} • {s.date}
                        </span>
                        <h5 className="font-semibold text-sm text-slate-900 dark:text-white">
                          {s.title}
                        </h5>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          {s.room && <span>Phòng: {s.room}</span>}
                          {s.onlineLink &&
                            /^https?:\/\//i.test(s.onlineLink) && (
                              <a
                                href={s.onlineLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                              >
                                <Video className="w-3.5 h-3.5" />
                                Vào lớp trực tuyến
                              </a>
                            )}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`self-start sm:self-auto px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 ${getAttendanceBadge(s.status, s.attendanceStatus)}`}
                    >
                      {s.attendanceStatus === "co mat" ? (
                        <CheckCircle className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>{s.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --- 7. Chứng chỉ & Đánh giá (Tự động lưu đánh giá sao vào dbo.danh_gia_khoa_hoc trong SQL Server) ---
function escapeHtmlText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function StudentCertificatesView() {
  const { user } = useAuth();
  const portalSql = usePortalSql();
  const toast = useToastContext();
  const sqlCerts = portalSql?.sqlOverview?.certificates || [];
  const enrolledCourses = portalSql?.sqlOverview?.enrolledCourses || [];
  const completedCourses = enrolledCourses.filter(
    (course) => course.status === "hoan thanh",
  );
  const [reviewCourseId, setReviewCourseId] = useState("");
  const [ratingStars, setRatingStars] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const reviewCourse =
    completedCourses.find(
      (course) => String(course.id) === String(reviewCourseId),
    ) || completedCourses[0];

  const handlePrintCertificate = (certItem) => {
    const win = window.open("", "_blank", "width=900,height=650");
    if (!win) {
      toast?.warning?.(
        "Trình duyệt đang chặn cửa sổ bật lên. Vui lòng cho phép popup để in chứng chỉ.",
      );
      return;
    }
    const studentName = escapeHtmlText(user?.hoTen || "Học viên TOEIC Master");
    const courseName = escapeHtmlText(
      certItem.course || certItem.courseName || "Khóa học TOEIC",
    );
    const certCode = escapeHtmlText(
      certItem.code || certItem.certificateNumber || "",
    );
    const issueDate = escapeHtmlText(
      certItem.issuedDate || certItem.issueDate || "",
    );
    win.document
      .write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Chứng Chỉ ${certCode}</title>
      <style>body{font-family:Georgia,serif;background:#f8fafc;margin:0;padding:40px;color:#0f172a}.card{max-width:760px;margin:0 auto;background:#fff;border:8px double #1d4ed8;padding:48px;text-align:center}h1{color:#1d4ed8;margin:0 0 8px;letter-spacing:2px;font-size:28px}.name{font-size:32px;font-weight:700;color:#0f172a;margin:20px 0}.meta{margin-top:32px;display:flex;justify-content:space-between;font-size:13px;font-family:sans-serif;color:#475569;border-top:1px solid #cbd5e1;padding-top:16px}@media print{body{background:#fff;padding:0}}</style>
      </head><body><div class="card"><div style="font-size:13px;font-family:sans-serif;color:#475569;text-transform:uppercase;letter-spacing:2px">TOEIC MASTER TRAINING CENTER</div><h1>GIẤY CHỨNG NHẬN HOÀN THÀNH</h1><p style="font-family:sans-serif;color:#64748b">Trân trọng chứng nhận học viên</p><div class="name">${studentName}</div><p style="font-family:sans-serif">Đã hoàn thành xuất sắc chương trình đào tạo</p><h2 style="margin:12px 0;color:#1e293b">${courseName}</h2><div class="meta"><span>Mã chứng chỉ: <strong>${certCode}</strong></span><span>Ngày cấp: <strong>${issueDate}</strong></span></div></div><script>window.onload=function(){window.print();}</script></body></html>`);
    win.document.close();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Chứng Chỉ Khóa Học & Đánh Giá
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Xem, in chứng chỉ hoàn thành khóa học và gửi nhận xét
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-4">
          {sqlCerts.length > 0 ? (
            sqlCerts.map((cert) => (
              <div
                key={cert.id || cert.code}
                className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      {cert.status === "het han"
                        ? "Đã hết hạn"
                        : cert.status === "bi thu hoi"
                          ? "Đã thu hồi"
                          : "Đã cấp"}
                    </span>
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white mt-1">
                      {cert.course || cert.courseName}
                    </h4>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-100 dark:border-slate-800 text-xs font-mono">
                  <div className="flex justify-between py-2.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      Mã chứng chỉ
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {cert.code || cert.certificateNumber}
                    </strong>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      Ngày cấp
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {cert.issuedDate || cert.issueDate}
                    </strong>
                  </div>
                  {cert.expiryDate && (
                    <div className="flex justify-between py-2.5">
                      <span className="text-slate-500 dark:text-slate-400">
                        Ngày hết hạn
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100">
                        {cert.expiryDate}
                      </strong>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handlePrintCertificate(cert)}
                  className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>In / Lưu PDF Chứng Chỉ</span>
                </button>
              </div>
            ))
          ) : (
            <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 min-h-48 flex flex-col items-center justify-center text-center gap-2">
              <Award className="w-7 h-7 text-amber-600 dark:text-amber-400" />
              <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                Bạn chưa được cấp chứng chỉ
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chứng chỉ sẽ hiển thị tại đây sau khi trung tâm cấp cho bạn.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h4 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
              Đánh giá sao khóa học
            </h4>
            {completedCourses.length > 1 ? (
              <select
                value={reviewCourse?.id || ""}
                onChange={(event) => setReviewCourseId(event.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {completedCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            ) : reviewCourse ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Khóa học:{" "}
                <strong className="text-slate-800 dark:text-slate-200">
                  {reviewCourse.title}
                </strong>
              </p>
            ) : (
              <p className="text-xs text-amber-700 dark:text-amber-400">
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
                  className={`text-xl transition-colors ${
                    star <= ratingStars
                      ? "text-amber-500"
                      : "text-slate-300 dark:text-slate-700"
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-2">
                {ratingStars}.0 / 5.0
              </span>
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              disabled={!reviewCourse || submittingReview}
              placeholder="Chia sẻ trải nghiệm thực tế của bạn về khóa học..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 leading-relaxed"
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
                toast.success("Đã gửi đánh giá thành công!");
              } catch (error) {
                toast.error(
                  error.message || "Không thể gửi đánh giá khóa học.",
                );
              } finally {
                setSubmittingReview(false);
              }
            }}
            disabled={!reviewCourse || submittingReview}
            className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            {submittingReview ? "Đang gửi..." : "Gửi Đánh Giá"}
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
  const transactions = Array.isArray(sqlTransactions) ? sqlTransactions : [];
  const [qrOrders, setQrOrders] = useState([]);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [loadingOrderId, setLoadingOrderId] = useState(null);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [refundOrder, setRefundOrder] = useState(null);
  const [refundReason, setRefundReason] = useState("");
  const [submittingRefund, setSubmittingRefund] = useState(false);

  const handleCancelPendingOrder = async (orderId) => {
    if (!orderId || cancellingOrderId) return;
    setCancellingOrderId(orderId);
    try {
      await studentPortalService.cancelOrder(orderId);
      toast.success("Đã hủy đơn hàng chờ thanh toán.");
      await portalSql?.refreshSqlOverview?.();
    } catch (err) {
      toast.error(err.message || "Không thể hủy đơn hàng.");
    } finally {
      setCancellingOrderId(null);
    }
  };

  const handleSubmitRefund = async (e) => {
    e.preventDefault();
    if (!refundOrder?.orderId || submittingRefund) return;
    const trimmed = refundReason.trim();
    if (trimmed.length < 5) {
      toast.warning("Vui lòng nhập lý do hoàn tiền ít nhất 5 ký tự.");
      return;
    }
    setSubmittingRefund(true);
    try {
      await studentPortalService.requestRefund(refundOrder.orderId, trimmed);
      toast.success("Đã gửi yêu cầu hoàn tiền tới quản trị viên.");
      setRefundOrder(null);
      setRefundReason("");
      await portalSql?.refreshSqlOverview?.();
    } catch (err) {
      toast.error(err.message || "Không thể gửi yêu cầu hoàn tiền.");
    } finally {
      setSubmittingRefund(false);
    }
  };

  const handleResumeOrderPayment = async (orderId) => {
    if (!orderId || loadingOrderId) return;
    setLoadingOrderId(orderId);
    try {
      const res = await studentPortalService.getOrderPaymentStatus(orderId, {
        sync: true,
      });
      if (!res?.success || !res?.data)
        throw new Error("Không tải được thông tin đơn hàng");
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
      toast.error(err.message || "Không thể mở lại thông tin thanh toán.");
    } finally {
      setLoadingOrderId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Lịch Sử Giao Dịch
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Xem các khóa học và hóa đơn đã thanh toán hoặc đang chờ thanh toán
        </p>
      </div>

      <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
            Danh sách giao dịch
          </h3>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {transactions.length} giao dịch
          </span>
        </div>
        {transactions.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
            Bạn chưa có giao dịch mua khóa học nào.
          </p>
        )}
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {transactions.map((tx) => {
            const rawStatus = String(
              tx.rawStatus || tx.status || "",
            ).toLowerCase();
            const isPaid =
              rawStatus === "thành công" ||
              rawStatus === "da thanh toan" ||
              rawStatus === "paid";
            const isPending =
              rawStatus === "cho thanh toan" ||
              rawStatus === "pending" ||
              rawStatus === "chờ thanh toán";
            const isCancelled =
              rawStatus === "da huy" ||
              rawStatus === "cancelled" ||
              rawStatus === "đã hủy";
            const isRefunded =
              rawStatus === "da hoan tien" ||
              rawStatus === "hoan tien mot phan" ||
              rawStatus.includes("hoàn tiền");
            const statusLabel = isPaid
              ? "Thành công"
              : isPending
                ? "Chờ thanh toán"
                : isCancelled
                  ? "Đã hủy"
                  : rawStatus === "that bai"
                    ? "Thất bại"
                    : rawStatus === "da hoan tien"
                      ? "Đã hoàn tiền"
                      : rawStatus === "hoan tien mot phan"
                        ? "Hoàn tiền một phần"
                        : tx.status;
            const badgeClass = isPaid
              ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
              : isPending
                ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                : isCancelled
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  : isRefunded
                    ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
                    : "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300";

            return (
              <div
                key={tx.orderId || tx.id}
                className="py-4 first:pt-0 last:pb-0 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-slate-500 dark:text-slate-400 truncate">
                    {tx.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0 ${badgeClass}`}
                  >
                    {isPaid ? (
                      <CheckCircle className="w-3 h-3" />
                    ) : isCancelled ? (
                      <XCircle className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    <span>{statusLabel}</span>
                  </span>
                </div>
                <h5 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                  {tx.course}
                </h5>
                <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500 dark:text-slate-400 pt-0.5">
                  <span>
                    {tx.date} •{" "}
                    <strong className="font-medium text-slate-700 dark:text-slate-300">
                      {tx.method || "Chuyển khoản"}
                    </strong>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {isPending && tx.orderId && (
                      <>
                        <button
                          type="button"
                          disabled={loadingOrderId === tx.orderId}
                          onClick={() => handleResumeOrderPayment(tx.orderId)}
                          className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold"
                        >
                          {loadingOrderId === tx.orderId
                            ? "Đang mở…"
                            : "Mở QR / Thanh Toán"}
                        </button>
                        <button
                          type="button"
                          disabled={cancellingOrderId === tx.orderId}
                          onClick={() => handleCancelPendingOrder(tx.orderId)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-60 text-xs font-medium"
                        >
                          {cancellingOrderId === tx.orderId
                            ? "Đang hủy…"
                            : "Hủy đơn"}
                        </button>
                      </>
                    )}
                    {isPaid && tx.canRefund && tx.orderId && (
                      <button
                        type="button"
                        onClick={() => {
                          setRefundOrder(tx);
                          setRefundReason("");
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium"
                      >
                        Yêu cầu hoàn tiền
                      </button>
                    )}
                    <strong className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {Number(tx.amount || 0).toLocaleString("vi-VN")} đ
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {refundOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitRefund}
            className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-5 space-y-4 shadow-sm"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Yêu cầu hoàn tiền đơn hàng
              </h4>
              <button
                type="button"
                onClick={() => setRefundOrder(null)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <p>
                Khóa học:{" "}
                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                  {refundOrder.course}
                </strong>
              </p>
              <p>
                Số tiền:{" "}
                <strong className="font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                  {Number(refundOrder.amount || 0).toLocaleString("vi-VN")} đ
                </strong>
              </p>
            </div>
            <textarea
              rows={3}
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              placeholder="Nhập lý do hoàn tiền (tối thiểu 5 ký tự)..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              required
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundOrder(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={submittingRefund}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-semibold"
              >
                {submittingRefund ? "Đang gửi…" : "Gửi yêu cầu"}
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
              String(o.orderId).toLowerCase() ===
              String(paidData.orderId).toLowerCase()
                ? {
                    ...o,
                    status: "paid",
                    paid: true,
                    unlocked: true,
                    transactionCode: paidData.transactionCode,
                  }
                : o,
            ),
          );
          await portalSql?.refreshSqlOverview?.();
        }}
        onGoToLearning={() => {
          setIsQrModalOpen(false);
          setTab?.("mylearning");
        }}
      />
    </div>
  );
}

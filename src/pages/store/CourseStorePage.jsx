// src/pages/store/CourseStorePage.jsx
// TRANG BÁN KHÓA HỌC TOEIC MASTER - TỐI ƯU HÓA CHO CẢ LAPTOP & MOBILE

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search, ShoppingCart, Star, CheckCircle, Clock, BookOpen,
  Award, Shield, X, User, ArrowRight, Sun, Moon, CreditCard
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToastContext } from '../../contexts/ToastContext';
import { ROLES, ROLE_HOME } from '../../constants/roles';
import { studentPortalService } from '../../services/studentService';
import QrPaymentModal from '../../components/shared/QrPaymentModal';

// ==========================================
// DỮ LIỆU CÁC KHÓA HỌC DỰ PHÒNG KHI CHƯA ĐỒNG BỘ
// ==========================================

const STORE_COURSES = [
  {
    id: 'CRS-01',
    title: 'TOEIC Bứt Phá 750+ Toàn Diện (Listening & Reading)',
    category: 'intermediate',
    level: 'Mục tiêu 750 - 850+',
    badge: 'Bán chạy nhất',
    teacher: 'ThS. Nguyễn Minh Quân',
    teacherTitle: 'Chuyên gia 985/990 TOEIC',
    teacherAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
    price: 2490000,
    originalPrice: 4200000,
    discountPercent: 41,
    rating: 4.95,
    reviewsCount: 1240,
    studentsCount: 3820,
    lessonsCount: 48,
    durationHours: 65,
    format: 'Video + Lớp Zoom Trực Tuyến',
    description: 'Chiến thuật bẻ khóa bẫy hội thoại Part 3 & 4, tối ưu tốc độ đọc Part 7 kép/ba 60s/đoạn, nắm trọn 1200+ từ vựng thương mại cao cấp.',
    syllabus: [
      { chapter: 'Chương 1', title: 'Chiến thuật xử lý bẫy Listening Part 1 & 2', lessons: 8 },
      { chapter: 'Chương 2', title: 'Phân tích biểu đồ và hội thoại 3 người Part 3', lessons: 12 },
      { chapter: 'Chương 3', title: 'Đột phá ngữ pháp & bẫy từ loại Part 5 & 6', lessons: 14 },
      { chapter: 'Chương 4', title: 'Tốc độ Skimming & Scanning bài đọc Part 7', lessons: 14 },
    ],
    perks: ['Tặng bộ 10 đề thi ETS 2024 độc quyền', 'Hỗ trợ giải đáp 24/7 từ Giảng viên', 'Cam kết hoàn tiền nếu không tăng ít nhất 150 điểm']
  },
  {
    id: 'CRS-02',
    title: 'Khóa TOEIC Nền Tảng Cho Người Mất Gốc (0 - 450+)',
    category: 'beginner',
    level: 'Mất gốc đến 450+',
    badge: 'Khuyên dùng',
    teacher: 'Thầy Lê Hoàng Nam',
    teacherTitle: 'Giảng viên Sư Phạm 960 TOEIC',
    teacherAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80',
    price: 1390000,
    originalPrice: 2200000,
    discountPercent: 37,
    rating: 4.88,
    reviewsCount: 920,
    studentsCount: 5120,
    lessonsCount: 36,
    durationHours: 45,
    format: 'Video Tự Học Kèm Mentor',
    description: 'Xây lại toàn bộ nền tảng ngữ âm chuẩn IPA, 8 chủ điểm ngữ pháp cốt lõi và 600 từ vựng căn bản thường xuyên xuất hiện trong đề thi.',
    syllabus: [
      { chapter: 'Chương 1', title: 'Phát âm chuẩn IPA & Nghe âm đuôi cốt lõi', lessons: 8 },
      { chapter: 'Chương 2', title: '8 Chủ điểm ngữ pháp sống còn trong Part 5', lessons: 10 },
      { chapter: 'Chương 3', title: 'Chiến thuật ăn trọn điểm Part 1 & Part 2', lessons: 10 },
      { chapter: 'Chương 4', title: 'Phương pháp đọc hiểu không cần dịch từng từ', lessons: 8 },
    ],
    perks: ['Ebook 600 từ vựng TOEIC căn bản có audio', 'Lộ trình cá nhân hóa theo điểm test đầu vào', 'Được học lại miễn phí nếu chưa đạt 450']
  },
  {
    id: 'CRS-03',
    title: 'Chiến Binh TOEIC Speaking & Writing 300+ / 400',
    category: 'speaking_writing',
    level: 'SW Mục tiêu 300+',
    badge: 'Chấm 1-1',
    teacher: 'Cô Emma Vũ',
    teacherTitle: 'IELTS 8.5 / TOEIC 990 Full Band',
    teacherAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80',
    price: 2990000,
    originalPrice: 4800000,
    discountPercent: 38,
    rating: 4.92,
    reviewsCount: 460,
    studentsCount: 1650,
    lessonsCount: 32,
    durationHours: 50,
    format: 'Lớp Học Tương Tác Kèm Chấm Bài 1-1',
    description: 'Rèn luyện ngữ điệu tự nhiên, công thức trả lời 3 bước cho Part 1-5 Speaking và kỹ thuật viết Email thương mại & Viết luận quan điểm Part 2-3 Writing.',
    syllabus: [
      { chapter: 'Chương 1', title: 'Phát âm nhấn trọng âm, nối âm tự nhiên', lessons: 6 },
      { chapter: 'Chương 2', title: 'Mô tả tranh & Trả lời câu hỏi Part 1-3 Speaking', lessons: 8 },
      { chapter: 'Chương 3', title: 'Kỹ năng đề xuất giải pháp & Trình bày quan điểm', lessons: 8 },
      { chapter: 'Chương 4', title: 'Viết thư điện tử & Bài luận quan điểm Writing', lessons: 10 },
    ],
    perks: ['Giáo viên trực tiếp sửa phát âm & bài viết 1-1', 'Kho template câu trả lời ăn điểm cao', 'Phòng luyện nói AI chấm điểm phản xạ']
  },
  {
    id: 'CRS-04',
    title: 'Giải Đề Thi Thật ETS 2024 & Bẻ Khóa Bẫy Mới Nhất',
    category: 'practice',
    level: 'Luyện đề cấp tốc (550 - 850)',
    badge: 'Mới nhất 2024',
    teacher: 'ThS. Nguyễn Minh Quân',
    teacherTitle: 'Chuyên gia 985/990 TOEIC',
    teacherAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&auto=format&fit=crop&q=80',
    price: 1890000,
    originalPrice: 3000000,
    discountPercent: 37,
    rating: 4.98,
    reviewsCount: 880,
    studentsCount: 2940,
    lessonsCount: 28,
    durationHours: 42,
    format: 'Video Chữa Chi Tiết Từng Câu',
    description: 'Chữa chi tiết 10 đề thi thật ETS 2024 mới nhất, phân tích toàn bộ bẫy từ vựng đồng âm, ngữ pháp lạ và mẹo phân bổ thời gian phòng thi.',
    syllabus: [
      { chapter: 'Chương 1', title: 'Chiến thuật phòng thi & Phân bổ 120 phút', lessons: 4 },
      { chapter: 'Chương 2', title: 'Giải đề ETS 2024 Test 01 - 04 (Chi tiết LC & RC)', lessons: 8 },
      { chapter: 'Chương 3', title: 'Giải đề ETS 2024 Test 05 - 08 (Nâng cao)', lessons: 8 },
      { chapter: 'Chương 4', title: 'Giải đề ETS 2024 Test 09 - 10 & Tổng kết bẫy', lessons: 8 },
    ],
    perks: ['File PDF 10 đề bản quyền kèm audio chuẩn ETS', 'Bảng giải thích song ngữ từng câu chi tiết', 'Thi thử online bấm giờ thi thật không giới hạn']
  },
  {
    id: 'CRS-05',
    title: 'Kho 1000 Từ Vựng TOEIC Cốt Lõi Đi Thi Chắc Chắn Gặp',
    category: 'vocabulary',
    level: 'Mọi cấp độ',
    badge: 'Khóa bổ trợ',
    teacher: 'Cô Trần Mai Lan',
    teacherTitle: '990 TOEIC Tuyệt Đối',
    teacherAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    price: 690000,
    originalPrice: 1200000,
    discountPercent: 43,
    rating: 4.85,
    reviewsCount: 650,
    studentsCount: 4200,
    lessonsCount: 20,
    durationHours: 25,
    format: 'Video + Flashcard Thông Minh',
    description: 'Nắm chắc 1000 từ vựng cốt lõi phân theo 20 chủ đề thương mại (Finance, Marketing, Office, Travel, Human Resources...) kèm ví dụ câu ngữ cảnh.',
    syllabus: [
      { chapter: 'Chương 1', title: 'Từ vựng Hợp đồng, Mua sắm & Bảo hành', lessons: 5 },
      { chapter: 'Chương 2', title: 'Từ vựng Tài chính, Ngân hàng & Kế toán', lessons: 5 },
      { chapter: 'Chương 3', title: 'Từ vựng Nhân sự, Tuyển dụng & Đào tạo', lessons: 5 },
      { chapter: 'Chương 4', title: 'Từ vựng Du lịch, Sự kiện & Nhà hàng', lessons: 5 },
    ],
    perks: ['Tặng bộ Flashcard học từ vựng thông minh', 'Bài kiểm tra trắc nghiệm sau mỗi bài học', 'Audio phát âm giọng Anh - Mỹ chuẩn']
  },
  {
    id: 'CRS-06',
    title: 'COMBO Toàn Năng: Từ Mất Gốc Lên 800+ TOEIC Chuyên Sâu',
    category: 'combo',
    level: '0 đến 800+ Điểm Cao',
    badge: 'Tiết kiệm 50%',
    teacher: 'Đội Ngũ Giảng Viên 980+ TOEIC',
    teacherTitle: 'Hội đồng chuyên môn TOEIC Master',
    teacherAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=600&auto=format&fit=crop&q=80',
    price: 3690000,
    originalPrice: 7400000,
    discountPercent: 50,
    rating: 4.99,
    reviewsCount: 1820,
    studentsCount: 6300,
    lessonsCount: 94,
    durationHours: 130,
    format: 'Trọn Gói 3 Khóa Học Toàn Diện',
    description: 'Gói giải pháp trọn đời gồm: Khóa Nền tảng (0-450) + Khóa Bứt phá (750+) + Khóa Luyện đề ETS 2024. Tiết kiệm 50% chi phí.',
    syllabus: [
      { chapter: 'Khóa 1', title: 'Giai đoạn 1: Nền tảng ngữ âm & ngữ pháp (0-450)', lessons: 36 },
      { chapter: 'Khóa 2', title: 'Giai đoạn 2: Bứt phá kỹ năng & bẻ bẫy (450-750+)', lessons: 48 },
      { chapter: 'Khóa 3', title: 'Giai đoạn 3: Luyện 10 đề ETS thi thật (750-850+)', lessons: 10 },
    ],
    perks: ['Tặng đầy đủ Ebook + Flashcard + 20 đề thi online', 'Gặp gỡ giảng viên giải đáp thắc mắc hàng tuần', 'Cam kết đầu ra bằng văn bản có giá trị pháp lý']
  }
];

const CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'beginner', label: 'Mất gốc (0-450+)' },
  { id: 'intermediate', label: 'Bứt phá (750+)' },
  { id: 'practice', label: 'Giải đề ETS 2024' },
  { id: 'speaking_writing', label: 'Speaking & Writing' },
  { id: 'combo', label: 'Combo tiết kiệm' },
];

export default function CourseStorePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const toast = useToastContext();
  const [teacherWarningModal, setTeacherWarningModal] = useState(false);

  // Yêu cầu 4: Không cho Giảng viên vào trang bán khóa học & mua khóa học
  useEffect(() => {
    if (isAuthenticated && user?.vaiTro === ROLES.TEACHER) {
      setTeacherWarningModal(true);
      const timer = setTimeout(() => {
        navigate('/giang-vien', { replace: true });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, user, navigate]);

  // Điều hướng vào đúng tài khoản học tập: chưa đăng nhập thì bắt buộc vào /login
  const handleGoToLearning = () => {
    if (!isAuthenticated || !user) {
      navigate('/login');
    } else {
      navigate(ROLE_HOME[user.vaiTro] || '/login');
    }
  };

  // State bộ lọc & tìm kiếm
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');

  // State giỏ hàng (Cart) & Modal chi tiết
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [checkoutOrderCount, setCheckoutOrderCount] = useState(0);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [qrOrders, setQrOrders] = useState([]);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const handledPaymentReturnRef = useRef('');

  // Xử lý callback khi quay về từ cổng SePay (success_url / error_url / cancel_url)
  useEffect(() => {
    const params = new URLSearchParams(location.search || '');
    const paymentState = params.get('payment');
    const orderIdParam = params.get('orderId');
    if (!paymentState) return;
    const returnKey = `${paymentState}:${orderIdParam || ''}`;
    if (handledPaymentReturnRef.current === returnKey) return;

    if (paymentState === 'cancel') {
      handledPaymentReturnRef.current = returnKey;
      toast.info('Bạn đã hủy giao dịch thanh toán.');
      navigate('/store', { replace: true });
      return;
    }
    if (paymentState === 'error') {
      handledPaymentReturnRef.current = returnKey;
      toast.error('Thanh toán chưa thành công. Vui lòng thử lại.');
      navigate('/store', { replace: true });
      return;
    }
    if (paymentState === 'success' && orderIdParam && isAuthenticated && user?.vaiTro === ROLES.STUDENT) {
      handledPaymentReturnRef.current = returnKey;
      let active = true;
      studentPortalService
        .getOrderPaymentStatus(orderIdParam, { sync: true })
        .then((res) => {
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
            toast.success(`Thanh toán thành công! Đã mở khóa "${data.courseTitle || 'khóa học'}".`);
          } else {
            toast.info('Đang xác nhận giao dịch thanh toán...');
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active) navigate('/store', { replace: true });
        });
      return () => {
        active = false;
      };
    }
  }, [location.search, isAuthenticated, user?.vaiTro, navigate, toast]);

  const [couponCode, setCouponCode] = useState('TOEICMASTER2026');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscountValue, setCouponDiscountValue] = useState(0);
  const [couponTargetCourseId, setCouponTargetCourseId] = useState(null);
  const [sqlCourses, setSqlCourses] = useState([]);
  const [coursesLoaded, setCoursesLoaded] = useState(false);
  const [coursesError, setCoursesError] = useState(false);
  const [ownedCourseIds, setOwnedCourseIds] = useState(() => new Set());
  const [pendingOrdersByCourse, setPendingOrdersByCourse] = useState({});

  const refreshStudentOwnership = () => {
    if (!isAuthenticated || user?.vaiTro !== ROLES.STUDENT) {
      setOwnedCourseIds(new Set());
      setPendingOrdersByCourse({});
      return;
    }
    Promise.allSettled([
      studentPortalService.getPortalOverview(),
      studentPortalService.getMyOrders(),
    ]).then(([overviewRes, ordersRes]) => {
      if (overviewRes.status === 'fulfilled' && overviewRes.value?.data?.enrolledCourses) {
        const nextOwned = new Set(
          overviewRes.value.data.enrolledCourses.map((c) => String(c.id || '').toLowerCase()).filter(Boolean)
        );
        setOwnedCourseIds(nextOwned);
      }
      if (ordersRes.status === 'fulfilled') {
        const orderRows = Array.isArray(ordersRes.value?.data)
          ? ordersRes.value.data
          : Array.isArray(ordersRes.value)
            ? ordersRes.value
            : [];
        const nextPending = {};
        for (const row of orderRows) {
          const st = String(row.trang_thai || '').toLowerCase();
          if ((st === 'cho thanh toan' || st === 'pending') && row.ma_khoa_hoc) {
            nextPending[String(row.ma_khoa_hoc).toLowerCase()] = row;
          }
        }
        setPendingOrdersByCourse(nextPending);
      }
    });
  };

  useEffect(() => {
    refreshStudentOwnership();
  }, [isAuthenticated, user?.vaiTro, user?.id]);

  // Tải danh sách khóa học thực tế từ bảng dbo.khoa_hoc trong Microsoft SQL Server
  useEffect(() => {
    let mounted = true;
    studentPortalService
      .getStoreCourses()
      .then((res) => {
        if (mounted && res?.success && Array.isArray(res.data) && res.data.length > 0) {
          setSqlCourses(res.data);
          setCoursesError(false);
        }
      })
      .catch(() => {
        if (mounted) setCoursesError(true);
      })
      .finally(() => {
        if (mounted) setCoursesLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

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

  // Đếm ngược ưu đãi trong ngày
  const [flashSaleTime, setFlashSaleTime] = useState({ hours: 4, minutes: 28, seconds: 45 });
  useEffect(() => {
    const timer = setInterval(() => {
      setFlashSaleTime((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 4, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const redirectGuestToAuth = (course, action = 'cart') => {
    try {
      sessionStorage.setItem(
        'pending_store_action',
        JSON.stringify({ action, courseId: course?.id || null })
      );
    } catch {
      // ignore storage failure
    }
    toast.warning('Vui lòng đăng nhập hoặc đăng ký tài khoản Học viên trước khi thêm giỏ hàng hoặc đăng ký khóa học!');
    navigate('/login?redirect=/store', { state: { redirectTo: '/store' } });
  };

  const ensureStudentForCartAction = (course, action = 'cart') => {
    if (!isAuthenticated || !user) {
      redirectGuestToAuth(course, action);
      return false;
    }
    // Yêu cầu 4: Chỉ học viên mới được quyền mua khóa học
    if (user?.vaiTro === ROLES.TEACHER) {
      toast.warning('Tài khoản Giảng viên không được phép mua khóa học. Vui lòng đăng nhập tài khoản Học viên!');
      navigate('/giang-vien');
      return false;
    }
    if (user?.vaiTro !== ROLES.STUDENT) {
      toast.warning('Chỉ tài khoản Học viên mới được phép thêm giỏ hàng và đăng ký khóa học!');
      navigate(ROLE_HOME[user.vaiTro] || '/login');
      return false;
    }
    return true;
  };

  const isCourseOwned = (courseId) => ownedCourseIds.has(String(courseId || '').toLowerCase());
  const getPendingOrderForCourse = (courseId) => pendingOrdersByCourse[String(courseId || '').toLowerCase()] || null;

  const handleOpenPendingOrderQr = async (pendingOrder, course) => {
    const orderId = pendingOrder?.ma_don_hang;
    if (!orderId) return;
    try {
      const res = await studentPortalService.getOrderQrPayment(orderId);
      const qrData = res?.data || res;
      if (qrData) {
        setQrOrders([{ ...qrData, courseId: course?.id || pendingOrder?.ma_khoa_hoc }]);
        setIsQrModalOpen(true);
        return;
      }
    } catch {
      // Fallback to portal payment tab
    }
    navigate('/hoc-vien?payment=1');
  };

  const handleAddToCart = (course, e) => {
    if (e) e.stopPropagation();
    if (!ensureStudentForCartAction(course, 'cart')) return;
    if (isCourseOwned(course.id)) {
      toast.info(`Bạn đã sở hữu khóa học "${course.title}". Đang chuyển đến góc học tập!`);
      navigate('/hoc-vien');
      return;
    }
    if (!cart.some((item) => item.id === course.id)) {
      setCart([...cart, course]);
      toast.success(`Đã thêm "${course.title}" vào giỏ hàng`);
    }
    setIsCartOpen(true);
  };

  const handleRemoveFromCart = (courseId) => {
    setCart((prev) => prev.filter((item) => item.id !== courseId));
    setCouponApplied(false);
    setCouponDiscountValue(0);
    setCouponTargetCourseId(null);
  };

  const handleBuyNow = (course, e) => {
    if (e) e.stopPropagation();
    if (!ensureStudentForCartAction(course, 'buy')) return;
    if (isCourseOwned(course.id)) {
      toast.info(`Bạn đã sở hữu khóa học "${course.title}". Đang chuyển đến góc học tập!`);
      navigate('/hoc-vien');
      return;
    }
    const pendingOrder = getPendingOrderForCourse(course.id);
    if (pendingOrder) {
      handleOpenPendingOrderQr(pendingOrder, course);
      return;
    }
    if (!cart.some((item) => item.id === course.id)) {
      setCart([...cart, course]);
    }
    setIsCartOpen(true);
  };

  const activeCourseList = useMemo(
    () => (coursesLoaded ? (sqlCourses.length > 0 ? sqlCourses : STORE_COURSES) : []),
    [coursesLoaded, sqlCourses]
  );
  const flashSaleCourse =
    activeCourseList.find((c) => c.category === 'combo') ||
    activeCourseList[0] ||
    STORE_COURSES[5];
  const cartContainsUnavailableCourse = cart.some(
    (item) => !sqlCourses.some((course) => String(course.id).toLowerCase() === String(item.id).toLowerCase())
  );

  // Khôi phục khóa học vừa chọn sau khi khách đăng nhập/đăng ký thành công và quay lại /store
  useEffect(() => {
    if (!coursesLoaded || !isAuthenticated || user?.vaiTro !== ROLES.STUDENT) return;
    let rawPending = null;
    try {
      rawPending = sessionStorage.getItem('pending_store_action');
      if (!rawPending) return;
      sessionStorage.removeItem('pending_store_action');
      const parsed = JSON.parse(rawPending);
      if (parsed?.courseId) {
        if (ownedCourseIds.has(String(parsed.courseId).toLowerCase())) {
          toast.info('Bạn đã sở hữu khóa học này rồi.');
          navigate('/hoc-vien');
          return;
        }
        const matched = activeCourseList.find(
          (c) => String(c.id).toLowerCase() === String(parsed.courseId).toLowerCase()
        );
        if (matched) {
          setCart((prev) => (prev.some((item) => item.id === matched.id) ? prev : [...prev, matched]));
          toast.success(`Đã thêm "${matched.title}" vào giỏ hàng`);
        }
      }
      setIsCartOpen(true);
    } catch {
      // ignore invalid pending action
    }
  }, [coursesLoaded, isAuthenticated, user, activeCourseList, ownedCourseIds, navigate, toast]);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return activeCourseList.filter((course) => {
      const matchCat = selectedCategory === 'all' || course.category === selectedCategory;
      const matchQuery =
        String(course.title || '').toLowerCase().includes(query) ||
        String(course.teacher || '').toLowerCase().includes(query) ||
        String(course.level || '').toLowerCase().includes(query);
      return matchCat && matchQuery;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.studentsCount - a.studentsCount;
    });
  }, [activeCourseList, selectedCategory, searchQuery, sortBy]);

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price, 0);
  const discountAmount = couponApplied && cart.length > 0 ? couponDiscountValue : 0;
  const cartTotal = Math.max(0, cartSubtotal - discountAmount);

  const renderCourseCta = (course, { compact = false } = {}) => {
    const padding = compact ? 'px-3.5 py-2' : 'px-4 py-2';
    if (isCourseOwned(course.id)) {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate('/hoc-vien');
          }}
          className={`${padding} rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 shrink-0`}
        >
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Đã sở hữu • Học ngay</span>
        </button>
      );
    }
    const pendingOrder = getPendingOrderForCourse(course.id);
    if (pendingOrder) {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenPendingOrderQr(pendingOrder, course);
          }}
          className={`${padding} rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors shrink-0`}
        >
          Chờ thanh toán (QR)
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={(e) => handleBuyNow(course, e)}
        className={`${padding} rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors shrink-0`}
      >
        Mua Ngay
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 flex flex-col overflow-x-hidden">

      {/* ======================================================== */}
      {/* 1. TOPBAR CỬA HÀNG KHÓA HỌC                               */}
      {/* ======================================================== */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">

          {/* Logo TOEIC Master */}
          <button
            type="button"
            onClick={() => navigate('/store')}
            className="flex items-center gap-2.5 text-left shrink-0 rounded-lg focus-visible:outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-700 flex items-center justify-center text-white">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                  TOEIC Master
                </span>
                <span className="hidden sm:inline-flex text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  Store
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-slate-500 dark:text-slate-400">
                Hệ thống luyện thi TOEIC chuẩn quốc tế
              </p>
            </div>
          </button>

          {/* Thanh tìm kiếm trên Header cho Laptop/Desktop */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-2">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm khóa học TOEIC 750+, Mất gốc, ETS..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Công cụ phải: Dark Mode, Giỏ Hàng, Vào Học Tập */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Đổi giao diện sáng/tối"
              aria-label="Đổi giao diện sáng hoặc tối"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Giỏ Hàng */}
            <button
              type="button"
              onClick={() => {
                if (!ensureStudentForCartAction(null, 'cart')) return;
                setIsCartOpen(true);
              }}
              className="relative px-2.5 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors flex items-center gap-1.5"
              title="Xem giỏ hàng"
            >
              <ShoppingCart className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <span className="hidden lg:inline text-xs font-semibold">Giỏ hàng</span>
              {cart.length > 0 && (
                <span className="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-blue-700 text-white font-semibold text-[11px] flex items-center justify-center tabular-nums">
                  {cart.length}
                </span>
              )}
            </button>

            {/* Nút đăng nhập / đăng ký hoặc vào học */}
            {!isAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/login?redirect=/store', { state: { redirectTo: '/store' } })}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span className="hidden sm:inline">Đăng Nhập</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/login?tab=register&redirect=/store', { state: { tab: 'register', redirectTo: '/store' } })}
                  className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                  title="Đăng ký tài khoản học viên mới"
                >
                  <span>Đăng Ký</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 pl-1">
                <div className="hidden md:flex flex-col items-end text-right">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[130px] truncate">
                    {user?.hoTen}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    {user?.vaiTro}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGoToLearning}
                  className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>Vào Học</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ======================================================== */}
      {/* 2. PHẦN GIỚI THIỆU & KHÓA HỌC NỔI BẬT TRONG NGÀY          */}
      {/* ======================================================== */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">

          {/* Cột trái: Tiêu đề biên tập gọn gàng */}
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Chương trình chuẩn quốc tế ETS 2024
            </p>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
              Học TOEIC online bài bản, bứt phá mục tiêu điểm số cùng giảng viên 980+
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              Sở hữu trọn đời lộ trình TOEIC từ mất gốc đến 850+. Bài giảng chi tiết, bộ đề thi thử sát đề thật và đồng hành giải đáp 24/7.
            </p>

            {/* 3 Điểm nhấn cốt lõi phân tách bằng đường mảnh */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-start gap-2.5">
                <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Đa dạng lộ trình</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Từ 0 đến 850+ điểm</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Học linh hoạt</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Truy cập 24/7 trọn đời</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Award className="w-4 h-4 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Giảng viên 950+</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Cam kết chuẩn đầu ra</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                50.000+ học viên tin tưởng
              </span>
              <span aria-hidden="true">•</span>
              <span className="italic">
                “Mẹo bẫy đề thi ETS giúp mình đạt 885 TOEIC ngay lần thi đầu tiên.”
              </span>
            </p>
          </div>

          {/* Cột phải: Khóa học ưu đãi nổi bật trong ngày */}
          <div className="lg:col-span-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Ưu đãi học phí hôm nay
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Áp dụng khi đăng ký trực tuyến qua QR
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/70">
                Giảm {flashSaleCourse.discountPercent}%
              </span>
            </div>

            {/* Đồng hồ đếm ngược gọn gàng */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Thời gian ưu đãi còn lại
              </span>
              <div className="flex items-center gap-1.5 font-mono tabular-nums">
                <div className="px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white">
                  {String(flashSaleTime.hours).padStart(2, '0')}g
                </div>
                <span className="text-slate-400 text-xs">:</span>
                <div className="px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white">
                  {String(flashSaleTime.minutes).padStart(2, '0')}p
                </div>
                <span className="text-slate-400 text-xs">:</span>
                <div className="px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white">
                  {String(flashSaleTime.seconds).padStart(2, '0')}s
                </div>
              </div>
            </div>

            {/* Khóa học đề xuất */}
            <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                  {flashSaleCourse.title}
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {flashSaleCourse.description}
              </p>
              <div className="flex items-center justify-between gap-3 pt-1">
                <div>
                  <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                    {Number(flashSaleCourse.price || 0).toLocaleString('vi-VN')} đ
                  </span>
                  <span className="text-xs text-slate-400 line-through ml-2 tabular-nums">
                    {Number(flashSaleCourse.originalPrice || 0).toLocaleString('vi-VN')} đ
                  </span>
                </div>
                {renderCourseCta(flashSaleCourse, { compact: true })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. BỘ LỌC DANH MỤC & THANH TÌM KIẾM                      */}
      {/* ======================================================== */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5 flex-1">

        {/* Tìm kiếm trên mobile */}
        <div className="md:hidden">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm khóa học TOEIC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs shrink-0">
            {coursesLoaded && (
              <span className="text-slate-500 dark:text-slate-400">
                {filteredCourses.length} khóa học
              </span>
            )}
            <div className="flex items-center gap-2">
              <label htmlFor="store-sort" className="text-slate-500 dark:text-slate-400">
                Sắp xếp:
              </label>
              <select
                id="store-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-medium focus:border-blue-700 focus:outline-none"
              >
                <option value="popular">Phổ biến nhất</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
              </select>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 4. LƯỚI KHÓA HỌC                                         */}
        {/* ======================================================== */}
        {coursesError && sqlCourses.length === 0 && coursesLoaded && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-3">
            <span>Không thể kết nối máy chủ khóa học để đồng bộ danh sách mới nhất.</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold shrink-0 transition-colors"
            >
              Thử lại
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {!coursesLoaded ? (
            [1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/9] bg-slate-200 dark:bg-slate-800" />
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
                  <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded w-full mt-4" />
                </div>
              </div>
            ))
          ) : filteredCourses.length === 0 ? (
            <div className="col-span-full py-14 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 px-4">
              <BookOpen className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Không tìm thấy khóa học phù hợp với bộ lọc hiện tại
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
              >
                Xem tất cả khóa học
              </button>
            </div>
          ) : (
            filteredCourses.map((course) => (
              <article
                key={course.id}
                onClick={() => setSelectedCourseDetail(course)}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-blue-700/50 dark:hover:border-blue-500/50 hover:shadow-sm transition-all duration-200 flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  {/* Thumbnail sạch, không phủ badge/pill */}
                  <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-800 overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>

                  {/* Nội dung thẻ khóa học */}
                  <div className="p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-blue-700 dark:text-blue-400 truncate">
                        {course.level}
                      </span>
                      {course.badge && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                          {course.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="font-semibold text-[15px] text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                      {course.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={course.teacherAvatar}
                          alt={course.teacher || 'Giảng viên'}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            const initials = encodeURIComponent(
                              (course.teacher || course.teacherName || 'GV').trim().slice(0, 2).toUpperCase()
                            );
                            e.currentTarget.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="16" fill="%231d4ed8"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="12" font-weight="bold">${initials}</text></svg>`;
                          }}
                          className="w-5 h-5 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                          {course.teacher}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{course.rating}</span>
                        <span className="text-slate-400">({course.reviewsCount})</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{course.lessonsCount} bài học</span>
                      <span aria-hidden="true">•</span>
                      <span>{course.durationHours} giờ</span>
                      <span aria-hidden="true">•</span>
                      <span>{Number(course.studentsCount || 0).toLocaleString('vi-VN')} học viên</span>
                    </div>
                  </div>
                </div>

                {/* Giá & CTA duy nhất, rõ ràng */}
                <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                      {Number(course.price || 0).toLocaleString('vi-VN')} đ
                    </div>
                    <div className="flex items-center gap-1.5 text-xs tabular-nums">
                      <span className="text-slate-400 line-through">
                        {Number(course.originalPrice || 0).toLocaleString('vi-VN')} đ
                      </span>
                      {course.discountPercent > 0 && (
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          -{course.discountPercent}%
                        </span>
                      )}
                    </div>
                  </div>

                  {renderCourseCta(course)}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {/* ======================================================== */}
      {/* 5. MODAL XEM CHI TIẾT KHÓA HỌC (QUICK VIEW)               */}
      {/* ======================================================== */}
      {selectedCourseDetail && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setSelectedCourseDetail(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-view-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 max-w-xl w-full max-h-[88vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg p-5 sm:p-6 space-y-5 animate-in zoom-in-95"
          >
            <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-blue-700 dark:text-blue-400">
                    {selectedCourseDetail.level}
                  </span>
                  {selectedCourseDetail.badge && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                      {selectedCourseDetail.badge}
                    </span>
                  )}
                </div>
                <h2 id="quick-view-title" className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  {selectedCourseDetail.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Giảng viên:{' '}
                  <strong className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedCourseDetail.teacher}
                  </strong>{' '}
                  {selectedCourseDetail.teacherTitle ? `(${selectedCourseDetail.teacherTitle})` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourseDetail(null)}
                aria-label="Đóng chi tiết khóa học"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-center text-xs">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">{selectedCourseDetail.lessonsCount} bài</div>
                <div className="text-slate-500 dark:text-slate-400">Nội dung</div>
              </div>
              <div className="border-x border-slate-200 dark:border-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">{selectedCourseDetail.durationHours} giờ</div>
                <div className="text-slate-500 dark:text-slate-400">Thời lượng</div>
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">★ {selectedCourseDetail.rating}</div>
                <div className="text-slate-500 dark:text-slate-400">{selectedCourseDetail.reviewsCount} đánh giá</div>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedCourseDetail.description}
            </p>

            {/* Quyền lợi */}
            {Array.isArray(selectedCourseDetail.perks) && selectedCourseDetail.perks.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Quyền lợi khóa học
                </h4>
                <div className="space-y-1.5">
                  {selectedCourseDetail.perks.map((perk, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Đề cương */}
            {Array.isArray(selectedCourseDetail.syllabus) && selectedCourseDetail.syllabus.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Đề cương chi tiết
                </h4>
                <div className="space-y-1.5">
                  {selectedCourseDetail.syllabus.map((s, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-blue-700 dark:text-blue-400">{s.chapter}: </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">{s.title}</span>
                      </div>
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">{s.lessons} bài</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer Modal */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {Number(selectedCourseDetail.price || 0).toLocaleString('vi-VN')} đ
                </span>
                <span className="text-xs text-slate-400 line-through ml-2 tabular-nums">
                  {Number(selectedCourseDetail.originalPrice || 0).toLocaleString('vi-VN')} đ
                </span>
              </div>
              <div className="flex gap-2">
                {isCourseOwned(selectedCourseDetail.id) ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourseDetail(null);
                      navigate('/hoc-vien');
                    }}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Đã sở hữu • Học ngay</span>
                  </button>
                ) : getPendingOrderForCourse(selectedCourseDetail.id) ? (
                  <button
                    type="button"
                    onClick={() => {
                      const pending = getPendingOrderForCourse(selectedCourseDetail.id);
                      const detail = selectedCourseDetail;
                      setSelectedCourseDetail(null);
                      handleOpenPendingOrderQr(pending, detail);
                    }}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors"
                  >
                    Chờ thanh toán (QR)
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleAddToCart(selectedCourseDetail);
                        setSelectedCourseDetail(null);
                      }}
                      className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
                    >
                      Thêm Vào Giỏ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleBuyNow(selectedCourseDetail);
                        setSelectedCourseDetail(null);
                      }}
                      className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
                    >
                      Mua Ngay
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 6. GIỎ HÀNG TRƯỢT (DRAWER SLIDE-OVER)                     */}
      {/* ======================================================== */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex justify-end"
          onClick={() => setIsCartOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Giỏ hàng khóa học"
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 w-full sm:max-w-md h-full border-l border-slate-200 dark:border-slate-800 shadow-lg flex flex-col justify-between animate-in slide-in-from-right-4"
          >
            <div className="p-5 sm:p-6 flex flex-col min-h-0 flex-1 space-y-4">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    Giỏ hàng của bạn ({cart.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Đóng giỏ hàng"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {checkoutSuccess ? (
                <div className="py-8 text-center space-y-3 my-auto">
                  <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Đơn hàng đang chờ thanh toán
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed px-2">
                    Đã tạo {checkoutOrderCount} đơn hàng. Quét mã QR Ngân hàng và chuyển khoản đúng nội dung để hệ thống tự động mở khóa khóa học.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    {qrOrders.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsQrModalOpen(true)}
                        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                      >
                        Mở Mã QR Thanh Toán
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsCartOpen(false);
                        setCheckoutSuccess(false);
                      }}
                      className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
                    >
                      Đóng
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
                  {cart.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 space-y-2">
                      <ShoppingCart className="w-8 h-8 mx-auto opacity-40" />
                      <p className="text-sm text-slate-500 dark:text-slate-400">Giỏ hàng đang trống</p>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex items-center justify-between gap-3"
                      >
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-14 h-10 rounded-md object-cover shrink-0 border border-slate-200 dark:border-slate-800"
                        />
                        <div className="min-w-0 flex-1">
                          <h5 className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                            {item.title}
                          </h5>
                          <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block mt-0.5 tabular-nums">
                            {Number(item.price || 0).toLocaleString('vi-VN')} đ
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFromCart(item.id)}
                          aria-label={`Xóa ${item.title} khỏi giỏ hàng`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {!checkoutSuccess && cart.length > 0 && (
              <div className="p-5 sm:p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 space-y-3 shrink-0">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      setCouponApplied(false);
                      setCouponDiscountValue(0);
                      setCouponTargetCourseId(null);
                    }}
                    placeholder="Nhập mã giảm giá"
                    aria-label="Mã giảm giá"
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono font-semibold uppercase focus:border-blue-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!couponCode.trim()) {
                        toast.warning('Vui lòng nhập mã giảm giá');
                        return;
                      }
                      try {
                        const res = await studentPortalService.validateCoupon({
                          code: couponCode.trim(),
                          amount: cartSubtotal,
                          courses: cart.map((item) => ({ id: item.id, price: item.price })),
                        });
                        if (res?.success && res?.data) {
                          if (Number(res.data.finalAmount ?? 0) <= 0) {
                            setCouponApplied(false);
                            setCouponDiscountValue(0);
                            setCouponTargetCourseId(null);
                            toast.warning('Mã giảm giá này làm số tiền thanh toán về 0đ, chưa hỗ trợ qua QR.');
                            return;
                          }
                          const disc = Number(res.data.discountAmount ?? 0);
                          setCouponDiscountValue(disc);
                          setCouponTargetCourseId(res.data.targetCourseId || cart[0]?.id || null);
                          setCouponApplied(true);
                          toast.success(`Đã áp dụng mã ${res.data.code} (-${disc.toLocaleString('vi-VN')}đ)`);
                          return;
                        }
                      } catch (err) {
                        setCouponApplied(false);
                        setCouponDiscountValue(0);
                        setCouponTargetCourseId(null);
                        toast.error(err.message || 'Mã giảm giá không hợp lệ hoặc đã hết hạn');
                      }
                    }}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Áp dụng
                  </button>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Tạm tính ({cart.length} khóa):</span>
                    <span className="tabular-nums">{cartSubtotal.toLocaleString('vi-VN')} đ</span>
                  </div>
                  {couponApplied && (
                    <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-medium">
                      <span>Mã giảm giá:</span>
                      <span className="tabular-nums">-{discountAmount.toLocaleString('vi-VN')} đ</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center font-bold text-sm pt-2 border-t border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                    <span>Tổng thanh toán:</span>
                    <span className="text-blue-700 dark:text-blue-400 text-base tabular-nums">
                      {cartTotal.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Hệ thống sẽ hiển thị mã QR Ngân hàng kèm nội dung chuyển khoản riêng để tự động mở khóa học ngay khi nhận tiền.
                </p>

                {coursesLoaded && sqlCourses.length === 0 && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    Chưa có khóa học đã xuất bản trong hệ thống để tạo đơn. Danh sách đang hiển thị chỉ dùng để xem trước.
                  </p>
                )}
                {coursesLoaded && sqlCourses.length > 0 && cartContainsUnavailableCourse && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    Giỏ hàng có khóa học xem trước không còn khả dụng. Vui lòng xóa khỏi giỏ và chọn lại khóa học từ hệ thống.
                  </p>
                )}

                <button
                  type="button"
                  onClick={async () => {
                    if (!isAuthenticated) {
                      redirectGuestToAuth(cart[0] || null, 'buy');
                      return;
                    }
                    if (user?.vaiTro === ROLES.TEACHER) {
                      toast.error('Tài khoản Giảng viên không được phép đăng ký khóa học! Chỉ tài khoản Học viên mới có quyền mua khóa học.');
                      navigate('/giang-vien');
                      return;
                    }
                    if (!coursesLoaded || sqlCourses.length === 0 || cartContainsUnavailableCourse) {
                      toast.error('Không thể tạo đơn vì giỏ hàng không có khóa học khả dụng từ hệ thống.');
                      return;
                    }
                    if (isCheckingOut) return;
                    setIsCheckingOut(true);
                    const createdOrders = [];
                    try {
                      for (let idx = 0; idx < cart.length; idx += 1) {
                        const item = cart[idx];
                        const useCouponForItem =
                          couponApplied &&
                          (couponTargetCourseId
                            ? String(item.id).toLowerCase() === String(couponTargetCourseId).toLowerCase()
                            : idx === 0);
                        const res = await studentPortalService.initQRPayment({
                          courseId: item.id,
                          couponCode: useCouponForItem ? couponCode.trim() : null,
                          paymentMethod: 'BANK',
                          returnPath: '/store',
                        });
                        const orderObj = res?.data?.order;
                        if (!res?.success || !orderObj || orderObj.status !== 'pending') {
                          throw new Error('Máy chủ chưa xác nhận trạng thái đơn hàng.');
                        }
                        createdOrders.push(orderObj);
                      }
                    } catch (err) {
                      if (createdOrders.length === 0) {
                        toast.error(err.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
                        setIsCheckingOut(false);
                        return;
                      }
                      setCart((current) => current.slice(createdOrders.length));
                      toast.warning(`Đã tạo ${createdOrders.length} đơn chờ thanh toán; các đơn còn lại chưa được tạo.`);
                    }
                    setCheckoutOrderCount(createdOrders.length);
                    setCheckoutSuccess(createdOrders.length > 0);
                    setIsCheckingOut(false);
                    if (createdOrders.length > 0) {
                      setQrOrders(createdOrders);
                      setIsQrModalOpen(true);
                      toast.info('Vui lòng quét mã QR Ngân hàng để hoàn tất thanh toán và tự động mở khóa khóa học.');
                    }
                  }}
                  disabled={isCheckingOut || !coursesLoaded || sqlCourses.length === 0 || cartContainsUnavailableCourse}
                  className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 disabled:cursor-wait text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>
                    {isCheckingOut
                      ? 'Đang tạo mã QR thanh toán…'
                      : coursesLoaded && sqlCourses.length === 0
                        ? 'Chưa có khóa học khả dụng'
                        : cartContainsUnavailableCourse
                          ? 'Cập nhật giỏ hàng để tiếp tục'
                          : 'Thanh Toán Qua QR Ngân Hàng'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <QrPaymentModal
        isOpen={isQrModalOpen}
        orders={qrOrders}
        onClose={() => setIsQrModalOpen(false)}
        onOrderPaid={(paidData) => {
          setQrOrders((prev) => {
            const next = prev.map((o) =>
              String(o.orderId).toLowerCase() === String(paidData.orderId).toLowerCase()
                ? { ...o, status: 'paid', paid: true, unlocked: true, transactionCode: paidData.transactionCode }
                : o
            );
            if (next.length > 0 && next.every((o) => o.paid && o.unlocked)) {
              setCheckoutSuccess(false);
            }
            return next;
          });
          setCart((prev) =>
            prev.filter((item) => String(item.id).toLowerCase() !== String(paidData.courseId || '').toLowerCase())
          );
          refreshStudentOwnership();
        }}
        onGoToLearning={() => {
          setIsQrModalOpen(false);
          setIsCartOpen(false);
          setCart([]);
          navigate(ROLE_HOME[user?.vaiTro] || '/hoc-vien');
        }}
      />

      {/* Modal cảnh báo quyền hạn đối với Giảng Viên */}
      {teacherWarningModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 text-center space-y-4 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mx-auto border border-rose-200 dark:border-rose-900">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Không Có Quyền Mua Khóa Học
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Bạn đang đăng nhập bằng <strong>Tài khoản Giảng Viên</strong>. Trang bán khóa học chỉ dành riêng cho Học viên đăng ký và thanh toán. Đang tự động chuyển bạn về cổng Giảng Viên...
            </p>
            <button
              type="button"
              onClick={() => navigate('/giang-vien')}
              className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
            >
              Về Cổng Giảng Viên Ngay
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 7. FOOTER CHÂN TRANG GỌN GÀNG                            */}
      {/* ======================================================== */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">TOEIC Master Store</span>
            <span aria-hidden="true">•</span>
            <span>Hotline: 1900 6868</span>
          </div>
          <div>© 2026 TOEIC Master System</div>
        </div>
      </footer>
    </div>
  );
}

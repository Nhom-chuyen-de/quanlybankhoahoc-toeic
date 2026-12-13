// src/mock/courses.js
// Dữ liệu đồng bộ trực tiếp từ SQL Server QuanLyDaoTao_HopNhat

export const mockCategories = [
  {
    "id": "885BC057-8578-48D2-817D-5DE48F1D340F",
    "name": "Luyện thi TOEIC 4 Kỹ Năng",
    "courseCount": 2,
    "createdAt": "20/11/2026",
    "description": "Danh mục Luyện thi TOEIC 4 Kỹ Năng"
  },
  {
    "id": "3A7C7069-E422-4AB7-B403-80D6FD1F096B",
    "name": "Luyện thi IELTS Academic",
    "courseCount": 1,
    "createdAt": "20/11/2026",
    "description": "Danh mục Luyện thi IELTS Academic"
  },
  {
    "id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "name": "luyen thi toeic cap toc",
    "courseCount": 7,
    "createdAt": "03/12/2026",
    "description": "Danh mục luyen thi toeic cap toc"
  }
];

export const mockCoursesList = [
  {
    "id": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "title": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
    "category": "luyen thi toeic cap toc",
    "categoryId": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "level": "advanced",
    "examType": "TOEIC",
    "price": 20000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "Co ban",
    "targetScore": 800,
    "format": "self_paced",
    "durationHours": 20,
    "accessDays": 180,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Nguyễn Minh Quân",
    "updatedAt": "12/12/2026 19:07",
    "createdAt": "12/12/2026 18:49",
    "description": "Khóa luyện đề tổng hợp TOEIC hướng tới mục tiêu 800+, kết hợp Listening và Reading, quản lý thời gian và phân tích câu hỏi suy luận bằng đề thực hành.",
    "targetOutput": "Mục tiêu đầu ra 800",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 5,
    "chapters": [],
    "classes": [
      {
        "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
        "name": "Lớp TOEIC Luyện đề mục tiêu 800+",
        "teacher": "Nguyễn Minh Quân",
        "enrolled": 5,
        "maxStudents": 20,
        "startDate": "12/12/2026",
        "endDate": "12/03/2027",
        "status": "ongoing"
      }
    ],
    "students": [
      {
        "id": "01FE5C61-17AE-42A5-AE7E-8931AF517858",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "E1065D2C-B89A-4924-82B2-26DF61591DE9",
        "status": "active"
      },
      {
        "id": "B199483B-C226-4F10-B24D-AD922913786F",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "F613C5FB-BB4F-44CD-B05D-49CA96AB0546",
        "status": "active"
      },
      {
        "id": "1A8F7CC7-ED9D-497B-842D-B2B0DECA9F72",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "1875A7C9-66AD-4DA2-8293-4EAB7F195A44",
        "status": "completed"
      },
      {
        "id": "CA630B56-D884-4B09-9EE8-D23506A503E5",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5",
        "status": "active"
      },
      {
        "id": "22ABE723-5811-4616-9E9D-E69951957F2A",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "F0AEC136-278D-4E2C-8A3F-06E581BF5C27",
        "status": "active"
      }
    ]
  },
  {
    "id": "11111111-1111-4111-8111-111111111101",
    "title": "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
    "category": "Luyện thi TOEIC 4 Kỹ Năng",
    "categoryId": "885BC057-8578-48D2-817D-5DE48F1D340F",
    "level": "intermediate",
    "examType": "TOEIC",
    "price": 1500000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "TOEIC 400+",
    "targetScore": 650,
    "format": "hybrid",
    "durationHours": 45,
    "accessDays": 365,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Giang Vien Demo",
    "updatedAt": "20/11/2026 17:15",
    "createdAt": "20/11/2026 17:15",
    "description": "Khóa học chiến thuật giải đề TOEIC ETS chuẩn quốc tế, nắm vững 7 Parts Listening & Reading và bộ từ vựng ăn điểm 650-750+.",
    "targetOutput": "Mục tiêu đầu ra 650",
    "totalLessons": 4,
    "totalDuration": "1 giờ 30 phút",
    "enrolledCount": 1,
    "chapters": [
      {
        "id": "22222222-2222-4222-8222-222222222201",
        "title": "Chương 1: Chiến thuật Listening Part 1 & Part 2",
        "description": "Phương pháp loại trừ bẫy âm thanh và câu hỏi Wh-Questions",
        "order": 1,
        "lessons": [
          {
            "id": "33333333-3333-4333-8333-333333333301",
            "title": "Bài 1: Bí quyết xử lý tranh tả người & tả vật trong TOEIC Part 1",
            "type": "video",
            "duration": 15,
            "hasAttachment": true
          },
          {
            "id": "33333333-3333-4333-8333-333333333302",
            "title": "Bài 2: Tuyệt chiêu bắt câu trả lời gián tiếp trong TOEIC Part 2",
            "type": "video",
            "duration": 20,
            "hasAttachment": true
          }
        ]
      },
      {
        "id": "22222222-2222-4222-8222-222222222202",
        "title": "Chương 2: Kỹ năng Skimming & Scanning Reading Part 5, 6, 7",
        "description": "Ngữ pháp trọng tâm và đọc hiểu đoạn văn đôi/ba",
        "order": 2,
        "lessons": [
          {
            "id": "33333333-3333-4333-8333-333333333303",
            "title": "Bài 3: Hệ thống Từ loại & Chia động từ siêu tốc trong 10 giây (Part 5)",
            "type": "video",
            "duration": 25,
            "hasAttachment": true
          },
          {
            "id": "33333333-3333-4333-8333-333333333304",
            "title": "Bài 4: Chiến thuật giải nhanh đoạn văn kép & ba (Double/Triple Passages - Part 7)",
            "type": "reading",
            "duration": 30,
            "hasAttachment": true
          }
        ]
      }
    ],
    "classes": [
      {
        "id": "44444444-4444-4444-8444-444444444401",
        "name": "TOEIC-650-K26A",
        "teacher": "Giang Vien Demo",
        "enrolled": 1,
        "maxStudents": 35,
        "startDate": "21/10/2026",
        "endDate": "19/01/2027",
        "status": "ongoing"
      }
    ],
    "students": [
      {
        "id": "77777777-7777-4777-8777-777777777701",
        "name": "Hoc Vien Demo",
        "email": "student@demo.local",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "05/11/2026",
        "expireDate": "05/11/2027",
        "progress": 50,
        "orderId": "66666666-6666-4666-8666-666666666601",
        "status": "active"
      }
    ]
  },
  {
    "id": "11111111-1111-4111-8111-111111111102",
    "title": "TOEIC Master 800+ Toàn Diện & Giải Đề Thực Chiến",
    "category": "Luyện thi TOEIC 4 Kỹ Năng",
    "categoryId": "885BC057-8578-48D2-817D-5DE48F1D340F",
    "level": "advanced",
    "examType": "TOEIC",
    "price": 2200000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "TOEIC 600+",
    "targetScore": 800,
    "format": "self_paced",
    "durationHours": 60,
    "accessDays": 365,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Giang Vien Demo",
    "updatedAt": "20/11/2026 17:15",
    "createdAt": "20/11/2026 17:15",
    "description": "Chinh phục mốc 800-900+ TOEIC với bộ đề ETS mới nhất, phân tích bẫy Part 3, 4, 7 và luyện phản xạ tốc độ cao.",
    "targetOutput": "Mục tiêu đầu ra 800",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 0,
    "chapters": [
      {
        "id": "22222222-2222-4222-8222-222222222203",
        "title": "Chương 1: Chuyên đề Bẫy hội thoại Part 3 & Bài nói chuyện Part 4",
        "description": "Kỹ thuật đọc trước câu hỏi và bắt từ khóa đồng nghĩa (Paraphrasing)",
        "order": 1,
        "lessons": []
      }
    ],
    "classes": [
      {
        "id": "44444444-4444-4444-8444-444444444402",
        "name": "TOEIC-800-K26B",
        "teacher": "Giang Vien Demo",
        "enrolled": 0,
        "maxStudents": 30,
        "startDate": "27/11/2026",
        "endDate": "18/02/2027",
        "status": "upcoming"
      }
    ],
    "students": []
  },
  {
    "id": "11111111-1111-4111-8111-111111111103",
    "title": "IELTS Academic 6.5+ Foundation to Intensive",
    "category": "Luyện thi IELTS Academic",
    "categoryId": "3A7C7069-E422-4AB7-B403-80D6FD1F096B",
    "level": "intermediate",
    "examType": "IELTS",
    "price": 3200000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "IELTS 4.5+",
    "targetScore": 6.5,
    "format": "hybrid",
    "durationHours": 72,
    "accessDays": 365,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Giang Vien Demo",
    "updatedAt": "20/11/2026 17:15",
    "createdAt": "20/11/2026 17:15",
    "description": "Lộ trình bài bản 4 kỹ năng Nghe - Nói - Đọc - Viết chuẩn Cambridge, chấm chữa Writing Task 1 & 2 chi tiết.",
    "targetOutput": "Mục tiêu đầu ra 6.5",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 0,
    "chapters": [],
    "classes": [],
    "students": []
  },
  {
    "id": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "title": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
    "category": "luyen thi toeic cap toc",
    "categoryId": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "level": "intermediate",
    "examType": "TOEIC",
    "price": 18000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "Co ban",
    "targetScore": 650,
    "format": "self_paced",
    "durationHours": 16,
    "accessDays": 180,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Trần Thị Thu Hà",
    "updatedAt": "12/12/2026 19:07",
    "createdAt": "12/12/2026 18:49",
    "description": "Khóa học luyện đọc TOEIC Part 6–7, thực hành hoàn thành đoạn văn, đọc lướt, xác định ý chính và đối chiếu thông tin trong nhiều văn bản.",
    "targetOutput": "Mục tiêu đầu ra 650",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 5,
    "chapters": [],
    "classes": [
      {
        "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
        "name": "Lớp TOEIC Đọc hiểu Part 6–7",
        "teacher": "Trần Thị Thu Hà",
        "enrolled": 5,
        "maxStudents": 20,
        "startDate": "12/12/2026",
        "endDate": "12/03/2027",
        "status": "ongoing"
      }
    ],
    "students": [
      {
        "id": "4E310A28-2FD6-45E2-AA7C-2377062C76E1",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "7E3E37B7-4E50-482B-9C39-D8F07EDEC986",
        "status": "active"
      },
      {
        "id": "2DDFB007-8347-4B0C-B70F-4557900FE0CA",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "69B1EE58-5958-4600-901A-5DAD987BA9B5",
        "status": "active"
      },
      {
        "id": "F7DBD56E-4A83-49B4-B149-7F584668EF3F",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B",
        "status": "active"
      },
      {
        "id": "6B95CA82-65DE-461A-9833-D66617D3C17E",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "0C3C99A0-9D16-495C-9455-2FE54295B51A",
        "status": "active"
      },
      {
        "id": "859B0928-7F76-4E03-8627-F2036F8DD488",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "ACD41D45-1D07-41AD-B0D2-FAA7B1D14731",
        "status": "active"
      }
    ]
  },
  {
    "id": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "title": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
    "category": "luyen thi toeic cap toc",
    "categoryId": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "level": "intermediate",
    "examType": "TOEIC",
    "price": 16000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "Co ban",
    "targetScore": 600,
    "format": "self_paced",
    "durationHours": 15,
    "accessDays": 180,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Nguyễn Minh Quân",
    "updatedAt": "12/12/2026 19:07",
    "createdAt": "12/12/2026 18:49",
    "description": "Khóa học TOEIC mẫu tập trung vào ngữ pháp Part 5, gồm cấu trúc câu, từ loại, hòa hợp chủ vị, liên từ và mệnh đề. Bài học giúp học viên chọn đáp án đúng theo ngữ cảnh.",
    "targetOutput": "Mục tiêu đầu ra 600",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 5,
    "chapters": [],
    "classes": [
      {
        "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
        "name": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
        "teacher": "Nguyễn Minh Quân",
        "enrolled": 5,
        "maxStudents": 20,
        "startDate": "12/12/2026",
        "endDate": "12/03/2027",
        "status": "ongoing"
      }
    ],
    "students": [
      {
        "id": "CA89C179-148F-4226-85D5-4AFC2926B52B",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "4347598D-3F17-4521-AAAF-7CB3BC9B1E8E",
        "status": "active"
      },
      {
        "id": "99633CFA-7C99-4669-A470-6EC5F9F44ED0",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "D1B09EFA-BCF0-4358-83FC-316E5493DAD4",
        "status": "active"
      },
      {
        "id": "5F5739AA-5536-474E-B5CE-78508BD2A366",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "0B990524-73FD-4D24-B00C-961D31493C29",
        "status": "active"
      },
      {
        "id": "AB4FDFD1-4862-48EB-A52C-AC030115B659",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "FC3F042D-C5A4-4780-AEEE-CCA67754BFAD",
        "status": "active"
      },
      {
        "id": "54691683-FAF8-424A-B8A7-C0C796A7BF07",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "F892E996-A03C-4BEF-8946-332EAE5F0694",
        "status": "active"
      }
    ]
  },
  {
    "id": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "title": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
    "category": "luyen thi toeic cap toc",
    "categoryId": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "level": "intermediate",
    "examType": "TOEIC",
    "price": 14000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "Co ban",
    "targetScore": 550,
    "format": "self_paced",
    "durationHours": 14,
    "accessDays": 180,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Lê Quốc Bảo",
    "updatedAt": "12/12/2026 19:07",
    "createdAt": "12/12/2026 18:49",
    "description": "Khóa học luyện nghe TOEIC Part 3–4, tập trung theo dõi người nói, mục đích, thời gian, địa điểm và thông tin chính trong hội thoại, thông báo và bài nói ngắn.",
    "targetOutput": "Mục tiêu đầu ra 550",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 5,
    "chapters": [],
    "classes": [
      {
        "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
        "name": "Lớp TOEIC Nghe Part 3–4",
        "teacher": "Lê Quốc Bảo",
        "enrolled": 5,
        "maxStudents": 20,
        "startDate": "12/12/2026",
        "endDate": "12/03/2027",
        "status": "ongoing"
      }
    ],
    "students": [
      {
        "id": "1A7EA04E-2D2B-4797-AD2A-234A0A165864",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "E3FB54BE-0884-44CE-B521-C30112FA1327",
        "status": "active"
      },
      {
        "id": "BE0E6913-B084-44DA-94A3-5A8A1444BA4E",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "64D75691-4A0C-4148-BC90-2D39A6C2C7DF",
        "status": "active"
      },
      {
        "id": "2DA40ADC-8EED-43A7-985D-90811667BC6A",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "5D263CFE-63D4-44BB-8B9F-A4E13D778889",
        "status": "active"
      },
      {
        "id": "71334852-5886-4D6C-BFD3-99DB885C6049",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "375C4838-1479-4630-A8C6-0894CA631ACF",
        "status": "active"
      },
      {
        "id": "995A9BE2-7673-4DEF-866B-C15B22F6B61F",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4",
        "status": "active"
      }
    ]
  },
  {
    "id": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "title": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
    "category": "luyen thi toeic cap toc",
    "categoryId": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "level": "beginner",
    "examType": "TOEIC",
    "price": 12000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "Co ban",
    "targetScore": 450,
    "format": "self_paced",
    "durationHours": 12,
    "accessDays": 180,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Trần Thị Thu Hà",
    "updatedAt": "12/12/2026 19:07",
    "createdAt": "12/12/2026 18:49",
    "description": "Khóa học luyện nghe TOEIC Part 1–2, rèn khả năng nhận diện hành động trong tranh và phản xạ với câu hỏi ngắn, câu hỏi Wh-, Yes/No và câu hỏi lựa chọn.",
    "targetOutput": "Mục tiêu đầu ra 450",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 5,
    "chapters": [],
    "classes": [
      {
        "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
        "name": "Lớp TOEIC Nghe Part 1–2",
        "teacher": "Trần Thị Thu Hà",
        "enrolled": 5,
        "maxStudents": 20,
        "startDate": "12/12/2026",
        "endDate": "12/03/2027",
        "status": "ongoing"
      }
    ],
    "students": [
      {
        "id": "9396F5B0-C835-4FAD-A828-24C54934A19A",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "81AAD190-95CB-440C-A69F-7AD2A1E00A06",
        "status": "active"
      },
      {
        "id": "65B2DE04-1EAA-46A3-AAC3-5F374538D27D",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "EE61D1A5-5069-4F03-98CA-DCDDC19D962B",
        "status": "active"
      },
      {
        "id": "8D96E9A7-6AE0-47BE-A772-E4A79C300FEA",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "3946F161-712F-43CD-B2C1-314149ED0CF6",
        "status": "active"
      },
      {
        "id": "F7FED626-8F89-415C-A7A1-E69913255046",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "74FEB3EE-4FCB-406E-9C81-DAB5998F52A4",
        "status": "active"
      },
      {
        "id": "11727077-0394-45E4-BA41-F222F0EB0464",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "BDD07471-90F7-4EF3-81EA-469D1FF08C0E",
        "status": "active"
      }
    ]
  },
  {
    "id": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "title": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
    "category": "luyen thi toeic cap toc",
    "categoryId": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "level": "beginner",
    "examType": "TOEIC",
    "price": 10000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "Co ban",
    "targetScore": 350,
    "format": "self_paced",
    "durationHours": 10,
    "accessDays": 180,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Nguyễn Minh Quân",
    "updatedAt": "12/12/2026 19:07",
    "createdAt": "12/12/2026 18:49",
    "description": "Khóa học nền tảng TOEIC 350+, củng cố từ vựng công việc, cấu trúc câu, từ loại và ngữ pháp cơ bản qua các tình huống quen thuộc.",
    "targetOutput": "Mục tiêu đầu ra 350",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 5,
    "chapters": [],
    "classes": [
      {
        "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
        "name": "Lớp TOEIC Nền tảng 350+",
        "teacher": "Nguyễn Minh Quân",
        "enrolled": 5,
        "maxStudents": 20,
        "startDate": "12/12/2026",
        "endDate": "12/03/2027",
        "status": "ongoing"
      }
    ],
    "students": [
      {
        "id": "8724A5A4-2268-4A38-8455-5CADD46A58C7",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "DE59A072-C8E2-4173-ADCE-29439A0768DE",
        "status": "active"
      },
      {
        "id": "4F154035-C303-4189-ADDB-9E7ADCFB283E",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A",
        "status": "active"
      },
      {
        "id": "AB3326CF-E06C-429C-93CC-BED84F504E92",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "C795F952-7877-483E-8159-257631B3BC17",
        "status": "active"
      },
      {
        "id": "87875FCE-AAF1-40E5-8779-F059EAB74AAA",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "11EF4844-9584-412D-9A58-79207110BC78",
        "status": "active"
      },
      {
        "id": "8E14BFF4-5A75-40DC-8DA0-FA80EF12A8EF",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "F878B093-ED46-4820-8ED5-237FF7B34B17",
        "status": "active"
      }
    ]
  },
  {
    "id": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "title": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
    "category": "luyen thi toeic cap toc",
    "categoryId": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "level": "advanced",
    "examType": "TOEIC",
    "price": 19000,
    "status": "published",
    "thumbnailUrl": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "entryLevel": "Co ban",
    "targetScore": 700,
    "format": "self_paced",
    "durationHours": 18,
    "accessDays": 180,
    "isVisible": true,
    "moderationStatus": "approved",
    "creator": "Lê Quốc Bảo",
    "updatedAt": "12/12/2026 19:07",
    "createdAt": "12/12/2026 18:49",
    "description": "Khóa học TOEIC mẫu tập trung vào từ vựng thương mại, công sở và dịch vụ. Học viên thực hành từ vựng về đơn hàng, vận chuyển, hóa đơn, họp hành và chăm sóc khách hàng.",
    "targetOutput": "Mục tiêu đầu ra 700",
    "totalLessons": 0,
    "totalDuration": "0 giờ 0 phút",
    "enrolledCount": 5,
    "chapters": [],
    "classes": [
      {
        "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
        "name": "Lớp TOEIC Từ vựng thương mại 700+",
        "teacher": "Lê Quốc Bảo",
        "enrolled": 5,
        "maxStudents": 20,
        "startDate": "12/12/2026",
        "endDate": "12/03/2027",
        "status": "ongoing"
      }
    ],
    "students": [
      {
        "id": "AE209149-6E4F-400F-8CD4-B35324ACF262",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "BE203107-05D0-47DE-8747-E09CC0C1AAAF",
        "status": "active"
      },
      {
        "id": "ECD8792A-9808-443F-ACB0-BF132D2DD3D5",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "F98B7467-388F-42E0-8335-F7D09EC316CE",
        "status": "active"
      },
      {
        "id": "E1E3ADF1-652F-4697-BA02-CD7F3A9EC096",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "91A54D9B-759D-4E30-A038-02F7D6ADD1B3",
        "status": "active"
      },
      {
        "id": "96808CA6-8D00-42F7-9E12-EBA4CF69D5CD",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "19B647B8-4CC9-465D-B66C-BD528E0FE407",
        "status": "active"
      },
      {
        "id": "BDE33D26-52D6-4026-A045-F7346728F54A",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        "startDate": "12/12/2026",
        "expireDate": "10/06/2027",
        "progress": 0,
        "orderId": "BC9A42BF-0A1F-45CB-BC67-085B845D9D0A",
        "status": "active"
      }
    ]
  }
];

export const mockClassesList = [
  {
    "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "name": "Lớp TOEIC Nền tảng 350+",
    "courseId": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
    "teacher": "Nguyễn Minh Quân",
    "enrolled": 5,
    "maxStudents": 20,
    "startDate": "12/12/2026",
    "endDate": "12/03/2027",
    "status": "ongoing",
    "room": "P.DEMO-03",
    "onlineLink": null,
    "note": "Lịch học: 3 buổi, 0 tài liệu, 0 bài tập",
    "students": [
      {
        "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "targetScore": 350,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "targetScore": 350,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "targetScore": 350,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "targetScore": 350,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "targetScore": 350,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      }
    ]
  },
  {
    "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "name": "Lớp TOEIC Từ vựng thương mại 700+",
    "courseId": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
    "teacher": "Lê Quốc Bảo",
    "enrolled": 5,
    "maxStudents": 20,
    "startDate": "12/12/2026",
    "endDate": "12/03/2027",
    "status": "ongoing",
    "room": "P.DEMO-07",
    "onlineLink": null,
    "note": "Lịch học: 3 buổi, 0 tài liệu, 0 bài tập",
    "students": [
      {
        "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "targetScore": 700,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "targetScore": 700,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "targetScore": 700,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "targetScore": 700,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "targetScore": 700,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      }
    ]
  },
  {
    "id": "44444444-4444-4444-8444-444444444401",
    "name": "TOEIC-650-K26A",
    "courseId": "11111111-1111-4111-8111-111111111101",
    "courseName": "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
    "teacher": "Giang Vien Demo",
    "enrolled": 1,
    "maxStudents": 35,
    "startDate": "21/10/2026",
    "endDate": "19/01/2027",
    "status": "ongoing",
    "room": "Phòng A201",
    "onlineLink": "https://meet.google.com/toeic-k26a-01",
    "note": "Lịch học: 5 buổi, 2 tài liệu, 2 bài tập",
    "students": [
      {
        "id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
        "name": "Hoc Vien Demo",
        "email": "student@demo.local",
        "targetScore": 700,
        "enrolledAt": "20/11/2026",
        "status": "studying"
      }
    ]
  },
  {
    "id": "44444444-4444-4444-8444-444444444402",
    "name": "TOEIC-800-K26B",
    "courseId": "11111111-1111-4111-8111-111111111102",
    "courseName": "TOEIC Master 800+ Toàn Diện & Giải Đề Thực Chiến",
    "teacher": "Giang Vien Demo",
    "enrolled": 0,
    "maxStudents": 30,
    "startDate": "27/11/2026",
    "endDate": "18/02/2027",
    "status": "upcoming",
    "room": null,
    "onlineLink": null,
    "note": "Lịch học: 0 buổi, 0 tài liệu, 0 bài tập",
    "students": []
  },
  {
    "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "name": "Lớp TOEIC Nghe Part 1–2",
    "courseId": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
    "teacher": "Trần Thị Thu Hà",
    "enrolled": 5,
    "maxStudents": 20,
    "startDate": "12/12/2026",
    "endDate": "12/03/2027",
    "status": "ongoing",
    "room": "P.DEMO-04",
    "onlineLink": null,
    "note": "Lịch học: 3 buổi, 0 tài liệu, 0 bài tập",
    "students": [
      {
        "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "targetScore": 450,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "targetScore": 450,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "targetScore": 450,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "targetScore": 450,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "targetScore": 450,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      }
    ]
  },
  {
    "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "name": "Lớp TOEIC Đọc hiểu Part 6–7",
    "courseId": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
    "teacher": "Trần Thị Thu Hà",
    "enrolled": 5,
    "maxStudents": 20,
    "startDate": "12/12/2026",
    "endDate": "12/03/2027",
    "status": "ongoing",
    "room": "P.DEMO-01",
    "onlineLink": null,
    "note": "Lịch học: 3 buổi, 0 tài liệu, 0 bài tập",
    "students": [
      {
        "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "targetScore": 650,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "targetScore": 650,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "targetScore": 650,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "targetScore": 650,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "targetScore": 650,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      }
    ]
  },
  {
    "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "name": "Lớp TOEIC Luyện đề mục tiêu 800+",
    "courseId": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
    "teacher": "Nguyễn Minh Quân",
    "enrolled": 5,
    "maxStudents": 20,
    "startDate": "12/12/2026",
    "endDate": "12/03/2027",
    "status": "ongoing",
    "room": "P.DEMO-02",
    "onlineLink": null,
    "note": "Lịch học: 3 buổi, 0 tài liệu, 0 bài tập",
    "students": [
      {
        "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "targetScore": 800,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "targetScore": 800,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "targetScore": 800,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "targetScore": 800,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "targetScore": 800,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      }
    ]
  },
  {
    "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "name": "Lớp TOEIC Nghe Part 3–4",
    "courseId": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
    "teacher": "Lê Quốc Bảo",
    "enrolled": 5,
    "maxStudents": 20,
    "startDate": "12/12/2026",
    "endDate": "12/03/2027",
    "status": "ongoing",
    "room": "P.DEMO-05",
    "onlineLink": null,
    "note": "Lịch học: 3 buổi, 0 tài liệu, 0 bài tập",
    "students": [
      {
        "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "targetScore": 550,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "targetScore": 550,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "targetScore": 550,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "targetScore": 550,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "targetScore": 550,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      }
    ]
  },
  {
    "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "name": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
    "courseId": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
    "teacher": "Nguyễn Minh Quân",
    "enrolled": 5,
    "maxStudents": 20,
    "startDate": "12/12/2026",
    "endDate": "12/03/2027",
    "status": "ongoing",
    "room": "P.DEMO-06",
    "onlineLink": null,
    "note": "Lịch học: 3 buổi, 0 tài liệu, 0 bài tập",
    "students": [
      {
        "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
        "name": "Võ Gia Bảo",
        "email": "hv.demo.20261212.05@example.invalid",
        "targetScore": 600,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
        "name": "Lê Hoàng Nam",
        "email": "hv.demo.20261212.03@example.invalid",
        "targetScore": 600,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
        "name": "Trần Thị Bích Ngọc",
        "email": "hv.demo.20261212.02@example.invalid",
        "targetScore": 600,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
        "name": "Nguyễn Minh Anh",
        "email": "hv.demo.20261212.01@example.invalid",
        "targetScore": 600,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      },
      {
        "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
        "name": "Phạm Thảo Vy",
        "email": "hv.demo.20261212.04@example.invalid",
        "targetScore": 600,
        "enrolledAt": "12/12/2026",
        "status": "studying"
      }
    ]
  }
];

export const mockCourseEnrollments = mockCoursesList[0]?.students || [];

export const mockCourseStats = {
  "total": 10,
  "published": 10,
  "pending": 0,
  "draft": 0
};

export const mockModerationItems = [
  {
    "id": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "courseTitle": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
    "teacher": "Nguyễn Minh Quân",
    "status": "approved",
    "submittedAt": "12/12/2026 19:07"
  },
  {
    "id": "11111111-1111-4111-8111-111111111101",
    "courseTitle": "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
    "teacher": "Giang Vien Demo",
    "status": "approved",
    "submittedAt": "20/11/2026 17:15"
  },
  {
    "id": "11111111-1111-4111-8111-111111111102",
    "courseTitle": "TOEIC Master 800+ Toàn Diện & Giải Đề Thực Chiến",
    "teacher": "Giang Vien Demo",
    "status": "approved",
    "submittedAt": "20/11/2026 17:15"
  },
  {
    "id": "11111111-1111-4111-8111-111111111103",
    "courseTitle": "IELTS Academic 6.5+ Foundation to Intensive",
    "teacher": "Giang Vien Demo",
    "status": "approved",
    "submittedAt": "20/11/2026 17:15"
  },
  {
    "id": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "courseTitle": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
    "teacher": "Trần Thị Thu Hà",
    "status": "approved",
    "submittedAt": "12/12/2026 19:07"
  },
  {
    "id": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "courseTitle": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
    "teacher": "Nguyễn Minh Quân",
    "status": "approved",
    "submittedAt": "12/12/2026 19:07"
  },
  {
    "id": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "courseTitle": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
    "teacher": "Lê Quốc Bảo",
    "status": "approved",
    "submittedAt": "12/12/2026 19:07"
  },
  {
    "id": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "courseTitle": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
    "teacher": "Trần Thị Thu Hà",
    "status": "approved",
    "submittedAt": "12/12/2026 19:07"
  },
  {
    "id": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "courseTitle": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
    "teacher": "Nguyễn Minh Quân",
    "status": "approved",
    "submittedAt": "12/12/2026 19:07"
  },
  {
    "id": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "courseTitle": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
    "teacher": "Lê Quốc Bảo",
    "status": "approved",
    "submittedAt": "12/12/2026 19:07"
  }
];

export const pendingModerationCount = 0;

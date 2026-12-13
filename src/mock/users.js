// src/mock/users.js
// Dữ liệu đồng bộ trực tiếp từ SQL Server QuanLyDaoTao_HopNhat

export const mockUsers = [
  {
    "id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "name": "Hoc Vien Demo",
    "email": "student@demo.local",
    "phone": "",
    "role": "student",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "15/11/2026 00:28",
    "lastLogin": "29/11/2026 17:57",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản hoc vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "44444444-4444-4444-8444-444444444401",
        "courseName": "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
        "classCode": "TOEIC-650-K26A",
        "studentsCount": 1,
        "schedule": "21/10/2026 - 19/01/2027",
        "startDate": "21/10/2026",
        "status": "ongoing"
      }
    ],
    "orders": [
      {
        "id": "66666666-6666-4666-8666-666666666601",
        "courseName": "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
        "amount": 1200000,
        "date": "20/11/2026",
        "status": "paid"
      }
    ]
  },
  {
    "id": "9C505DC1-F67A-406B-96CC-3CD357F1B051",
    "name": "Administrator",
    "email": "admin@demo.local",
    "phone": "",
    "role": "admin",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "15/11/2026 00:28",
    "lastLogin": "15/11/2026 00:28",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản quan tri vien đồng bộ từ SQL Server",
    "classes": [],
    "orders": []
  },
  {
    "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "name": "Võ Gia Bảo",
    "email": "hv.demo.20261212.05@example.invalid",
    "phone": "",
    "role": "student",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "12/12/2026 18:49",
    "lastLogin": "13/12/2026 11:37",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản hoc vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "classCode": "Lớp TOEIC Nền tảng 350+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "classCode": "Lớp TOEIC Từ vựng thương mại 700+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "classCode": "Lớp TOEIC Nghe Part 1–2",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "classCode": "Lớp TOEIC Đọc hiểu Part 6–7",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "classCode": "Lớp TOEIC Luyện đề mục tiêu 800+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "classCode": "Lớp TOEIC Nghe Part 3–4",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "classCode": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      }
    ],
    "orders": [
      {
        "id": "E1065D2C-B89A-4924-82B2-26DF61591DE9",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "amount": 20000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "3946F161-712F-43CD-B2C1-314149ED0CF6",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "amount": 12000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "4347598D-3F17-4521-AAAF-7CB3BC9B1E8E",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "amount": 16000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "amount": 18000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "19B647B8-4CC9-465D-B66C-BD528E0FE407",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "amount": 19000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "E3FB54BE-0884-44CE-B521-C30112FA1327",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "amount": 14000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "amount": 10000,
        "date": "12/12/2026",
        "status": "paid"
      }
    ]
  },
  {
    "id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "name": "Lê Quốc Bảo",
    "email": "gv.demo.20261212.03@example.invalid",
    "phone": "",
    "role": "teacher",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "12/12/2026 18:49",
    "lastLogin": "13/12/2026 11:37",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản giang vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "classCode": "Lớp TOEIC Từ vựng thương mại 700+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "classCode": "Lớp TOEIC Nghe Part 3–4",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      }
    ],
    "orders": []
  },
  {
    "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "name": "Lê Hoàng Nam",
    "email": "hv.demo.20261212.03@example.invalid",
    "phone": "",
    "role": "student",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "12/12/2026 18:49",
    "lastLogin": "13/12/2026 11:37",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản hoc vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "classCode": "Lớp TOEIC Nền tảng 350+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "classCode": "Lớp TOEIC Từ vựng thương mại 700+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "classCode": "Lớp TOEIC Nghe Part 1–2",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "classCode": "Lớp TOEIC Đọc hiểu Part 6–7",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "classCode": "Lớp TOEIC Luyện đề mục tiêu 800+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "classCode": "Lớp TOEIC Nghe Part 3–4",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "classCode": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      }
    ],
    "orders": [
      {
        "id": "F0AEC136-278D-4E2C-8A3F-06E581BF5C27",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "amount": 20000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "F878B093-ED46-4820-8ED5-237FF7B34B17",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "amount": 10000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "64D75691-4A0C-4148-BC90-2D39A6C2C7DF",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "amount": 14000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "0C3C99A0-9D16-495C-9455-2FE54295B51A",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "amount": 18000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "BDD07471-90F7-4EF3-81EA-469D1FF08C0E",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "amount": 12000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "FC3F042D-C5A4-4780-AEEE-CCA67754BFAD",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "amount": 16000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "BE203107-05D0-47DE-8747-E09CC0C1AAAF",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "amount": 19000,
        "date": "12/12/2026",
        "status": "paid"
      }
    ]
  },
  {
    "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "name": "Trần Thị Bích Ngọc",
    "email": "hv.demo.20261212.02@example.invalid",
    "phone": "",
    "role": "student",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "12/12/2026 18:49",
    "lastLogin": "13/12/2026 11:37",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản hoc vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "classCode": "Lớp TOEIC Nền tảng 350+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "classCode": "Lớp TOEIC Từ vựng thương mại 700+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "classCode": "Lớp TOEIC Nghe Part 1–2",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "classCode": "Lớp TOEIC Đọc hiểu Part 6–7",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "classCode": "Lớp TOEIC Luyện đề mục tiêu 800+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "classCode": "Lớp TOEIC Nghe Part 3–4",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "classCode": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      }
    ],
    "orders": [
      {
        "id": "91A54D9B-759D-4E30-A038-02F7D6ADD1B3",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "amount": 19000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "DE59A072-C8E2-4173-ADCE-29439A0768DE",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "amount": 10000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "D1B09EFA-BCF0-4358-83FC-316E5493DAD4",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "amount": 16000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "amount": 20000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "5D263CFE-63D4-44BB-8B9F-A4E13D778889",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "amount": 14000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "EE61D1A5-5069-4F03-98CA-DCDDC19D962B",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "amount": 12000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "ACD41D45-1D07-41AD-B0D2-FAA7B1D14731",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "amount": 18000,
        "date": "12/12/2026",
        "status": "paid"
      }
    ]
  },
  {
    "id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "name": "Trần Thị Thu Hà",
    "email": "gv.demo.20261212.02@example.invalid",
    "phone": "",
    "role": "teacher",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "12/12/2026 18:49",
    "lastLogin": "13/12/2026 11:37",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản giang vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "classCode": "Lớp TOEIC Nghe Part 1–2",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "classCode": "Lớp TOEIC Đọc hiểu Part 6–7",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      }
    ],
    "orders": []
  },
  {
    "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "name": "Nguyễn Minh Anh",
    "email": "hv.demo.20261212.01@example.invalid",
    "phone": "",
    "role": "student",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "12/12/2026 18:49",
    "lastLogin": "13/12/2026 11:37",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản hoc vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "classCode": "Lớp TOEIC Nền tảng 350+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "classCode": "Lớp TOEIC Từ vựng thương mại 700+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "classCode": "Lớp TOEIC Nghe Part 1–2",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "classCode": "Lớp TOEIC Đọc hiểu Part 6–7",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "classCode": "Lớp TOEIC Luyện đề mục tiêu 800+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "classCode": "Lớp TOEIC Nghe Part 3–4",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "classCode": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      }
    ],
    "orders": [
      {
        "id": "BC9A42BF-0A1F-45CB-BC67-085B845D9D0A",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "amount": 19000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "375C4838-1479-4630-A8C6-0894CA631ACF",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "amount": 14000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "C795F952-7877-483E-8159-257631B3BC17",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "amount": 10000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "1875A7C9-66AD-4DA2-8293-4EAB7F195A44",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "amount": 20000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "0B990524-73FD-4D24-B00C-961D31493C29",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "amount": 16000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "7E3E37B7-4E50-482B-9C39-D8F07EDEC986",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "amount": 18000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "74FEB3EE-4FCB-406E-9C81-DAB5998F52A4",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "amount": 12000,
        "date": "12/12/2026",
        "status": "paid"
      }
    ]
  },
  {
    "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "name": "Phạm Thảo Vy",
    "email": "hv.demo.20261212.04@example.invalid",
    "phone": "",
    "role": "student",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "12/12/2026 18:49",
    "lastLogin": "13/12/2026 11:37",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản hoc vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "classCode": "Lớp TOEIC Nền tảng 350+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "classCode": "Lớp TOEIC Từ vựng thương mại 700+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "classCode": "Lớp TOEIC Nghe Part 1–2",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "classCode": "Lớp TOEIC Đọc hiểu Part 6–7",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "classCode": "Lớp TOEIC Luyện đề mục tiêu 800+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "classCode": "Lớp TOEIC Nghe Part 3–4",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "classCode": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      }
    ],
    "orders": [
      {
        "id": "5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
        "amount": 14000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "F892E996-A03C-4BEF-8946-332EAE5F0694",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "amount": 16000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "F613C5FB-BB4F-44CD-B05D-49CA96AB0546",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "amount": 20000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "69B1EE58-5958-4600-901A-5DAD987BA9B5",
        "courseName": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
        "amount": 18000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "11EF4844-9584-412D-9A58-79207110BC78",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "amount": 10000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "81AAD190-95CB-440C-A69F-7AD2A1E00A06",
        "courseName": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
        "amount": 12000,
        "date": "12/12/2026",
        "status": "paid"
      },
      {
        "id": "F98B7467-388F-42E0-8335-F7D09EC316CE",
        "courseName": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
        "amount": 19000,
        "date": "12/12/2026",
        "status": "paid"
      }
    ]
  },
  {
    "id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "name": "Nguyễn Minh Quân",
    "email": "gv.demo.20261212.01@example.invalid",
    "phone": "",
    "role": "teacher",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "12/12/2026 18:49",
    "lastLogin": "13/12/2026 11:37",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản giang vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
        "courseName": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
        "classCode": "Lớp TOEIC Nền tảng 350+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
        "courseName": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
        "classCode": "Lớp TOEIC Luyện đề mục tiêu 800+",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      },
      {
        "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
        "courseName": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
        "classCode": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
        "studentsCount": 5,
        "schedule": "12/12/2026 - 12/03/2027",
        "startDate": "12/12/2026",
        "status": "ongoing"
      }
    ],
    "orders": []
  },
  {
    "id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "name": "Giang Vien Demo",
    "email": "teacher@demo.local",
    "phone": "",
    "role": "teacher",
    "status": "active",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "gender": null,
    "dob": null,
    "address": null,
    "createdAt": "15/11/2026 00:28",
    "lastLogin": "15/11/2026 00:28",
    "lastLoginIp": null,
    "authProvider": "local",
    "note": "Tài khoản giang vien đồng bộ từ SQL Server",
    "classes": [
      {
        "id": "44444444-4444-4444-8444-444444444401",
        "courseName": "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
        "classCode": "TOEIC-650-K26A",
        "studentsCount": 1,
        "schedule": "21/10/2026 - 19/01/2027",
        "startDate": "21/10/2026",
        "status": "ongoing"
      },
      {
        "id": "44444444-4444-4444-8444-444444444402",
        "courseName": "TOEIC Master 800+ Toàn Diện & Giải Đề Thực Chiến",
        "classCode": "TOEIC-800-K26B",
        "studentsCount": 0,
        "schedule": "27/11/2026 - 18/02/2027",
        "startDate": "27/11/2026",
        "status": "upcoming"
      }
    ],
    "orders": []
  }
];

export const mockUserStats = {
  "total": 11,
  "active": 11,
  "inactive": 0,
  "banned": 0,
  "deleted": 0,
  "students": 6,
  "teachers": 4,
  "admins": 1,
  "newThisMonth": 11
};

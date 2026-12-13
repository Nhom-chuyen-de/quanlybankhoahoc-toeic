// backend/src/modules/exams/exam.service.js
import { sqlQuery, sameId, isLiveSqlConnected } from '../../config/sqlServer.js';

export const examService = {
  async getExams() {
    const res = await sqlQuery(
      `SELECT id, tieu_de, loai_bai_thi, loai_ky_thi, thoi_gian_phut, diem_dat, so_lan_lam_toi_da
       FROM dbo.bai_kiem_tra
       ORDER BY ngay_tao DESC`
    );
    return res.rows;
  },

  // Trả nội dung và lựa chọn; không bao giờ đưa đáp án đúng về phía trình duyệt.
  async getQuiz(quizId) {
    const res = await sqlQuery(
      `
      SELECT q.id AS quiz_id, q.tieu_de, q.thoi_gian_lam_bai,
             ch.id AS cau_hoi_id, ch.noi_dung_cau_hoi, ch.thu_tu,
             da.id AS dap_an_id, da.noi_dung_dap_an
      FROM dbo.quiz q
      LEFT JOIN dbo.cau_hoi_quiz ch ON ch.quiz_id = q.id
      LEFT JOIN dbo.dap_an_quiz da ON da.cau_hoi_id = ch.id
      WHERE q.id = @quizId
      ORDER BY ch.thu_tu ASC, da.id ASC
      `,
      { quizId }
    );
    const rows = res.rows.filter((row) => sameId(row.quiz_id, quizId));
    if (rows.length === 0) throw new Error('Không tìm thấy bài quiz');

    const quiz = {
      id: rows[0].quiz_id,
      title: rows[0].tieu_de,
      timeLimitMinutes: Number(rows[0].thoi_gian_lam_bai || 0),
      questions: [],
    };
    const questionMap = new Map();
    for (const row of rows) {
      if (!row.cau_hoi_id) continue;
      let question = questionMap.get(String(row.cau_hoi_id).toLowerCase());
      if (!question) {
        question = {
          id: row.cau_hoi_id,
          text: row.noi_dung_cau_hoi,
          order: Number(row.thu_tu || 0),
          choices: [],
        };
        questionMap.set(String(row.cau_hoi_id).toLowerCase(), question);
        quiz.questions.push(question);
      }
      if (row.dap_an_id) question.choices.push({ id: row.dap_an_id, text: row.noi_dung_dap_an });
    }
    if (quiz.questions.length === 0) throw new Error('Bài quiz chưa có câu hỏi');
    return quiz;
  },

  async submitQuiz(userId, quizId, answers = {}) {
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      throw new Error('Danh sách câu trả lời không hợp lệ');
    }
    const quiz = await this.getQuiz(quizId);
    const questionById = new Map(quiz.questions.map((question) => [String(question.id).toLowerCase(), question]));
    const submitted = Object.entries(answers);
    for (const [questionId, choiceId] of submitted) {
      const question = questionById.get(String(questionId).toLowerCase());
      if (!question || !question.choices.some((choice) => sameId(choice.id, choiceId))) {
        throw new Error('Câu trả lời chứa câu hỏi hoặc lựa chọn không thuộc bài quiz này');
      }
    }

    const answerRows = await sqlQuery(
      `
      SELECT ch.quiz_id, ch.id AS cau_hoi_id, da.id AS dap_an_id, da.la_dap_an_dung
      FROM dbo.cau_hoi_quiz ch
      JOIN dbo.dap_an_quiz da ON da.cau_hoi_id = ch.id
      WHERE ch.quiz_id = @quizId
      `,
      { quizId }
    );
    const correctByQuestion = new Map();
    const correctAnswersPerQuestion = new Map();
    for (const row of answerRows.rows) {
      if (!sameId(row.quiz_id, quizId)) continue;
      if (Number(row.la_dap_an_dung) === 1) {
        const questionKey = String(row.cau_hoi_id).toLowerCase();
        correctByQuestion.set(questionKey, row.dap_an_id);
        correctAnswersPerQuestion.set(questionKey, (correctAnswersPerQuestion.get(questionKey) || 0) + 1);
      }
    }
    if (quiz.questions.some((question) =>
      question.choices.length < 2 || correctAnswersPerQuestion.get(String(question.id).toLowerCase()) !== 1
    )) {
      throw new Error('Cấu hình đáp án của bài quiz chưa hợp lệ');
    }

    let correctCount = 0;
    for (const [questionId, choiceId] of submitted) {
      if (sameId(correctByQuestion.get(String(questionId).toLowerCase()), choiceId)) correctCount += 1;
    }
    const questionCount = quiz.questions.length;
    const score = Math.round((correctCount / questionCount) * 10000) / 100;
    const result = await sqlQuery(
      `
      DECLARE @attempt INT = ISNULL((SELECT MAX(lan_lam_thu) FROM dbo.ket_qua_quiz WHERE quiz_id = @quizId AND hoc_vien_id = @userId), 0) + 1;
      INSERT INTO dbo.ket_qua_quiz (quiz_id, hoc_vien_id, diem, lan_lam_thu)
      VALUES (@quizId, @userId, @score, @attempt);
      SELECT TOP 1 id, quiz_id, hoc_vien_id, diem AS diem_so, @correctCount AS so_cau_dung, @questionCount AS tong_so_cau, lan_lam_thu, ngay_nop
      FROM dbo.ket_qua_quiz
      WHERE quiz_id = @quizId AND hoc_vien_id = @userId
      ORDER BY ngay_nop DESC;
      `,
      { quizId, userId, score, correctCount, questionCount }
    );
    return {
      submission: result.rows[0] || { quiz_id: quizId, diem_so: score, so_cau_dung: correctCount, tong_so_cau: questionCount },
      sqlServerSynced: isLiveSqlConnected(),
    };
  },

  async getMySubmissions(userId) {
    const res = await sqlQuery(
      `
      SELECT kq.id, kq.diem AS diem_so, kq.lan_lam_thu, kq.ngay_nop, q.tieu_de
      FROM dbo.ket_qua_quiz kq
      JOIN dbo.quiz q ON q.id = kq.quiz_id
      WHERE kq.hoc_vien_id = @userId
      ORDER BY kq.ngay_nop DESC
      `,
      { userId }
    );
    return res.rows;
  },

  async getAvailableQuizzes(userId) {
    const res = await sqlQuery(
      `
      SELECT
        q.id,
        q.tieu_de,
        q.thoi_gian_lam_bai,
        q.so_lan_lam_toi_da,
        q.lop_hoc_id,
        lh.ten_lop,
        lh.khoa_hoc_id AS ma_khoa_hoc,
        kh.ten_khoa_hoc,
        (SELECT COUNT(*) FROM dbo.cau_hoi_quiz ch WHERE ch.quiz_id = q.id) AS so_cau_hoi,
        (SELECT TOP 1 kq.diem FROM dbo.ket_qua_quiz kq WHERE kq.quiz_id = q.id AND kq.hoc_vien_id = @userId ORDER BY kq.ngay_nop DESC) AS diem_gan_nhat,
        (SELECT COUNT(*) FROM dbo.ket_qua_quiz kq WHERE kq.quiz_id = q.id AND kq.hoc_vien_id = @userId) AS so_lan_da_lam
      FROM dbo.quiz q
      LEFT JOIN dbo.lop_hoc lh ON lh.id = q.lop_hoc_id
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = lh.khoa_hoc_id
      WHERE EXISTS (SELECT 1 FROM dbo.cau_hoi_quiz ch WHERE ch.quiz_id = q.id)
        AND (
          q.lop_hoc_id IS NULL
          OR EXISTS (
            SELECT 1 FROM dbo.ghi_danh gd
            WHERE gd.lop_hoc_id = q.lop_hoc_id AND gd.hoc_vien_id = @userId AND gd.trang_thai = N'dang hoc'
          )
          OR EXISTS (
            SELECT 1 FROM dbo.dang_ky_khoa_hoc dk
            WHERE dk.ma_hoc_vien = @userId
              AND dk.ma_khoa_hoc = lh.khoa_hoc_id
              AND (
                dk.trang_thai = N'hoan thanh'
                OR (dk.trang_thai = N'dang hoc' AND (dk.ngay_het_han IS NULL OR dk.ngay_het_han >= SYSDATETIME()))
              )
          )
        )
      ORDER BY kh.ten_khoa_hoc ASC, q.tieu_de ASC
      `,
      { userId }
    );
    return res.rows.map((row) => ({
      id: row.id,
      title: row.tieu_de,
      timeLimitMinutes: Number(row.thoi_gian_lam_bai || 15),
      maxAttempts: row.so_lan_lam_toi_da != null ? Number(row.so_lan_lam_toi_da) : null,
      classId: row.lop_hoc_id || null,
      className: row.ten_lop || null,
      courseId: row.ma_khoa_hoc || null,
      courseTitle: row.ten_khoa_hoc || null,
      questionCount: Number(row.so_cau_hoi || 0),
      lastScore: row.diem_gan_nhat != null ? Number(row.diem_gan_nhat) : null,
      attempts: Number(row.so_lan_da_lam || 0),
    }));
  },

  async getMyExamScores(userId) {
    const res = await sqlQuery(
      `
      SELECT bl.id, bl.bai_kiem_tra_id, bl.diem_so, bl.lan_lam_thu, bl.ngay_nop, bkt.tieu_de, bkt.loai_ky_thi
      FROM dbo.bai_lam bl
      JOIN dbo.bai_kiem_tra bkt ON bkt.id = bl.bai_kiem_tra_id
      WHERE bl.hoc_vien_id = @userId
      ORDER BY bl.ngay_nop DESC
      `,
      { userId }
    );
    return res.rows;
  },

  async getMyScores(userId) {
    return this.getMySubmissions(userId);
  },

  async getEtsTest() {
    let examRes = await sqlQuery(
      `SELECT TOP 1 b.id, b.tieu_de, b.thoi_gian_phut, b.so_lan_lam_toi_da, b.ngay_bat_dau, b.ngay_ket_thuc
       FROM dbo.bai_kiem_tra b
       WHERE EXISTS (SELECT 1 FROM dbo.cau_hoi ch WHERE ch.bai_kiem_tra_id = b.id)
       ORDER BY b.ngay_tao DESC`
    );

    if (examRes.rows.length === 0) {
      examRes = await sqlQuery(
        `SELECT TOP 1 id, tieu_de, thoi_gian_phut, so_lan_lam_toi_da, ngay_bat_dau, ngay_ket_thuc
         FROM dbo.bai_kiem_tra
         ORDER BY ngay_tao DESC`
      );

      if (examRes.rows.length === 0) {
        const lopRes = await sqlQuery(`SELECT TOP 1 id FROM dbo.lop_hoc ORDER BY ngay_tao DESC`);
        const lopHocId = lopRes.rows[0]?.id || null;
        await sqlQuery(
          `INSERT INTO dbo.bai_kiem_tra (lop_hoc_id, tieu_de, loai_bai_thi, loai_ky_thi, thoi_gian_phut, diem_dat, so_lan_lam_toi_da)
           VALUES (@lopHocId, N'ETS 2024 Actual Test — Listening & Reading', N'cuoi ky', N'TOEIC', 120, 50, 10)`,
          { lopHocId }
        );
        examRes = await sqlQuery(
          `SELECT TOP 1 id, tieu_de, thoi_gian_phut, so_lan_lam_toi_da, ngay_bat_dau, ngay_ket_thuc
           FROM dbo.bai_kiem_tra
           ORDER BY ngay_tao DESC`
        );
      }

      const examId = examRes.rows[0]?.id;
      if (!examId) throw new Error('Không tìm thấy bài thi ETS');
      const seedQuestions = [
        {
          skill: 'Nghe',
          content: '[Part 1 - Picture] A woman is looking at a presentation screen in a conference room. What is she doing?',
          choices: [
            { text: 'She is presenting a report to her colleagues.', correct: true },
            { text: 'She is typing on a laptop in a café.', correct: false },
            { text: 'She is boarding a commuter train.', correct: false },
            { text: 'She is shelving books in a library.', correct: false },
          ],
        },
        {
          skill: 'Nghe',
          content: '[Part 2 - Question & Response] Where did you put the quarterly sales report?',
          choices: [
            { text: 'Yes, it was a great quarter.', correct: false },
            { text: 'I left it on Ms. Tanaka’s desk.', correct: true },
            { text: 'At 3:00 PM this afternoon.', correct: false },
            { text: 'About twenty pages long.', correct: false },
          ],
        },
        {
          skill: 'Nghe',
          content: '[Part 3 - Short Conversation] Why is the marketing meeting postponed until Thursday?',
          choices: [
            { text: 'The projector in Room 204 is broken.', correct: false },
            { text: 'The client requested additional budget data.', correct: true },
            { text: 'Several team members are on vacation.', correct: false },
            { text: 'The office is closed for maintenance.', correct: false },
          ],
        },
        {
          skill: 'Doc',
          content: '[Part 5 - Incomplete Sentences] All employees must submit their travel expense receipts _______ Friday at 5:00 PM.',
          choices: [
            { text: 'by', correct: true },
            { text: 'until', correct: false },
            { text: 'among', correct: false },
            { text: 'between', correct: false },
          ],
        },
        {
          skill: 'Doc',
          content: '[Part 5 - Incomplete Sentences] The new software update will _______ improve system security and reduce loading times.',
          choices: [
            { text: 'significant', correct: false },
            { text: 'significance', correct: false },
            { text: 'significantly', correct: true },
            { text: 'signify', correct: false },
          ],
        },
        {
          skill: 'Doc',
          content: '[Part 6 - Text Completion] Customers who register before May 15 will receive a 20% _______ on all annual memberships.',
          choices: [
            { text: 'discount', correct: true },
            { text: 'refund', correct: false },
            { text: 'receipt', correct: false },
            { text: 'deposit', correct: false },
          ],
        },
      ];

      for (const q of seedQuestions) {
        const qRes = await sqlQuery(
          `INSERT INTO dbo.cau_hoi (bai_kiem_tra_id, ky_nang, noi_dung, loai_cau_hoi, diem)
           OUTPUT INSERTED.id
           VALUES (@examId, @skill, @content, N'mot dap an dung', 1)`,
          { examId, skill: q.skill, content: q.content }
        );
        const qId = qRes.rows[0].id;
        for (const c of q.choices) {
          await sqlQuery(
            `INSERT INTO dbo.dap_an (cau_hoi_id, noi_dung, ket_qua)
             VALUES (@qId, @text, @kq)`,
            { qId, text: c.text, kq: c.correct ? 'dung' : 'sai' }
          );
        }
      }
    }

    const exam = examRes.rows[0];
    const qRows = await sqlQuery(
      `SELECT ch.id AS cau_hoi_id, ch.ky_nang, ch.noi_dung, da.id AS dap_an_id, da.noi_dung AS dap_an_text
       FROM dbo.cau_hoi ch
       LEFT JOIN dbo.dap_an da ON da.cau_hoi_id = ch.id
       WHERE ch.bai_kiem_tra_id = @examId
       ORDER BY ch.ky_nang ASC, ch.id ASC, da.id ASC`,
      { examId: exam.id }
    );

    const questionMap = new Map();
    const questions = [];
    for (const row of qRows.rows) {
      const key = String(row.cau_hoi_id).toLowerCase();
      let q = questionMap.get(key);
      if (!q) {
        q = {
          id: row.cau_hoi_id,
          skill: row.ky_nang || 'Reading',
          text: row.noi_dung,
          choices: [],
        };
        questionMap.set(key, q);
        questions.push(q);
      }
      if (row.dap_an_id) {
        q.choices.push({ id: row.dap_an_id, text: row.dap_an_text });
      }
    }

    return {
      id: exam.id,
      title: exam.tieu_de,
      timeLimitMinutes: Number(exam.thoi_gian_phut || 120),
      maxAttempts: exam.so_lan_lam_toi_da != null ? Number(exam.so_lan_lam_toi_da) : null,
      startDate: exam.ngay_bat_dau || null,
      endDate: exam.ngay_ket_thuc || null,
      questions,
    };
  },

  async submitEtsTest(userId, examId, answers = {}) {
    if (!examId) throw new Error('Thiếu mã bài thi');
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(examId))) {
      throw new Error('Mã bài thi không hợp lệ');
    }
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      throw new Error('Danh sách câu trả lời không hợp lệ');
    }

    const examMetaRes = await sqlQuery(
      `SELECT TOP 1 id, tieu_de, so_lan_lam_toi_da, ngay_bat_dau, ngay_ket_thuc
       FROM dbo.bai_kiem_tra
       WHERE id = @examId`,
      { examId }
    );
    const examMeta = examMetaRes.rows[0];
    if (!examMeta) throw new Error('Không tìm thấy bài thi ETS');

    const now = Date.now();
    if (examMeta.ngay_bat_dau && new Date(examMeta.ngay_bat_dau).getTime() > now) {
      throw new Error('Bài thi chưa mở để làm bài');
    }
    if (examMeta.ngay_ket_thuc && new Date(examMeta.ngay_ket_thuc).getTime() < now) {
      throw new Error('Bài thi đã hết thời hạn nộp bài');
    }

    const qRows = await sqlQuery(
      `SELECT ch.id AS cau_hoi_id, ch.ky_nang, da.id AS dap_an_id, da.ket_qua
       FROM dbo.cau_hoi ch
       INNER JOIN dbo.dap_an da ON da.cau_hoi_id = ch.id
       WHERE ch.bai_kiem_tra_id = @examId`,
      { examId }
    );
    if (qRows.rows.length === 0) throw new Error('Không tìm thấy câu hỏi của bài thi');

    const questionSkill = new Map();
    const correctChoiceByQ = new Map();
    for (const r of qRows.rows) {
      const qKey = String(r.cau_hoi_id).toLowerCase();
      questionSkill.set(qKey, String(r.ky_nang || 'Reading').toLowerCase());
      if (String(r.ket_qua || '').toLowerCase() === 'dung') {
        correctChoiceByQ.set(qKey, String(r.dap_an_id).toLowerCase());
      }
    }

    let listeningTotal = 0;
    let listeningCorrect = 0;
    let readingTotal = 0;
    let readingCorrect = 0;

    for (const [qKey, skill] of questionSkill.entries()) {
      const chosen = String(answers[qKey] || answers[qKey.toUpperCase()] || '').toLowerCase();
      const isCorrect = chosen && chosen === correctChoiceByQ.get(qKey);
      if (skill.includes('nghe') || skill.includes('listen')) {
        listeningTotal += 1;
        if (isCorrect) listeningCorrect += 1;
      } else {
        readingTotal += 1;
        if (isCorrect) readingCorrect += 1;
      }
    }

    const round5 = (n) => Math.max(5, Math.min(495, Math.round(n / 5) * 5));
    const listeningScore = listeningTotal > 0 ? round5((listeningCorrect / listeningTotal) * 495) : 5;
    const readingScore = readingTotal > 0 ? round5((readingCorrect / readingTotal) * 495) : 5;
    const totalScore = listeningScore + readingScore;
    const correctCount = listeningCorrect + readingCorrect;
    const totalQuestions = questionSkill.size;

    const attemptRes = await sqlQuery(
      `SELECT COUNT(*) AS cnt FROM dbo.bai_lam WHERE bai_kiem_tra_id = @examId AND hoc_vien_id = @userId`,
      { examId, userId }
    );
    const attempt = Number(attemptRes.rows[0]?.cnt || 0) + 1;
    const maxAttempts = examMeta.so_lan_lam_toi_da != null ? Number(examMeta.so_lan_lam_toi_da) : null;
    if (maxAttempts && maxAttempts > 0 && attempt > maxAttempts) {
      throw new Error(`Bạn đã sử dụng hết ${maxAttempts} lượt làm bài thi này`);
    }

    await sqlQuery(
      `INSERT INTO dbo.bai_lam (bai_kiem_tra_id, hoc_vien_id, diem_so, lan_lam_thu, ngay_nop)
       VALUES (@examId, @userId, @totalScore, @attempt, GETDATE())`,
      { examId, userId, totalScore, attempt }
    );

    return {
      examId,
      listeningScore,
      readingScore,
      totalScore,
      correctCount,
      totalQuestions,
      attempt,
      submittedAt: new Date().toLocaleString('vi-VN'),
    };
  },
};

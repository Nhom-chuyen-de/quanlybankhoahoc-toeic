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
      INSERT INTO dbo.ket_qua_quiz (quiz_id, hoc_vien_id, diem_so, so_cau_dung, tong_so_cau)
      VALUES (@quizId, @userId, @score, @correctCount, @questionCount);
      SELECT TOP 1 id, quiz_id, hoc_vien_id, diem_so, so_cau_dung, tong_so_cau, ngay_nop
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
      SELECT kq.id, kq.diem_so, kq.so_cau_dung, kq.tong_so_cau, kq.ngay_nop, q.tieu_de
      FROM dbo.ket_qua_quiz kq
      JOIN dbo.quiz q ON q.id = kq.quiz_id
      WHERE kq.hoc_vien_id = @userId
      ORDER BY kq.ngay_nop DESC
      `,
      { userId }
    );
    return res.rows;
  },

  async getMyScores(userId) {
    return this.getMySubmissions(userId);
  },
};

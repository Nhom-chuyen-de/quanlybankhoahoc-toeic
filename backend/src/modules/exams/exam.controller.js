import { examService } from './exam.service.js';
import { apiSuccess, apiError } from '../../utils/response.js';

export const examController = {
  async getQuiz(req, res) {
    try {
      const quiz = await examService.getQuiz(req.params.id);
      return apiSuccess(res, quiz, 'Đề thi trắc nghiệm');
    } catch (error) {
      return apiError(res, error.message, 404);
    }
  },

  async submitQuiz(req, res) {
    try {
      const result = await examService.submitQuiz(req.user.id, req.params.id, req.body.answers);
      return apiSuccess(res, result, 'Nộp bài và chấm điểm thành công');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getMyScores(req, res) {
    try {
      const scores = await examService.getMyScores(req.user.id);
      return apiSuccess(res, scores, 'Lịch sử điểm kiểm tra');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getAvailableQuizzes(req, res) {
    try {
      const quizzes = await examService.getAvailableQuizzes(req.user.id);
      return apiSuccess(res, quizzes, 'Danh sách bài luyện tập trắc nghiệm');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getMyExamScores(req, res) {
    try {
      const scores = await examService.getMyExamScores(req.user.id);
      return apiSuccess(res, scores, 'Lịch sử điểm thi thử ETS');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getEtsTest(req, res) {
    try {
      const test = await examService.getEtsTest();
      return apiSuccess(res, test, 'Đề thi ETS từ SQL Server');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async submitEtsTest(req, res) {
    try {
      const result = await examService.submitEtsTest(
        req.user.id,
        req.body?.examId,
        req.body?.answers || {}
      );
      return apiSuccess(res, result, 'Nộp bài thi ETS thành công');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },
};

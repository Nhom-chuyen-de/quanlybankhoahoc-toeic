import { learningService } from './learning.service.js';
import { apiSuccess, apiError } from '../../utils/response.js';

export const learningController = {
  async getPortalOverview(req, res) {
    try {
      const overview = await learningService.getPortalOverview(req.user.id);
      return apiSuccess(res, overview, 'Dữ liệu Cổng Học Tập từ Microsoft SQL Server');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getMyCourses(req, res) {
    try {
      const courses = await learningService.getMyCourses(req.user.id);
      return apiSuccess(res, courses, 'Khóa học của tôi');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getCourseLessons(req, res) {
    try {
      const curriculum = await learningService.getCourseLessons(req.user.id, req.params.courseId);
      return apiSuccess(res, curriculum, 'Giáo trình bài học');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getLessonDetail(req, res) {
    try {
      const { courseId, lessonId } = req.params;
      const lesson = await learningService.getLessonDetail(req.user.id, courseId, lessonId);
      return apiSuccess(res, lesson, 'Chi tiết bài học');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async completeLesson(req, res) {
    try {
      const { courseId, lessonId } = req.params;
      const result = await learningService.completeLesson(req.user.id, courseId, lessonId);
      return apiSuccess(res, result, 'Cập nhật tiến độ thành công');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async uncompleteLesson(req, res) {
    try {
      const { courseId, lessonId } = req.params;
      const result = await learningService.uncompleteLesson(req.user.id, courseId, lessonId);
      return apiSuccess(res, result, 'Đã bỏ đánh dấu hoàn thành bài học');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getLessonNotes(req, res) {
    try {
      const { courseId, lessonId } = req.params;
      const notes = await learningService.getLessonNotes(req.user.id, courseId, lessonId);
      return apiSuccess(res, notes, 'Danh sách ghi chú bài học');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async addLessonNote(req, res) {
    try {
      const { courseId, lessonId } = req.params;
      const note = await learningService.addLessonNote(req.user.id, courseId, lessonId, req.body);
      return apiSuccess(res, note, 'Đã lưu ghi chú bài học', 201);
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async deleteLessonNote(req, res) {
    try {
      const { courseId, lessonId, noteId } = req.params;
      const result = await learningService.deleteLessonNote(req.user.id, courseId, lessonId, noteId);
      return apiSuccess(res, result, 'Đã xóa ghi chú bài học');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getMyClasses(req, res) {
    try {
      const classes = await learningService.getMyClasses(req.user.id);
      return apiSuccess(res, classes, 'Lớp học của tôi');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getMySchedules(req, res) {
    try {
      const schedules = await learningService.getMySchedules(req.user.id);
      return apiSuccess(res, schedules, 'Lịch học sắp diễn ra');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async getMyAttendance(req, res) {
    try {
      const attendances = await learningService.getMyAttendance(req.user.id);
      return apiSuccess(res, attendances, 'Lịch sử điểm danh');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },

  async submitAssignment(req, res) {
    try {
      const result = await learningService.submitAssignment(
        req.user.id,
        req.params.id,
        req.body?.duongDanFile
      );
      return apiSuccess(res, result, 'Nộp bài tập thành công');
    } catch (error) {
      return apiError(res, error.message, 400);
    }
  },
};

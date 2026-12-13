import { Router } from 'express';
import { learningController } from './learning.controller.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';
import { activeStudentMiddleware } from '../../middlewares/activeStudentMiddleware.js';

const router = Router();

router.use(authMiddleware, activeStudentMiddleware);

// Tổng quan dữ liệu thật từ SQL Server cho Cổng Học Viên & Giảng Viên
router.get('/portal-overview', learningController.getPortalOverview);

// Khóa học & bài giảng
router.get('/my-courses', learningController.getMyCourses);
router.get('/courses/:courseId/curriculum', learningController.getCourseLessons);
router.get('/courses/:courseId/lessons/:lessonId', learningController.getLessonDetail);
router.post('/courses/:courseId/lessons/:lessonId/complete', learningController.completeLesson);
router.delete('/courses/:courseId/lessons/:lessonId/complete', learningController.uncompleteLesson);
router.get('/courses/:courseId/lessons/:lessonId/notes', learningController.getLessonNotes);
router.post('/courses/:courseId/lessons/:lessonId/notes', learningController.addLessonNote);
router.delete('/courses/:courseId/lessons/:lessonId/notes/:noteId', learningController.deleteLessonNote);

// Lớp học & Điểm danh
router.get('/my-classes', learningController.getMyClasses);
router.get('/schedules', learningController.getMySchedules);
router.get('/attendance', learningController.getMyAttendance);
router.post('/assignments/:id/submit', learningController.submitAssignment);

export default router;

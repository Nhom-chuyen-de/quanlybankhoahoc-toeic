import { Router } from 'express';
import { examController } from './exam.controller.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';
import { activeStudentMiddleware } from '../../middlewares/activeStudentMiddleware.js';

const router = Router();

router.use(authMiddleware, activeStudentMiddleware);

router.get('/ets-test', examController.getEtsTest);
router.post('/ets-test/submit', examController.submitEtsTest);
router.get('/ets-scores', examController.getMyExamScores);
router.get('/quizzes', examController.getAvailableQuizzes);
router.get('/quizzes/:id', examController.getQuiz);
router.post('/quizzes/:id/submit', examController.submitQuiz);
router.get('/my-scores', examController.getMyScores);

export default router;

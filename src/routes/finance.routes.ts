import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as financeController from '../controllers/finance.controller';

const router = Router();

router.use(authenticate);

router.get('/income', financeController.getIncome);
router.post('/income', financeController.createIncome);
router.get('/income/heads', financeController.getIncomeHeads);
router.get('/expense', financeController.getExpenses);
router.post('/expense', financeController.createExpense);
router.get('/expense/heads', financeController.getExpenseHeads);

export default router;
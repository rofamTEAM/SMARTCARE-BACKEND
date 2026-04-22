import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as f from '../controllers/finance.controller';

const router = Router();
router.use(authenticate);

router.get('/income/heads', f.getIncomeHeads);
router.get('/income', f.getIncome);
router.post('/income', f.createIncome);
router.get('/income/:id', f.getIncomeById);
router.put('/income/:id', f.updateIncome);
router.delete('/income/:id', f.deleteIncome);

router.get('/expense/heads', f.getExpenseHeads);
router.get('/expense', f.getExpenses);
router.post('/expense', f.createExpense);
router.get('/expense/:id', f.getExpenseById);
router.put('/expense/:id', f.updateExpense);
router.delete('/expense/:id', f.deleteExpense);

export default router;

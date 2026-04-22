import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import * as departmentController from '../controllers/department.controller';

const router = Router();

router.use(authenticate);

router.get('/', departmentController.getDepartments);
router.post('/', requireRole(['ADMIN']), departmentController.createDepartment);
router.get('/:id', departmentController.getDepartmentById);
router.put('/:id', requireRole(['ADMIN']), departmentController.updateDepartment);
router.delete('/:id', requireRole(['ADMIN']), departmentController.deleteDepartment);

export default router;
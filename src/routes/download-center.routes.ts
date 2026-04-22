import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as dc from '../controllers/download-center.controller';

const router = Router();
router.use(authenticate);

router.get('/', dc.getDownloads);
router.post('/', dc.createDownload);
router.get('/:id', dc.getDownloadById);
router.put('/:id', dc.updateDownload);
router.delete('/:id', dc.deleteDownload);

export default router;

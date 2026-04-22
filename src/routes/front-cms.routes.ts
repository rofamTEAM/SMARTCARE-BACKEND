import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as cms from '../controllers/front-cms.controller';

const router = Router();
router.use(authenticate);

// Media Gallery
router.get('/media', cms.getMedia);
router.post('/media', cms.createMedia);
router.delete('/media/:id', cms.deleteMedia);

// Menus
router.get('/menus', cms.getMenus);
router.post('/menus', cms.createMenu);
router.put('/menus/:id', cms.updateMenu);
router.delete('/menus/:id', cms.deleteMenu);

// Pages
router.get('/pages', cms.getPages);
router.post('/pages', cms.createPage);
router.get('/pages/:id', cms.getPageById);
router.put('/pages/:id', cms.updatePage);
router.delete('/pages/:id', cms.deletePage);

// Programs/Events
router.get('/programs', cms.getPrograms);
router.post('/programs', cms.createProgram);
router.get('/programs/:id', cms.getProgramById);
router.put('/programs/:id', cms.updateProgram);
router.delete('/programs/:id', cms.deleteProgram);

// Galleries
router.get('/programs/:programId/gallery', cms.getGalleries);
router.post('/gallery', cms.addGalleryPhoto);
router.delete('/gallery/:id', cms.deleteGalleryPhoto);

export default router;

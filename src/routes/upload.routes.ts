import { Router, RequestHandler } from 'express';
import { createRouteHandler } from 'uploadthing/express';
import { uploadRouter } from '../lib/uploadthing';

const router = Router();

try {
  const handlers = createRouteHandler({
    router: uploadRouter,
    config: {
      uploadthingId: process.env.UPLOADTHING_APP_ID,
      uploadthingSecret: process.env.UPLOADTHING_SECRET,
    },
  });

  if (handlers) {
    router.post('/uploadthing', handlers as RequestHandler);
    router.get('/uploadthing', handlers as RequestHandler);
  } else {
    router.post('/uploadthing', (req, res) => res.status(501).json({ error: 'UploadThing not configured' }));
    router.get('/uploadthing', (req, res) => res.status(501).json({ error: 'UploadThing not configured' }));
  }
} catch (error) {
  router.post('/uploadthing', (req, res) => res.status(501).json({ error: 'UploadThing not configured' }));
  router.get('/uploadthing', (req, res) => res.status(501).json({ error: 'UploadThing not configured' }));
}

export default router;

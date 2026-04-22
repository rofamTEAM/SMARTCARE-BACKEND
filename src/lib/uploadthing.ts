import { createUploadthing, type FileRouter } from 'uploadthing/express';

const f = createUploadthing();

export const uploadRouter = {
  patientImage: f({ image: { maxFileSize: '4MB', maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const user = (req as any).user;
      if (!user) throw new Error('Unauthorized');
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => ({ url: file.url })),

  staffImage: f({ image: { maxFileSize: '4MB', maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const user = (req as any).user;
      if (!user) throw new Error('Unauthorized');
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => ({ url: file.url })),

  medicalDocument: f({ pdf: { maxFileSize: '8MB', maxFileCount: 5 } })
    .middleware(async ({ req }) => {
      const user = (req as any).user;
      if (!user) throw new Error('Unauthorized');
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => ({ url: file.url })),

  certificate: f({ pdf: { maxFileSize: '8MB', maxFileCount: 1 }, image: { maxFileSize: '4MB', maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const user = (req as any).user;
      if (!user) throw new Error('Unauthorized');
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => ({ url: file.url })),

  document: f({ pdf: { maxFileSize: '16MB', maxFileCount: 10 }, image: { maxFileSize: '8MB', maxFileCount: 10 } })
    .middleware(async ({ req }) => {
      const user = (req as any).user;
      if (!user) throw new Error('Unauthorized');
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => ({ url: file.url })),

  cmsMedia: f({ image: { maxFileSize: '8MB', maxFileCount: 20 }, video: { maxFileSize: '64MB', maxFileCount: 5 } })
    .middleware(async ({ req }) => {
      const user = (req as any).user;
      if (!user) throw new Error('Unauthorized');
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => ({ url: file.url })),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;

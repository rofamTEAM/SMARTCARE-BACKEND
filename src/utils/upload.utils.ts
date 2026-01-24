import { createUploadthing, type FileRouter } from 'uploadthing/next';
import { Request } from 'express';

const f = createUploadthing();

interface UploadOptions {
  maxFileSize?: string;
  maxFileCount?: number;
  acceptedFileTypes?: string[];
}

export const uploadRouter = {
  imageUploader: f({ image: { maxFileSize: '4MB', maxFileCount: 1 } })
    .middleware(async ({ req }: { req: Request }) => {
      // Add authentication check here if needed
      return { userId: req.user?.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Upload complete for userId:', metadata.userId);
      console.log('File URL:', file.url);
      return { uploadedBy: metadata.userId };
    }),

  documentUploader: f({ pdf: { maxFileSize: '16MB', maxFileCount: 1 } })
    .middleware(async ({ req }: { req: Request }) => {
      return { userId: req.user?.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Document upload complete for userId:', metadata.userId);
      return { uploadedBy: metadata.userId };
    }),

  medicalReportUploader: f({ 
    image: { maxFileSize: '8MB', maxFileCount: 5 },
    pdf: { maxFileSize: '16MB', maxFileCount: 3 }
  })
    .middleware(async ({ req }: { req: Request }) => {
      return { userId: req.user?.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Medical report upload complete');
      return { uploadedBy: metadata.userId };
    })
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;

export const uploadFile = async (file: File, endpoint: keyof typeof uploadRouter) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`/api/uploadthing/${endpoint}`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Upload error:', error);
    throw new Error('Failed to upload file');
  }
};
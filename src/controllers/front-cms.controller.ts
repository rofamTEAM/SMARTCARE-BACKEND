import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Media Gallery
export const getMedia = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_media_gallery.findMany({ orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch media' });
  }
};

export const createMedia = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_media_gallery.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Media created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create media', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const deleteMedia = async (req: Request, res: Response) => {
  try {
    await (prisma as any).front_cms_media_gallery.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Media deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete media' });
  }
};

// Menus
export const getMenus = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_menus.findMany({ orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch menus' });
  }
};

export const createMenu = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_menus.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Menu created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create menu', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateMenu = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_menus.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Menu updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update menu' });
  }
};

export const deleteMenu = async (req: Request, res: Response) => {
  try {
    await (prisma as any).front_cms_menus.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Menu deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete menu' });
  }
};

// Pages
export const getPages = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_pages.findMany({ orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch pages' });
  }
};

export const getPageById = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_pages.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!data) { res.status(404).json({ success: false, message: 'Page not found' }); return; }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch page' });
  }
};

export const createPage = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_pages.create({
      data: { ...req.body, publish_date: new Date(req.body.publishDate) }
    });
    res.status(201).json({ success: true, message: 'Page created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create page', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updatePage = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_pages.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Page updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update page' });
  }
};

export const deletePage = async (req: Request, res: Response) => {
  try {
    await (prisma as any).front_cms_pages.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Page deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete page' });
  }
};

// Programs/Events
export const getPrograms = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_programs.findMany({ orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch programs' });
  }
};

export const getProgramById = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_programs.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!data) { res.status(404).json({ success: false, message: 'Program not found' }); return; }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch program' });
  }
};

export const createProgram = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_programs.create({
      data: { ...req.body, publish_date: new Date(req.body.publishDate) }
    });
    res.status(201).json({ success: true, message: 'Program created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create program', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateProgram = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_programs.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Program updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update program' });
  }
};

export const deleteProgram = async (req: Request, res: Response) => {
  try {
    await (prisma as any).front_cms_programs.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Program deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete program' });
  }
};

// Galleries (program photos)
export const getGalleries = async (req: Request, res: Response) => {
  try {
    const where = req.params.programId ? { program_id: parseInt(req.params.programId) } : {};
    const data = await (prisma as any).front_cms_program_photos.findMany({ where, orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch galleries' });
  }
};

export const addGalleryPhoto = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).front_cms_program_photos.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Photo added successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add photo', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const deleteGalleryPhoto = async (req: Request, res: Response) => {
  try {
    await (prisma as any).front_cms_program_photos.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Photo deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete photo' });
  }
};

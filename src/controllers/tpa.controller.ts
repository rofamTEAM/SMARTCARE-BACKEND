import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// TPA Organisations
export const getOrganisations = async (req: Request, res: Response) => {
  try {
    const data = await prisma.organisation.findMany({ orderBy: { id: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch organisations' });
  }
};

export const getOrganisationById = async (req: Request, res: Response) => {
  try {
    const data = await prisma.organisation.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!data) { res.status(404).json({ success: false, message: 'Organisation not found' }); return; }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch organisation' });
  }
};

export const createOrganisation = async (req: Request, res: Response) => {
  try {
    const data = await prisma.organisation.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Organisation created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create organisation', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateOrganisation = async (req: Request, res: Response) => {
  try {
    const data = await prisma.organisation.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Organisation updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update organisation' });
  }
};

export const deleteOrganisation = async (req: Request, res: Response) => {
  try {
    await prisma.organisation.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Organisation deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete organisation' });
  }
};

// TPA Charges
export const getOrgCharges = async (req: Request, res: Response) => {
  try {
    const where = req.params.orgId ? { org_id: parseInt(req.params.orgId) } : {};
    const data = await prisma.organisations_charges.findMany({ where, orderBy: { id: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch TPA charges' });
  }
};

export const createOrgCharge = async (req: Request, res: Response) => {
  try {
    const data = await prisma.organisations_charges.create({ data: req.body });
    res.status(201).json({ success: true, message: 'TPA charge created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create TPA charge', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateOrgCharge = async (req: Request, res: Response) => {
  try {
    const data = await prisma.organisations_charges.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'TPA charge updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update TPA charge' });
  }
};

export const deleteOrgCharge = async (req: Request, res: Response) => {
  try {
    await prisma.organisations_charges.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'TPA charge deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete TPA charge' });
  }
};

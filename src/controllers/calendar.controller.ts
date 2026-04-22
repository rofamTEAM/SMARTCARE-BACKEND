import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Calendar Events
export const getEvents = async (req: Request, res: Response) => {
  try {
    const data = await prisma.events.findMany({ orderBy: { start_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch events' });
  }
};

export const getEventById = async (req: Request, res: Response) => {
  try {
    const data = await prisma.events.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!data) { res.status(404).json({ success: false, message: 'Event not found' }); return; }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch event' });
  }
};

export const createEvent = async (req: Request, res: Response) => {
  try {
    const data = await prisma.events.create({
      data: { ...req.body, startDate: new Date(req.body.startDate), endDate: new Date(req.body.endDate) }
    });
    res.status(201).json({ success: true, message: 'Event created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create event', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const updateData: any = { ...req.body };
    if (req.body.startDate) updateData.startDate = new Date(req.body.startDate);
    if (req.body.endDate) updateData.endDate = new Date(req.body.endDate);
    const data = await prisma.events.update({ where: { id: parseInt(req.params.id) }, data: updateData });
    res.json({ success: true, message: 'Event updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update event' });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    await prisma.events.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete event' });
  }
};

// Todos (using FollowUp as closest model)
export const getTodos = async (req: Request, res: Response) => {
  try {
    const data = await prisma.follow_up.findMany({ orderBy: { date: 'desc' } });
    // Map follow_up fields to todo fields for frontend compatibility
    const todos = data.map((item: any) => ({
      id: item.id,
      title: `Follow-up for Enquiry ${item.enquiry_id}`,
      description: item.note || item.response || '',
      priority: 'Medium',
      status: 'Pending',
      assignedTo: item.followup_by || 'Unassigned',
      department: 'General',
      dueDate: item.next_date,
      completed: false,
      createdBy: item.followup_by,
      createdAt: item.date
    }));
    res.json({ success: true, data: todos });
  } catch (error) {
    console.error('Error fetching todos:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch todos' });
  }
};

export const createTodo = async (req: Request, res: Response) => {
  try {
    // For now, we'll store todos in follow_up table with mapped fields
    // This is a temporary solution until we have a proper todo table
    const data = await prisma.follow_up.create({
      data: {
        enquiry_id: 1, // Default enquiry_id since follow_up requires it
        date: new Date(),
        next_date: new Date(req.body.dueDate || new Date()),
        response: req.body.title || '',
        note: req.body.description || '',
        followup_by: req.body.createdBy || req.body.assignedTo || 'System'
      }
    });
    
    const todo = {
      id: data.id,
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority || 'Medium',
      status: req.body.status || 'Pending',
      assignedTo: req.body.assignedTo || 'Unassigned',
      department: req.body.department || 'General',
      dueDate: req.body.dueDate,
      completed: false,
      createdBy: req.body.createdBy,
      createdAt: new Date()
    };
    
    res.status(201).json({ success: true, message: 'Todo created successfully', data: todo });
  } catch (error) {
    console.error('Error creating todo:', error);
    res.status(500).json({ success: false, message: 'Failed to create todo', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateTodo = async (req: Request, res: Response) => {
  try {
    const updateData: any = {};
    if (req.body.description) updateData.note = req.body.description;
    if (req.body.title) updateData.response = req.body.title;
    if (req.body.dueDate) updateData.next_date = new Date(req.body.dueDate);
    if (req.body.assignedTo) updateData.followup_by = req.body.assignedTo;
    
    const data = await prisma.follow_up.update({ 
      where: { id: parseInt(req.params.id) }, 
      data: updateData 
    });
    
    const todo = {
      id: data.id,
      title: req.body.title || data.response,
      description: req.body.description || data.note,
      priority: req.body.priority || 'Medium',
      status: req.body.status || 'Pending',
      assignedTo: req.body.assignedTo || data.followup_by,
      department: req.body.department || 'General',
      dueDate: req.body.dueDate || data.next_date,
      completed: req.body.completed || false,
      createdBy: data.followup_by
    };
    
    res.json({ success: true, message: 'Todo updated successfully', data: todo });
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).json({ success: false, message: 'Failed to update todo' });
  }
};

export const deleteTodo = async (req: Request, res: Response) => {
  try {
    await prisma.follow_up.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Todo deleted successfully' });
  } catch (error) {
    console.error('Error deleting todo:', error);
    res.status(500).json({ success: false, message: 'Failed to delete todo' });
  }
};

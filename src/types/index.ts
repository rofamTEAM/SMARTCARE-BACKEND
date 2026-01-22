import { Request } from 'express';
import { User, Staff } from '@prisma/client';

export interface AuthRequest extends Request {
  user: User & {
    staff?: Staff;
  };
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface SearchQuery extends PaginationQuery {
  search?: string;
}

export interface DateRangeQuery {
  dateFrom?: string;
  dateTo?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  errors?: any[];
}

export interface DashboardStats {
  totalPatients: number;
  totalStaff: number;
  todayAppointments: number;
  totalRevenue: number;
  opdPatients: number;
  ipdPatients: number;
  availableBeds: number;
  totalBeds: number;
  bedOccupancy: string;
}
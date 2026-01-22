import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

// Patient statistics
router.get('/patient-statistics', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = startDate && endDate ? {
      createdAt: {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      }
    } : {};

    const [
      totalPatients,
      newPatients,
      activePatients,
      genderStats,
      ageGroups,
      bloodGroupStats
    ] = await Promise.all([
      prisma.patient.count(),
      prisma.patient.count({ where: dateFilter }),
      prisma.patient.count({ where: { isActive: true } }),
      prisma.patient.groupBy({
        by: ['gender'],
        _count: { gender: true },
        where: dateFilter
      }),
      prisma.$queryRaw`
        SELECT 
          CASE 
            WHEN CAST(age AS INTEGER) BETWEEN 0 AND 18 THEN '0-18'
            WHEN CAST(age AS INTEGER) BETWEEN 19 AND 35 THEN '19-35'
            WHEN CAST(age AS INTEGER) BETWEEN 36 AND 60 THEN '36-60'
            ELSE '60+'
          END as age_group,
          COUNT(*) as count
        FROM patients 
        WHERE age IS NOT NULL AND age != ''
        GROUP BY age_group
      `,
      prisma.patient.groupBy({
        by: ['bloodGroup'],
        _count: { bloodGroup: true },
        where: { bloodGroup: { not: null } }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalPatients,
        newPatients,
        activePatients,
        genderStats,
        ageGroups,
        bloodGroupStats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch patient statistics' } });
  }
});

// Appointment statistics
router.get('/appointment-statistics', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = startDate && endDate ? {
      dateTime: {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      }
    } : {};

    const [
      totalAppointments,
      statusStats,
      dailyAppointments,
      doctorStats
    ] = await Promise.all([
      prisma.appointment.count({ where: dateFilter }),
      prisma.appointment.groupBy({
        by: ['appointmentStatus'],
        _count: { appointmentStatus: true },
        where: dateFilter
      }),
      prisma.$queryRaw`
        SELECT 
          DATE(date_time) as date,
          COUNT(*) as count
        FROM appointments 
        WHERE date_time >= ${startDate || '2024-01-01'} 
        AND date_time <= ${endDate || '2024-12-31'}
        GROUP BY DATE(date_time)
        ORDER BY date
      `,
      prisma.appointment.groupBy({
        by: ['doctor'],
        _count: { doctor: true },
        where: { ...dateFilter, doctor: { not: null } }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalAppointments,
        statusStats,
        dailyAppointments,
        doctorStats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch appointment statistics' } });
  }
});

// OPD statistics
router.get('/opd-statistics', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = startDate && endDate ? {
      appointmentDate: {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      }
    } : {};

    const [
      totalOpdVisits,
      dailyVisits,
      departmentStats,
      revenueStats
    ] = await Promise.all([
      prisma.opdDetails.count({ where: dateFilter }),
      prisma.$queryRaw`
        SELECT 
          DATE(appointment_date) as date,
          COUNT(*) as visits,
          SUM(amount) as revenue
        FROM opd_details 
        WHERE appointment_date >= ${startDate || '2024-01-01'} 
        AND appointment_date <= ${endDate || '2024-12-31'}
        GROUP BY DATE(appointment_date)
        ORDER BY date
      `,
      prisma.opdDetails.findMany({
        where: dateFilter,
        include: {
          doctor: {
            select: { department: true }
          }
        }
      }).then(records => {
        const deptStats = records.reduce((acc: any, record) => {
          const dept = record.doctor.department;
          acc[dept] = (acc[dept] || 0) + 1;
          return acc;
        }, {});
        return Object.entries(deptStats).map(([department, count]) => ({ department, count }));
      }),
      prisma.opdDetails.aggregate({
        where: dateFilter,
        _sum: { amount: true },
        _avg: { amount: true }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalOpdVisits,
        dailyVisits,
        departmentStats,
        revenueStats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch OPD statistics' } });
  }
});

// IPD statistics
router.get('/ipd-statistics', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = startDate && endDate ? {
      date: {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      }
    } : {};

    const [
      totalAdmissions,
      currentAdmissions,
      dischargedPatients,
      averageStay,
      bedOccupancy
    ] = await Promise.all([
      prisma.ipdDetails.count({ where: dateFilter }),
      prisma.ipdDetails.count({ where: { discharged: 'no' } }),
      prisma.ipdDetails.count({ where: { discharged: 'yes' } }),
      prisma.$queryRaw`
        SELECT AVG(
          CASE 
            WHEN discharged_date IS NOT NULL 
            THEN EXTRACT(DAY FROM (discharged_date - date))
            ELSE EXTRACT(DAY FROM (NOW() - date))
          END
        ) as avg_stay
        FROM ipd_details
      `,
      prisma.ipdDetails.groupBy({
        by: ['bedGroupId'],
        _count: { bedGroupId: true },
        where: { discharged: 'no' }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalAdmissions,
        currentAdmissions,
        dischargedPatients,
        averageStay,
        bedOccupancy
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch IPD statistics' } });
  }
});

// Revenue report
router.get('/revenue', async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'month' } = req.query;

    const dateFilter = startDate && endDate ? {
      createdAt: {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      }
    } : {};

    const [
      opdRevenue,
      ipdRevenue,
      pharmacyRevenue,
      pathologyRevenue,
      radiologyRevenue
    ] = await Promise.all([
      prisma.opdBilling.aggregate({
        where: dateFilter,
        _sum: { totalAmount: true }
      }),
      prisma.ipdBilling.aggregate({
        where: dateFilter,
        _sum: { totalAmount: true }
      }),
      prisma.pharmacyBillBasic.aggregate({
        where: dateFilter,
        _sum: { netAmount: true }
      }),
      prisma.pathologyReport.aggregate({
        where: dateFilter,
        _sum: { applyCharge: true }
      }),
      prisma.radiologyReport.aggregate({
        where: dateFilter,
        _sum: { applyCharge: true }
      })
    ]);

    const totalRevenue = 
      (opdRevenue._sum.totalAmount || 0) +
      (ipdRevenue._sum.totalAmount || 0) +
      (pharmacyRevenue._sum.netAmount || 0) +
      (pathologyRevenue._sum.applyCharge || 0) +
      (radiologyRevenue._sum.applyCharge || 0);

    res.json({
      success: true,
      data: {
        totalRevenue,
        breakdown: {
          opd: opdRevenue._sum.totalAmount || 0,
          ipd: ipdRevenue._sum.totalAmount || 0,
          pharmacy: pharmacyRevenue._sum.netAmount || 0,
          pathology: pathologyRevenue._sum.applyCharge || 0,
          radiology: radiologyRevenue._sum.applyCharge || 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch revenue report' } });
  }
});

// Doctor performance metrics
router.get('/doctor-performance', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = startDate && endDate ? {
      createdAt: {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      }
    } : {};

    const doctorStats = await prisma.staff.findMany({
      where: {
        user: {
          role: {
            in: ['DOCTOR', 'PEDIATRICIAN', 'GYNAECOLOGIST']
          }
        }
      },
      include: {
        user: {
          select: { name: true, role: true }
        },
        opdDetails: {
          where: dateFilter,
          select: { amount: true }
        },
        ipdDetails: {
          where: dateFilter,
          select: { amount: true }
        },
        _count: {
          select: {
            opdDetails: true,
            ipdDetails: true
          }
        }
      }
    });

    const performanceData = doctorStats.map(doctor => ({
      id: doctor.id,
      name: doctor.user.name,
      department: doctor.department,
      designation: doctor.designation,
      opdVisits: doctor._count.opdDetails,
      ipdAdmissions: doctor._count.ipdDetails,
      totalPatients: doctor._count.opdDetails + doctor._count.ipdDetails,
      opdRevenue: doctor.opdDetails.reduce((sum, opd) => sum + opd.amount, 0),
      ipdRevenue: doctor.ipdDetails.reduce((sum, ipd) => sum + ipd.amount, 0)
    }));

    res.json({
      success: true,
      data: performanceData
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch doctor performance' } });
  }
});

// Department-wise statistics
router.get('/department-wise', async (req, res) => {
  try {
    const departments = await prisma.staff.groupBy({
      by: ['department'],
      _count: { department: true }
    });

    const departmentStats = await Promise.all(
      departments.map(async (dept) => {
        const [opdCount, ipdCount, revenue] = await Promise.all([
          prisma.opdDetails.count({
            where: {
              doctor: {
                department: dept.department
              }
            }
          }),
          prisma.ipdDetails.count({
            where: {
              doctor: {
                department: dept.department
              }
            }
          }),
          prisma.opdBilling.aggregate({
            where: {
              opdDetails: {
                doctor: {
                  department: dept.department
                }
              }
            },
            _sum: { totalAmount: true }
          })
        ]);

        return {
          department: dept.department,
          staffCount: dept._count.department,
          opdVisits: opdCount,
          ipdAdmissions: ipdCount,
          totalRevenue: revenue._sum.totalAmount || 0
        };
      })
    );

    res.json({
      success: true,
      data: departmentStats
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch department statistics' } });
  }
});

// Outstanding payments report
router.get('/outstanding-payments', async (req, res) => {
  try {
    const [opdOutstanding, ipdOutstanding] = await Promise.all([
      prisma.opdBilling.findMany({
        where: { status: 'pending' },
        include: {
          patient: {
            select: { patientName: true, mobileNo: true }
          },
          opdDetails: {
            select: { opdNo: true, appointmentDate: true }
          }
        }
      }),
      prisma.ipdBilling.findMany({
        where: { status: 'pending' },
        include: {
          patient: {
            select: { patientName: true, mobileNo: true }
          },
          ipdDetails: {
            select: { ipdNo: true, date: true }
          }
        }
      })
    ]);

    const totalOutstanding = 
      opdOutstanding.reduce((sum, bill) => sum + bill.totalAmount, 0) +
      ipdOutstanding.reduce((sum, bill) => sum + bill.totalAmount, 0);

    res.json({
      success: true,
      data: {
        totalOutstanding,
        opdOutstanding,
        ipdOutstanding
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch outstanding payments' } });
  }
});

export default router;
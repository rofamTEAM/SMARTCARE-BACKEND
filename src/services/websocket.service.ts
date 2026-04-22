import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';

interface UserSocket {
  userId: number;
  role: string;
  socketId: string;
}

class WebSocketService {
  private io: SocketIOServer | null = null;
  private userSockets: Map<number, UserSocket[]> = new Map();
  private roomSubscriptions: Map<string, Set<number>> = new Map();

  initialize(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.setupConnectionHandlers();
    console.log('✅ WebSocket service initialized');
  }

  private setupConnectionHandlers() {
    if (!this.io) return;

    this.io.on('connection', (socket: Socket) => {
      console.log(`📱 Client connected: ${socket.id}`);

      // User authentication and registration
      socket.on('register', (data: { userId: number; role: string }) => {
        this.registerUser(socket, data.userId, data.role);
      });

      // Subscribe to appointment updates
      socket.on('subscribe:appointments', (data: { doctorId?: number; role: string }) => {
        this.subscribeToAppointments(socket, data);
      });

      // Subscribe to specific appointment
      socket.on('subscribe:appointment', (appointmentId: number) => {
        socket.join(`appointment:${appointmentId}`);
      });

      // Subscribe to user updates
      socket.on('subscribe:users', () => {
        socket.join('users');
        console.log(`📌 Socket ${socket.id} subscribed to user updates`);
      });

      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  private registerUser(socket: Socket, userId: number, role: string) {
    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, []);
    }

    const userSocket: UserSocket = {
      userId,
      role,
      socketId: socket.id
    };

    this.userSockets.get(userId)!.push(userSocket);
    socket.data.userId = userId;
    socket.data.role = role;

    console.log(`👤 User ${userId} (${role}) registered with socket ${socket.id}`);
  }

  private subscribeToAppointments(socket: Socket, data: { doctorId?: number; role: string }) {
    const { doctorId, role } = data;

    if (role === 'doctor' && doctorId) {
      socket.join(`doctor:${doctorId}`);
    } else if (role === 'receptionist') {
      socket.join('receptionists');
    } else if (role === 'admin') {
      socket.join('admins');
    }

    console.log(`📌 Socket ${socket.id} subscribed to appointments (${role})`);
  }

  private handleDisconnect(socket: Socket) {
    const userId = socket.data.userId;
    if (userId) {
      const sockets = this.userSockets.get(userId);
      if (sockets) {
        const index = sockets.findIndex(s => s.socketId === socket.id);
        if (index > -1) {
          sockets.splice(index, 1);
        }
        if (sockets.length === 0) {
          this.userSockets.delete(userId);
        }
      }
    }
    console.log(`❌ Client disconnected: ${socket.id}`);
  }

  // ===== APPOINTMENT EVENTS =====

  // Notify doctors about appointment update
  notifyDoctorAppointmentUpdate(doctorId: number, appointmentData: any) {
    if (!this.io) return;

    this.io.to(`doctor:${doctorId}`).emit('appointment:updated', {
      type: 'appointment_update',
      timestamp: new Date(),
      data: appointmentData
    });

    console.log(`📢 Notified doctor ${doctorId} about appointment update`);
  }

  // Notify all receptionists about appointment update
  notifyReceptionistsAppointmentUpdate(appointmentData: any) {
    if (!this.io) return;

    this.io.to('receptionists').emit('appointment:updated', {
      type: 'appointment_update',
      timestamp: new Date(),
      data: appointmentData
    });

    console.log(`📢 Notified all receptionists about appointment update`);
  }

  // Notify admins about appointment update
  notifyAdminsAppointmentUpdate(appointmentData: any) {
    if (!this.io) return;

    this.io.to('admins').emit('appointment:updated', {
      type: 'appointment_update',
      timestamp: new Date(),
      data: appointmentData
    });

    console.log(`📢 Notified all admins about appointment update`);
  }

  // Notify specific appointment room (all subscribers)
  notifyAppointmentUpdate(appointmentId: number, appointmentData: any) {
    if (!this.io) return;

    this.io.to(`appointment:${appointmentId}`).emit('appointment:updated', {
      type: 'appointment_update',
      timestamp: new Date(),
      data: appointmentData
    });

    console.log(`📢 Notified all subscribers of appointment ${appointmentId}`);
  }

  // Broadcast to all connected clients
  broadcastAppointmentUpdate(appointmentData: any) {
    if (!this.io) return;

    this.io.emit('appointment:updated', {
      type: 'appointment_update',
      timestamp: new Date(),
      data: appointmentData
    });

    console.log(`📢 Broadcast appointment update to all clients`);
  }

  // ===== PATIENT EVENTS =====

  // Notify admins about new patient
  notifyAdminsPatientCreated(patientData: any) {
    if (!this.io) return;

    this.io.to('admins').emit('patient:created', {
      type: 'patient_created',
      timestamp: new Date(),
      data: patientData
    });

    console.log(`📢 Notified admins about new patient: ${patientData.patient_name}`);
  }

  // Notify receptionists about new patient
  notifyReceptionistsPatientCreated(patientData: any) {
    if (!this.io) return;

    this.io.to('receptionists').emit('patient:created', {
      type: 'patient_created',
      timestamp: new Date(),
      data: patientData
    });

    console.log(`📢 Notified receptionists about new patient: ${patientData.patient_name}`);
  }

  // Broadcast patient update to all admins and receptionists
  broadcastPatientUpdate(patientData: any) {
    if (!this.io) return;

    this.io.to('admins').emit('patient:updated', {
      type: 'patient_updated',
      timestamp: new Date(),
      data: patientData
    });

    this.io.to('receptionists').emit('patient:updated', {
      type: 'patient_updated',
      timestamp: new Date(),
      data: patientData
    });

    console.log(`📢 Broadcast patient update: ${patientData.patient_name}`);
  }

  // Broadcast patient deletion
  broadcastPatientDeleted(patientId: number, patientName: string) {
    if (!this.io) return;

    this.io.to('admins').emit('patient:deleted', {
      type: 'patient_deleted',
      timestamp: new Date(),
      data: { id: patientId, patient_name: patientName }
    });

    this.io.to('receptionists').emit('patient:deleted', {
      type: 'patient_deleted',
      timestamp: new Date(),
      data: { id: patientId, patient_name: patientName }
    });

    console.log(`📢 Broadcast patient deletion: ${patientName}`);
  }

  // ===== USER EVENTS =====

  // Broadcast new user creation to all super admins
  broadcastUserCreated(userData: any) {
    if (!this.io) return;

    this.io.to('users').emit('user:created', {
      type: 'user_created',
      timestamp: new Date(),
      data: userData
    });

    console.log(`📢 Broadcast user creation: ${userData.name || userData.email}`);
  }

  // Broadcast user update to all super admins
  broadcastUserUpdated(userData: any) {
    if (!this.io) return;

    this.io.to('users').emit('user:updated', {
      type: 'user_updated',
      timestamp: new Date(),
      data: userData
    });

    console.log(`📢 Broadcast user update: ${userData.name || userData.email}`);
  }

  // Broadcast user deletion to all super admins
  broadcastUserDeleted(userId: number, userName: string) {
    if (!this.io) return;

    this.io.to('users').emit('user:deleted', {
      type: 'user_deleted',
      timestamp: new Date(),
      data: { id: userId, name: userName }
    });

    console.log(`📢 Broadcast user deletion: ${userName}`);
  }

  // Get IO instance
  getIO(): SocketIOServer | null {
    return this.io;
  }
}

export default new WebSocketService();

import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Request,
  HttpStatus,
  HttpCode
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, AppointmentResponseDto } from './appointments.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { AppointmentStatus } from './appointments.entity';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createAppointment(
    @Body() createAppointmentDto: CreateAppointmentDto,
    @Request() req: any
  ): Promise<AppointmentResponseDto> {
    // Use the authenticated user's ID instead of the one from DTO for security
    const appointmentData = {
      ...createAppointmentDto,
      userId: req.user.id
    };
    return this.appointmentsService.create(appointmentData);
  }

  @Get()
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getAllAppointments(): Promise<AppointmentResponseDto[]> {
    return this.appointmentsService.findAll();
  }

  @Get('stats/dashboard')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getDashboardStats() {
    return this.appointmentsService.getDashboardStats();
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async getMyAppointments(@Request() req: any): Promise<AppointmentResponseDto[]> {
    return this.appointmentsService.findByUserId(req.user.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getAppointmentById(
    @Param('id') id: string,
    @Request() req: any
  ): Promise<AppointmentResponseDto> {
    return this.appointmentsService.findById(id, req.user.id, req.user.isAdmin);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async updateAppointmentStatus(
    @Param('id') id: string,
    @Body() statusDto: { status: AppointmentStatus }
  ): Promise<AppointmentResponseDto> {
    return this.appointmentsService.updateStatus(id, statusDto.status);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async updateAppointment(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateAppointmentDto>,
    @Request() req: any
  ): Promise<AppointmentResponseDto> {
    return this.appointmentsService.update(id, updateData, req.user.id, req.user.isAdmin);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteAppointment(
    @Param('id') id: string,
    @Request() req: any
  ): Promise<void> {
    return this.appointmentsService.delete(id, req.user.id, req.user.isAdmin);
  }

  @Put(':id/cancel')
  @UseGuards(JwtAuthGuard)
  async cancelAppointment(
    @Param('id') id: string,
    @Request() req: any
  ): Promise<AppointmentResponseDto> {
    return this.appointmentsService.cancel(id, req.user.id, req.user.isAdmin);
  }
}

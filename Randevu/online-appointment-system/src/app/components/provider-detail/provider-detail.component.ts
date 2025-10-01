import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Appointment } from '../../models/appointment.model';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { DataService } from '../../services/data.service';

interface CalendarDay {
  day: number;
  date: Date;
  isCurrentMonth: boolean;
  isPast: boolean;
  isSelected: boolean;
}

@Component({
  selector: 'app-provider-detail',
  templateUrl: './provider-detail.component.html',
  styleUrls: ['./provider-detail.component.css']
})
export class ProviderDetailComponent implements OnInit {
  provider: User | undefined;
  currentUser: User | null = null;
  timeSlots: string[] = [];
  appointments: Appointment[] = [];
  notification: string = '';

  currentMonth: Date = new Date();
  selectedDate: Date | null = null;
  selectedTimeSlot: string | null = null;
  calendarWeeks: CalendarDay[][] = [];

  
  monthNames: string[] = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];

  constructor(
    private route: ActivatedRoute,
    private dataService: DataService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.authService.currentUser.subscribe(user => this.currentUser = user);
    const providerId = Number(this.route.snapshot.paramMap.get('id'));
    this.provider = this.dataService.getUserById(providerId);
    this.generateTimeSlots();
    this.loadAllAppointments();
    this.generateCalendar();
  }

  loadAllAppointments(): void {
    if (!this.provider) return;
    this.appointments = this.dataService.getAppointmentsByProvider(this.provider.id);
  }

  generateTimeSlots(): void {
    this.timeSlots = [];
    for (let i = 9; i <= 17; i++) {
      this.timeSlots.push(`${i < 10 ? '0' + i : i}:00`);
    }
  }

  private formatDateForStorage(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }


  generateCalendar(): void {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startDate = new Date(firstDay);
    const dayOfWeek = firstDay.getDay();
    const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startDate.setDate(firstDay.getDate() - daysToSubtract);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.calendarWeeks = [];
    let currentDate = new Date(startDate);

    for (let week = 0; week < 6; week++) {
      const weekDays: CalendarDay[] = [];
      
      for (let day = 0; day < 7; day++) {
        const isCurrentMonth = currentDate.getMonth() === month;
        const isPast = currentDate < today;
        const isSelected = this.selectedDate ? 
          currentDate.toDateString() === this.selectedDate.toDateString() : false;

        weekDays.push({
          day: currentDate.getDate(),
          date: new Date(currentDate),
          isCurrentMonth,
          isPast,
          isSelected
        });

        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      this.calendarWeeks.push(weekDays);
    }
  }

  previousMonth(): void {
    this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
    this.generateCalendar();
  }

  nextMonth(): void {
    this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
    this.generateCalendar();
  }

  getMonthYear(): string {
    return `${this.monthNames[this.currentMonth.getMonth()]} ${this.currentMonth.getFullYear()}`;
  }

  selectDate(date: Date): void {
    this.selectedDate = new Date(date);
    this.selectedTimeSlot = null;
    this.generateCalendar();

    console.log('Seçilen tarih:', this.selectedDate);
    console.log('Formatlanmış tarih:', this.formatDateForStorage(this.selectedDate));
  }

  selectTimeSlot(timeSlot: string): void {
    this.selectedTimeSlot = timeSlot;
  }

  getMorningSlots(): string[] {
    return this.timeSlots.filter(slot => {
      const hour = parseInt(slot.split(':')[0]);
      return hour >= 9 && hour < 12;
    });
  }

  getAfternoonSlots(): string[] {
    return this.timeSlots.filter(slot => {
      const hour = parseInt(slot.split(':')[0]);
      return hour >= 12 && hour < 17;
    });
  }

  getEveningSlots(): string[] {
    return this.timeSlots.filter(slot => {
      const hour = parseInt(slot.split(':')[0]);
      return hour >= 17;
    });
  }

  formatSelectedDate(): string {
    if (!this.selectedDate) return '';
    
    const day = this.selectedDate.getDate();
    const month = this.monthNames[this.selectedDate.getMonth()];
    const year = this.selectedDate.getFullYear();
    
    return `${day} ${month} ${year}`;
  }

  isSlotTaken(time: string): boolean {
    if (!this.selectedDate) return false;
    
    const selectedDateString = this.formatDateForStorage(this.selectedDate);
    return this.appointments.some(apt => 
      apt.date === selectedDateString && 
      apt.time === time && 
      (apt.status === 'approved' || apt.status === 'pending')
    );
  }

  isSlotSelected(time: string): boolean {
    return this.selectedTimeSlot === time;
  }

  bookAppointment(): void {
    if (this.currentUser && this.provider && this.selectedDate && this.selectedTimeSlot) {
      const selectedDateString = this.formatDateForStorage(this.selectedDate);

      console.log('Randevu oluşturuluyor:', {
        providerId: this.provider.id,
        customerId: this.currentUser.id,
        date: selectedDateString,
        time: this.selectedTimeSlot,
        selectedDate: this.selectedDate
      });

      const newAppointment: Omit<Appointment, 'id' | 'status'> = {
        providerId: this.provider.id,
        customerId: this.currentUser.id,
        date: selectedDateString,
        time: this.selectedTimeSlot
      };
      
      this.dataService.addAppointment(newAppointment);
      
      this.notification = `${this.formatSelectedDate()} - ${this.selectedTimeSlot} saati için randevu talebiniz alındı.`;
      
      this.loadAllAppointments();

      this.selectedTimeSlot = null;

      setTimeout(() => {
        this.notification = '';
      }, 5000);
    } else {
      console.error('Randevu oluşturulamadı: Gerekli bilgiler eksik', {
        currentUser: this.currentUser,
        provider: this.provider,
        selectedDate: this.selectedDate,
        selectedTimeSlot: this.selectedTimeSlot
      });
    }
  }
}
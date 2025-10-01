import { Component, OnInit } from '@angular/core';
import { Appointment } from 'src/app/models/appointment.model';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth.service';
import { DataService } from 'src/app/services/data.service';

@Component({
  selector: 'app-provider-panel',
  templateUrl: './provider-panel.component.html',
  styleUrls: ['./provider-panel.component.css']
})
export class ProviderPanelComponent implements OnInit {
  
  masterAppointmentList: Appointment[] = [];
  pendingAppointments: Appointment[] = [];
  customers: User[] = [];
  currentUser: User | null = null;

  filteredAppointments: Appointment[] = []; 
  paginatedAppointments: Appointment[] = [];

  currentPage: number = 1;
  itemsPerPage: number = 10;

  currentFilter: string = 'all';
  filterOptions: { value: string, text: string }[] = [
    { value: 'all', text: 'Tümü' },
    { value: 'approved', text: 'Onaylandı' },
    { value: 'pending', text: 'Onay Bekliyor' },
    { value: 'completed', text: 'Tamamlandı' },
    { value: 'cancelled', text: 'İptal Edildi' },
    { value: 'rejected', text: 'Reddedildi' }
  ];

  constructor(
    private dataService: DataService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
      if (user && user.role === 'provider') {
        this.customers = this.dataService.getUsers().filter(u => u.role === 'customer');
        this.loadAppointments();
      }
    });
  }

  loadAppointments(): void {
    if (this.currentUser) {
      this.masterAppointmentList = this.dataService.getAppointmentsByProvider(this.currentUser.id)
        .sort((a, b) => {
            const dateA = new Date(a.date + 'T' + a.time);
            const dateB = new Date(b.date + 'T' + b.time);
            return dateB.getTime() - dateA.getTime();
        });

      this.pendingAppointments = this.masterAppointmentList.filter(app => app.status === 'pending');
      
      // Filtrelemeyi ve ardından sayfalama'yı tetikle
      this.applyFilter();
    }
  }

  // YENİ VE DÜZELTİLMİŞ MANTIK

  // 1. ADIM: Filtrelemeyi Uygula
  applyFilter(): void {
    if (this.currentFilter === 'all') {
      this.filteredAppointments = this.masterAppointmentList;
    } else {
      this.filteredAppointments = this.masterAppointmentList.filter(app => app.status === this.currentFilter);
    }
    // Filtreleme yapıldığında her zaman 1. sayfaya dön
    this.currentPage = 1;
    // Filtrelenmiş yeni liste üzerinden sayfalama yap
    this.applyPagination();
  }

  // 2. ADIM: Sayfalamayı Uygula
  applyPagination(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedAppointments = this.filteredAppointments.slice(startIndex, endIndex);
  }

  // Filtre değiştiğinde SADECE applyFilter'ı çağır
  onFilterChange(status: string): void {
    this.currentFilter = status;
    this.applyFilter();
  }

  // Sayfa değiştiğinde SADECE applyPagination'ı çağır
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.applyPagination();
    }
  }
  
  // --- Değişiklik olmayan fonksiyonlar ---

  get totalPages(): number {
    return Math.ceil(this.filteredAppointments.length / this.itemsPerPage);
  }

  updateStatus(appointmentId: number, status: 'approved' | 'rejected'): void {
    this.dataService.updateAppointmentStatus(appointmentId, status);
    this.loadAppointments();
  }

  getCustomerName(id: number): string {
    return this.customers.find(c => c.id === id)?.username || 'Bilinmeyen Müşteri';
  }

  translateStatus(status: string): string {
    const translations: { [key: string]: string } = {
      pending: 'Onay Bekliyor',
      approved: 'Onaylandı',
      rejected: 'Reddedildi',
      completed: 'Tamamlandı',
      cancelled: 'İptal Edildi'
    };
    return translations[status] || status;
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      pending: 'status-badge--pending',
      approved: 'status-badge--approved',
      rejected: 'status-badge--rejected',
      completed: 'status-badge--completed',
      cancelled: 'status-badge--cancelled'
    };
    return statusClasses[status] || 'status-badge--default';
  }
}
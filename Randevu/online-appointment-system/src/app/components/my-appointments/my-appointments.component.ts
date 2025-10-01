import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Appointment } from '../../models/appointment.model';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-my-appointments',
  templateUrl: './my-appointments.component.html',
  styleUrls: ['./my-appointments.component.css']
})
export class MyAppointmentsComponent implements OnInit {
  // --- YENİ DEĞİŞKENLER ---
  allAppointments: Appointment[] = []; // Tüm randevuları tutan ana liste
  filteredAppointments: Appointment[] = []; // Filtrelenmiş randevuları tutan liste
  paginatedAppointments: Appointment[] = []; // Ekranda gösterilecek, sayfalanmış randevular

  currentUser: User | null = null;
  providers: User[] = [];

  // Sayfalama için değişkenler
  currentPage: number = 1;
  itemsPerPage: number = 5; // Her sayfada 5 randevu gösterilecek

  // Filtreleme için değişkenler
  currentFilter: string = 'all'; // Başlangıçta tüm randevular gösterilecek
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
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd && this.router.url === '/my-appointments')
    ).subscribe(() => {
        this.loadPageData();
    });
    this.loadPageData();
  }

  loadPageData(): void {
    this.currentUser = this.authService.currentUserValue;
    if(this.currentUser) {
        this.providers = this.dataService.getProviders();
        // Tüm randevuları allAppointments'a yükle
        this.allAppointments = this.dataService.getAppointmentsByCustomer(this.currentUser.id).sort((a, b) => {
          const dateA = new Date(a.date + 'T' + a.time);
          const dateB = new Date(b.date + 'T' + b.time);
          return dateB.getTime() - dateA.getTime();
        });
        // Filtreleme ve sayfalama uygula
        this.applyFiltersAndPagination();
    } else {
        this.allAppointments = [];
        this.filteredAppointments = [];
        this.paginatedAppointments = [];
    }
  }

  // --- YENİ FONKSİYON: Filtre ve sayfalama mantığını uygular ---
  applyFiltersAndPagination(): void {
    // 1. Filtreleme
    if (this.currentFilter === 'all') {
      this.filteredAppointments = this.allAppointments;
    } else {
      this.filteredAppointments = this.allAppointments.filter(app => app.status === this.currentFilter);
    }

    // 2. Sayfalama
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedAppointments = this.filteredAppointments.slice(startIndex, endIndex);
  }

  // --- YENİ FONKSİYON: Filtre değiştiğinde tetiklenir ---
  onFilterChange(status: string): void {
    this.currentFilter = status;
    this.currentPage = 1; // Filtre değiştiğinde ilk sayfaya dön
    this.applyFiltersAndPagination();
  }

  // --- YENİ FONKSİYON: Sayfa değiştirme ---
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.applyFiltersAndPagination();
    }
  }

  // --- YENİ GETTER: Toplam sayfa sayısını hesaplar ---
  get totalPages(): number {
    return Math.ceil(this.filteredAppointments.length / this.itemsPerPage);
  }

  // --- YENİ GETTER: Sayfa numaraları dizisi oluşturur ---
  get pages(): number[] {
    const pagesArray = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pagesArray.push(i);
    }
    return pagesArray;
  }

  cancelAppointment(appointmentId: number): void {
    if (confirm('Bu randevuyu iptal etmek istediğinizden emin misiniz?')) {
      this.dataService.updateAppointmentStatus(appointmentId, 'cancelled');
      this.loadPageData(); // Veriyi yeniden yükleyerek listeyi güncel tut
    }
  }

  // Mevcut fonksiyonlar (değişiklik yok)
  getProviderName(id: number): string {
    const provider = this.providers.find(p => p.id === id);
    return provider ? provider.username : 'Bilinmiyor';
  }
  
  getProviderSpecialty(id: number): string {
    const provider = this.providers.find(p => p.id === id);
    return provider?.specialty || 'Genel';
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

  getStatusText(status: string): string {
    const statusTexts: { [key:string]: string } = {
      pending: 'Onay Bekliyor',
      approved: 'Onaylandı',
      rejected: 'Reddedildi',
      completed: 'Tamamlandı',
      cancelled: 'İptal Edildi'
    };
    return statusTexts[status] || status;
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}.${month}.${year}`;
    } catch (error) {
      return dateString;
    }
  }
}
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { User } from '../../models/user.model';
import { Appointment } from '../../models/appointment.model';
import { DataService } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;

  currentAppointmentIndex: number = 0;
  
  allProviders: User[] = [];
  filteredProviders: User[] = [];
  categories: string[] = ['Tümü', 'Sağlık', 'Güzellik ve Bakım', 'Danışmanlık', 'Evcil Hayvan', 'Teknik Hizmetler'];
  selectedCategory: string = 'Tümü';
  currentUser: User | null = null;
  upcomingAppointments: Appointment[] = [];

  constructor(
    private dataService: DataService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.allProviders = this.dataService.getProviders();
    this.filteredProviders = this.allProviders;
    this.currentUser = this.authService.currentUserValue;
    if (this.currentUser) {
      this.loadUpcomingAppointments();
    }
  }

  filterByCategory(category: string): void {
    this.selectedCategory = category;
    if (category === 'Tümü') {
      this.filteredProviders = this.allProviders;
    } else {
      this.filteredProviders = this.allProviders.filter(
        provider => provider.category === category
      );
    }
  }

  // DEĞİŞİKLİK: Fonksiyon artık bugünün ve yarının onaylanmış randevularını alıyor.
  loadUpcomingAppointments(): void {
    if (!this.currentUser) return;

    const today = new Date();
    const todayString = today.toISOString().split('T')[0];

    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const tomorrowString = tomorrow.toISOString().split('T')[0];
    
    const allMyAppointments = this.dataService.getAppointmentsByCustomer(this.currentUser.id);
    
    this.upcomingAppointments = allMyAppointments
      .filter(apt => (apt.date === todayString || apt.date === tomorrowString) && apt.status === 'approved')
      .sort((a, b) => new Date(a.date + 'T' + a.time).getTime() - new Date(b.date + 'T' + b.time).getTime());
  }

  // DEĞİŞİKLİK: HTML'de kullanmak için yeni yardımcı fonksiyon.
  isToday(dateString: string): boolean {
    const today = new Date().toISOString().split('T')[0];
    return dateString === today;
  }

  getProviderName(providerId: number): string {
    const provider = this.allProviders.find(p => p.id === providerId);
    return provider ? provider.username : 'Bilinmiyor';
  }

  scroll(direction: 'left' | 'right'): void {
    const container = this.scrollContainer.nativeElement;
    const scrollAmount = container.clientWidth;
    if (direction === 'left') {
      container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  }

  onScroll(): void {
    const container = this.scrollContainer.nativeElement;
    const index = Math.round(container.scrollLeft / container.clientWidth);
    this.currentAppointmentIndex = index;
  }

  scrollTo(index: number): void {
    const container = this.scrollContainer.nativeElement;
    container.scrollTo({
      left: container.clientWidth * index,
      behavior: 'smooth'
    });
  }
}
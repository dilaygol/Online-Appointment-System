import { Injectable } from '@angular/core';
import { User } from '../models/user.model';
import { Appointment } from '../models/appointment.model';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  constructor() {
    this.seedInitialData();
  }

  // Kullanıcı İşlemleri
  getUsers(): User[] {
    return JSON.parse(localStorage.getItem('users') || '[]');
  }
  getUserById(id: number): User | undefined {
    return this.getUsers().find(user => user.id === id);
  }
  getProviders(): User[] {
    return this.getUsers().filter(user => user.role === 'provider');
  }

  // Randevu İşlemleri
  getAppointments(): Appointment[] {
    return JSON.parse(localStorage.getItem('appointments') || '[]');
  }
  
  addAppointment(appointmentData: Omit<Appointment, 'id' | 'status'>): void {
    console.log('addAppointment çağrıldı, gelen veri:', appointmentData);
    
    const appointments = this.getAppointments();
    const newId = appointments.length > 0 ? Math.max(...appointments.map(a => a.id)) + 1 : 1;
    
    // Tüm gerekli alanların mevcut olduğunu kontrol et
    if (!appointmentData.providerId || !appointmentData.customerId || !appointmentData.date || !appointmentData.time) {
      console.error('Eksik randevu bilgileri:', appointmentData);
      return;
    }

    // Gelen tüm verileri (...appointmentData) kullanarak ve eksik bilgileri ekleyerek tam bir randevu nesnesi oluştur.
    const newAppointment: Appointment = {
      id: newId,
      status: 'pending',
      providerId: appointmentData.providerId,
      customerId: appointmentData.customerId,
      date: appointmentData.date,
      time: appointmentData.time
    };

    console.log('Oluşturulan yeni randevu:', newAppointment);

    appointments.push(newAppointment);
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    console.log('Randevu başarıyla eklendi. Toplam randevu sayısı:', appointments.length);
  }
  
  getAppointmentsByCustomer(customerId: number): Appointment[] {
    const appointments = this.getAppointments().filter(apt => apt.customerId === customerId);
    console.log(`Customer ${customerId} için bulunan randevular:`, appointments);
    return appointments;
  }
  
  getAppointmentsByProvider(providerId: number): Appointment[] {
    const appointments = this.getAppointments().filter(apt => apt.providerId === providerId);
    console.log(`Provider ${providerId} için bulunan randevular:`, appointments); 
    return appointments;
  }

  updateAppointmentStatus(id: number, status: 'approved' | 'rejected' | 'completed' | 'cancelled'): void {
    const appointments = this.getAppointments();
    const index = appointments.findIndex(apt => apt.id === id);
    if (index !== -1) {
      console.log(`Randevu ${id} durumu ${appointments[index].status} -> ${status} olarak güncelleniyor`); // Debug için
      appointments[index].status = status;
      localStorage.setItem('appointments', JSON.stringify(appointments));
    } else {
      console.error(`Randevu bulunamadı: ${id}`);
    }
  }
  
  private seedInitialData(): void {
    const usersData = localStorage.getItem('users');
    if (!usersData || JSON.parse(usersData).length === 0) {
      const users: User[] = [
        // Sağlık Hizmetleri
        { id: 1, username: 'Dr. Mehmet Kaya', password: '123', role: 'provider', specialty: 'Diş Hekimi', category: 'Sağlık' },
        { id: 2, username: 'Dr. Can Özkan', password: '123', role: 'provider', specialty: 'Cilt Doktoru (Dermatolog)', category: 'Sağlık' },
        { id: 3, username: 'Uzm. Psk. Zeynep Arslan', password: '123', role: 'provider', specialty: 'Psikolog', category: 'Sağlık' },
        { id: 4, username: 'Fzt. Emre Çetin', password: '123', role: 'provider', specialty: 'Fizyoterapist', category: 'Sağlık' },
        
        // Güzellik ve Bakım
        { id: 5, username: 'Elif Güzellik Salonu', password: '123', role: 'provider', specialty: 'Kuaför', category: 'Güzellik ve Bakım' },
        { id: 6, username: 'Usta Ahmet Berber', password: '123', role: 'provider', specialty: 'Berber', category: 'Güzellik ve Bakım' },
        { id: 7, username: 'Merve Nail Art', password: '123', role: 'provider', specialty: 'Manikür – Pedikür', category: 'Güzellik ve Bakım' },
        { id: 8, username: 'Güzellik Merkezi Deniz', password: '123', role: 'provider', specialty: 'Cilt Bakımı', category: 'Güzellik ve Bakım' },
        
        // Kişisel Gelişim / Danışmanlık
        { id: 9, username: 'Öğr. Gör. Murat Yılmaz', password: '123', role: 'provider', specialty: 'Özel Ders (Matematik)', category: 'Danışmanlık' },
        { id: 10, username: 'Müzisyen Oğuz Bey', password: '123', role: 'provider', specialty: 'Müzik Dersi (Gitar)', category: 'Danışmanlık' },
        
        // Evcil Hayvan Hizmetleri
        { id: 11, username: 'Vet. Hek. Fatma Şahin', password: '123', role: 'provider', specialty: 'Veteriner', category: 'Evcil Hayvan' },
        { id: 12, username: 'Pati Güzellik Salonu', password: '123', role: 'provider', specialty: 'Evcil Hayvan Kuaförü', category: 'Evcil Hayvan' },
        
        // Araç & Teknik Hizmetler
        { id: 13, username: 'Teknik Servis Ali', password: '123', role: 'provider', specialty: 'Elektronik Cihaz Servisi', category: 'Teknik Hizmetler' },
        { id: 14, username: 'Fotoğrafçı Cem Studio', password: '123', role: 'provider', specialty: 'Fotoğrafçı (Vesikalık)', category: 'Teknik Hizmetler' },
        
        // Müşteri hesapları
        { id: 100, username: 'Dilay Göl', password: '123', role: 'customer' },
        { id: 102, username: 'test', password: '123', role: 'customer' },
      ];
      localStorage.setItem('users', JSON.stringify(users));
    }
    if (!localStorage.getItem('appointments')) {
      localStorage.setItem('appointments', JSON.stringify([]));
    }
  }
}
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { MyAppointmentsComponent } from './components/my-appointments/my-appointments.component';
import { ProviderDetailComponent } from './components/provider-detail/provider-detail.component';
import { ProviderPanelComponent } from './components/provider-panel/provider-panel.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'home', component: HomeComponent }, // Hizmet sağlayıcı listesi 
  { path: 'provider/:id', component: ProviderDetailComponent }, // Sağlayıcının detay ve randevu talep sayfası 
  { path: 'my-appointments', component: MyAppointmentsComponent }, // Müşterinin randevuları 
  { path: 'provider-panel', component: ProviderPanelComponent }, // Sağlayıcının onay paneli 
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' } // Bulunamayan sayfa yönlendirmesi
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
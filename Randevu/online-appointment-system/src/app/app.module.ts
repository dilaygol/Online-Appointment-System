import { NgModule, LOCALE_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { registerLocaleData } from '@angular/common';
import localeTr from '@angular/common/locales/tr';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { ProviderDetailComponent } from './components/provider-detail/provider-detail.component';
import { MyAppointmentsComponent } from './components/my-appointments/my-appointments.component';
import { ProviderPanelComponent } from './components/provider-panel/provider-panel.component';
import { NavbarComponent } from './components/navbar/navbar.component';

registerLocaleData(localeTr);

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    HomeComponent,
    ProviderDetailComponent,
    MyAppointmentsComponent,
    ProviderPanelComponent,
    NavbarComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [{ provide: LOCALE_ID, useValue: 'tr' }],
  bootstrap: [AppComponent]
})
export class AppModule { }
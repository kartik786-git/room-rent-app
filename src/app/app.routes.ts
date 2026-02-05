import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { RoomsComponent } from './components/rooms/rooms.component';
import { RoomFormComponent } from './components/rooms/room-form/room-form.component';
import { BookingsComponent } from './components/bookings/bookings.component';
import { BookingFormComponent } from './components/bookings/booking-form/booking-form.component';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'rooms', component: RoomsComponent },
  { path: 'rooms/add', component: RoomFormComponent },
  { path: 'rooms/edit/:id', component: RoomFormComponent },
  { path: 'rooms/book/:id', component: BookingFormComponent },
  { path: 'bookings', component: BookingsComponent },
  { path: 'bookings/add', component: BookingFormComponent },
  { path: 'bookings/edit/:id', component: BookingFormComponent },
  { path: '**', redirectTo: '/dashboard' }
];

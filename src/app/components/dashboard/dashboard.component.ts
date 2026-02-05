import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RoomService } from '../../services/room.service';
import { BookingService } from '../../services/booking.service';
import { Room } from '../../models/room.model';
import { Booking } from '../../models/booking.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  rooms: Room[] = [];
  bookings: Booking[] = [];
  activeBookings: Booking[] = [];
  totalRooms = 0;
  availableRooms = 0;
  bookedRooms = 0;
  totalRevenue = 0;
  totalBookings = 0;

  constructor(
    private roomService: RoomService,
    private bookingService: BookingService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.rooms = this.roomService.getRooms();
    this.bookings = this.bookingService.getBookings();
    this.activeBookings = this.bookingService.getActiveBookings();

    this.totalRooms = this.rooms.length;
    this.availableRooms = this.rooms.filter(r => r.status === 'available').length;
    this.bookedRooms = this.rooms.filter(r => r.status === 'booked').length;
    this.totalRevenue = this.bookings.reduce((sum, b) => sum + b.totalCost, 0);
    this.totalBookings = this.bookings.length;
  }

  getDaysLeft(roomId: string): number | null {
    return this.bookingService.getDaysLeftToFree(roomId);
  }

  getOccupancyRate(): number {
    if (this.totalRooms === 0) return 0;
    return Math.round((this.bookedRooms / this.totalRooms) * 100);
  }
}
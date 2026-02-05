import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { RoomService } from '../../services/room.service';
import { Booking } from '../../models/booking.model';
import { Room } from '../../models/room.model';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.css'
})
export class BookingsComponent implements OnInit {
  bookings: Booking[] = [];
  rooms: Room[] = [];
  filter: 'all' | 'active' | 'completed' = 'all';
  sortBy: 'date' | 'name' | 'amount' = 'date';

  constructor(
    private bookingService: BookingService,
    private roomService: RoomService
  ) {}

  ngOnInit(): void {
    this.loadBookings();
    this.loadRooms();
  }

  loadBookings(): void {
    this.bookings = this.bookingService.getBookings();
  }

  loadRooms(): void {
    this.rooms = this.roomService.getRooms();
  }

  get filteredBookings(): Booking[] {
    let filtered = [...this.bookings];

    // Apply status filter
    if (this.filter === 'active') {
      filtered = filtered.filter(booking => booking.status === 'active');
    } else if (this.filter === 'completed') {
      filtered = filtered.filter(booking => booking.status === 'completed');
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (this.sortBy === 'date') {
        return new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime();
      } else if (this.sortBy === 'name') {
        return a.guestName.localeCompare(b.guestName);
      } else if (this.sortBy === 'amount') {
        return b.totalCost - a.totalCost;
      }
      return 0;
    });

    return filtered;
  }

  getRoomNumber(roomId: string): string {
    const room = this.rooms.find(r => r.id === roomId);
    return room ? room.roomNumber : 'Unknown';
  }

  getRoomType(roomId: string): string {
    const room = this.rooms.find(r => r.id === roomId);
    return room ? room.type : 'Unknown';
  }

  getDaysLeft(checkOutDate: Date): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkOut = new Date(checkOutDate);
    checkOut.setHours(0, 0, 0, 0);
    const diffTime = checkOut.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }

  isOverdue(checkOutDate: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkOut = new Date(checkOutDate);
    checkOut.setHours(0, 0, 0, 0);
    return checkOut.getTime() < today.getTime();
  }

  completeBooking(booking: Booking): void {
    const updatedBooking = this.bookingService.updateBookingStatus(booking.id, 'completed');
    if (updatedBooking) {
      this.roomService.updateRoomStatus(booking.roomId, 'available');
      this.loadBookings();
    }
  }

  cancelBooking(booking: Booking): void {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.bookingService.deleteBooking(booking.id);
      this.roomService.updateRoomStatus(booking.roomId, 'available');
      this.loadBookings();
    }
  }

  setFilter(filter: 'all' | 'active' | 'completed'): void {
    this.filter = filter;
  }

  setSort(sortBy: 'date' | 'name' | 'amount'): void {
    this.sortBy = sortBy;
  }
}
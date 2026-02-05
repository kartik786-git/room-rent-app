import { Injectable } from '@angular/core';
import { Booking } from '../models/booking.model';
import { RoomService } from './room.service';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private readonly STORAGE_KEY = 'bookings';

  constructor(private roomService: RoomService) {}

  getBookings(): Booking[] {
    return this.getBookingsFromStorage();
  }

  getBookingById(id: string): Booking | undefined {
    const bookings = this.getBookingsFromStorage();
    return bookings.find(booking => booking.id === id);
  }

  getActiveBookings(): Booking[] {
    return this.getBookingsFromStorage().filter(
      booking => booking.status === 'active'
    );
  }

  getBookingsByRoomId(roomId: string): Booking[] {
    return this.getBookingsFromStorage().filter(booking => booking.roomId === roomId);
  }

  createBooking(
    roomId: string,
    guestName: string,
    checkInDate: Date,
    checkOutDate: Date
  ): Booking | null {
    const room = this.roomService.getRoomById(roomId);
    if (!room || room.status !== 'available') {
      return null;
    }

    const days = this.calculateDays(checkInDate, checkOutDate);
    const totalCost = days * room.pricePerDay;

    const newBooking: Booking = {
      id: this.generateId(),
      roomId,
      roomNumber: room.roomNumber,
      guestName,
      checkInDate,
      checkOutDate,
      totalCost,
      status: 'active',
      bookingDate: new Date(),
      createdAt: new Date()
    };

    const bookings = this.getBookingsFromStorage();
    bookings.push(newBooking);
    this.saveBookingsToStorage(bookings);

    // Update room status to booked
    this.roomService.updateRoomStatus(roomId, 'booked');

    return newBooking;
  }

  updateBookingStatus(id: string, status: 'active' | 'completed' | 'cancelled'): Booking | null {
    const bookings = this.getBookingsFromStorage();
    const index = bookings.findIndex(b => b.id === id);
    
    if (index === -1) return null;

    bookings[index] = { ...bookings[index], status };
    this.saveBookingsToStorage(bookings);
    return bookings[index];
  }

  deleteBooking(id: string): boolean {
    const bookings = this.getBookingsFromStorage();
    const booking = bookings.find(b => b.id === id);
    
    if (!booking) return false;

    // Update room status to available
    this.roomService.updateRoomStatus(booking.roomId, 'available');

    // Remove booking
    const index = bookings.findIndex(b => b.id === id);
    bookings.splice(index, 1);
    this.saveBookingsToStorage(bookings);

    return true;
  }

  getDaysLeftToFree(roomId: string): number | null {
    const room = this.roomService.getRoomById(roomId);
    if (!room || room.status !== 'booked') {
      return null;
    }

    const bookings = this.getBookingsByRoomId(roomId);
    const now = new Date();
    
    for (const booking of bookings) {
      const checkoutDate = new Date(booking.checkOutDate);
      if (checkoutDate >= now) {
        const daysLeft = Math.ceil((checkoutDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return daysLeft;
      }
    }

    return null;
  }

  calculateDays(checkInDate: Date, checkOutDate: Date): number {
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(diffDays, 1);
  }

  private getBookingsFromStorage(): Booking[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (!data) return [];
    
    try {
      const bookings = JSON.parse(data);
      // Convert date strings back to Date objects
      return bookings.map((booking: any) => ({
        ...booking,
        checkInDate: new Date(booking.checkInDate),
        checkOutDate: new Date(booking.checkOutDate),
        bookingDate: new Date(booking.bookingDate),
        createdAt: new Date(booking.createdAt)
      }));
    } catch {
      return [];
    }
  }

  private saveBookingsToStorage(bookings: Booking[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(bookings));
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
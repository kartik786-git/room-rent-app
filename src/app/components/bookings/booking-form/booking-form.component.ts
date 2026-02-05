import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { BookingService } from '../../../services/booking.service';
import { RoomService } from '../../../services/room.service';
import { Room } from '../../../models/room.model';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.css'
})
export class BookingFormComponent implements OnInit {
  availableRooms: Room[] = [];
  selectedRoomId: string = '';
  guestName: string = '';
  checkInDate: string = '';
  checkOutDate: string = '';
  estimatedCost: number = 0;
  numberOfDays: number = 0;
  minDate: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  isSubmitting: boolean = false;

  constructor(
    private bookingService: BookingService,
    private roomService: RoomService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Set minimum date to today
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    
    // Load available rooms
    this.loadAvailableRooms();
    
    // Check if roomId is provided in route
    const roomId = this.route.snapshot.paramMap.get('id');
    if (roomId) {
      this.selectedRoomId = roomId;
      this.calculateCost();
    }
  }

  loadAvailableRooms(): void {
    this.availableRooms = this.roomService.getAvailableRooms();
  }

  onRoomChange(): void {
    this.calculateCost();
  }

  onDateChange(): void {
    if (this.checkInDate && this.checkOutDate) {
      this.calculateCost();
    }
  }

  calculateCost(): void {
    if (!this.selectedRoomId || !this.checkInDate || !this.checkOutDate) {
      this.estimatedCost = 0;
      this.numberOfDays = 0;
      return;
    }

    const room = this.availableRooms.find(r => r.id === this.selectedRoomId);
    if (!room) return;

    const checkIn = new Date(this.checkInDate);
    const checkOut = new Date(this.checkOutDate);
    
    if (checkOut <= checkIn) {
      this.errorMessage = 'Check-out date must be after check-in date';
      this.estimatedCost = 0;
      this.numberOfDays = 0;
      return;
    }

    this.numberOfDays = this.bookingService.calculateDays(checkIn, checkOut);
    this.estimatedCost = this.numberOfDays * room.pricePerDay;
    this.errorMessage = '';
  }

  isFormValid(): boolean {
    return !!(
      this.selectedRoomId &&
      this.guestName.trim() &&
      this.checkInDate &&
      this.checkOutDate &&
      this.estimatedCost > 0
    );
  }

  onSubmit(): void {
    if (!this.isFormValid()) {
      this.errorMessage = 'Please fill in all required fields correctly';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const booking = this.bookingService.createBooking(
      this.selectedRoomId,
      this.guestName.trim(),
      new Date(this.checkInDate),
      new Date(this.checkOutDate)
    );

    if (booking) {
      this.successMessage = 'Booking created successfully!';
      this.resetForm();
    } else {
      this.errorMessage = 'Failed to create booking. The room may no longer be available.';
    }

    this.isSubmitting = false;
  }

  resetForm(): void {
    this.selectedRoomId = '';
    this.guestName = '';
    this.checkInDate = '';
    this.checkOutDate = '';
    this.estimatedCost = 0;
    this.numberOfDays = 0;
    this.loadAvailableRooms();
  }
}
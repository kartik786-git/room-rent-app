import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RoomService } from '../../services/room.service';
import { BookingService } from '../../services/booking.service';
import { Room } from '../../models/room.model';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './rooms.component.html',
  styleUrl: './rooms.component.css'
})
export class RoomsComponent implements OnInit {
  rooms: Room[] = [];
  filteredRooms: Room[] = [];
  filter: 'all' | 'available' | 'booked' = 'all';

  constructor(
    private roomService: RoomService,
    private bookingService: BookingService
  ) {}

  ngOnInit(): void {
    this.loadRooms();
  }

  loadRooms(): void {
    this.rooms = this.roomService.getRooms();
    this.applyFilter();
  }

  applyFilter(): void {
    switch (this.filter) {
      case 'available':
        this.filteredRooms = this.rooms.filter(r => r.status === 'available');
        break;
      case 'booked':
        this.filteredRooms = this.rooms.filter(r => r.status === 'booked');
        break;
      default:
        this.filteredRooms = [...this.rooms];
    }
  }

  setFilter(filter: 'all' | 'available' | 'booked'): void {
    this.filter = filter;
    this.applyFilter();
  }

  getDaysLeft(roomId: string): number | null {
    return this.bookingService.getDaysLeftToFree(roomId);
  }

  deleteRoom(id: string): void {
    if (confirm('Are you sure you want to delete this room?')) {
      const success = this.roomService.deleteRoom(id);
      if (success) {
        this.loadRooms();
      }
    }
  }
}
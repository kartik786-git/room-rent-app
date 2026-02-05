import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomService } from '../../../services/room.service';
import { Room } from '../../../models/room.model';

@Component({
  selector: 'app-room-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './room-form.component.html',
  styleUrl: './room-form.component.css'
})
export class RoomFormComponent implements OnInit {
  room: Room = {
    id: '',
    roomNumber: '',
    type: 'Single',
    pricePerDay: 50,
    description: '',
    status: 'available'
  };

  isEdit = false;
  errorMessage = '';

  roomTypes = ['Single', 'Double', 'Suite', 'Deluxe'];

  constructor(
    private roomService: RoomService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      const existingRoom = this.roomService.getRoomById(id);
      if (existingRoom) {
        this.room = { ...existingRoom };
      }
    }
  }

  onSubmit(): void {
    this.errorMessage = '';

    // Validation
    if (!this.room.roomNumber.trim()) {
      this.errorMessage = 'Room number is required';
      return;
    }

    if (this.room.pricePerDay <= 0) {
      this.errorMessage = 'Price per day must be greater than 0';
      return;
    }

    if (!this.room.description.trim()) {
      this.errorMessage = 'Description is required';
      return;
    }

    // Check for duplicate room numbers
    const existingRoom = this.roomService.getRooms().find(r => r.roomNumber === this.room.roomNumber);
    if (!this.isEdit && existingRoom) {
      this.errorMessage = 'Room number already exists';
      return;
    }

    if (this.isEdit) {
      const updatedRoom = this.roomService.updateRoom(this.room.id, this.room);
      if (updatedRoom) {
        this.router.navigate(['/rooms']);
      } else {
        this.errorMessage = 'Failed to update room';
      }
    } else {
      this.roomService.addRoom(this.room);
      this.router.navigate(['/rooms']);
    }
  }

  onCancel(): void {
    this.router.navigate(['/rooms']);
  }
}
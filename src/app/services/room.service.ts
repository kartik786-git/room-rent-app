import { Injectable } from '@angular/core';
import { Room } from '../models/room.model';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private readonly STORAGE_KEY = 'rooms';

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    const existingRooms = this.getRoomsFromStorage();
    if (existingRooms.length === 0) {
      const sampleRooms: Room[] = [
        {
          id: this.generateId(),
          roomNumber: '101',
          type: 'Single',
          pricePerDay: 50,
          description: 'Comfortable single room with city view',
          status: 'available'
        },
        {
          id: this.generateId(),
          roomNumber: '102',
          type: 'Double',
          pricePerDay: 80,
          description: 'Spacious double room with balcony',
          status: 'available'
        },
        {
          id: this.generateId(),
          roomNumber: '201',
          type: 'Suite',
          pricePerDay: 150,
          description: 'Luxury suite with living area and ocean view',
          status: 'available'
        },
        {
          id: this.generateId(),
          roomNumber: '202',
          type: 'Deluxe',
          pricePerDay: 120,
          description: 'Premium deluxe room with all amenities',
          status: 'available'
        },
        {
          id: this.generateId(),
          roomNumber: '103',
          type: 'Single',
          pricePerDay: 55,
          description: 'Cozy single room with garden view',
          status: 'available'
        }
      ];
      this.saveRoomsToStorage(sampleRooms);
    }
  }

  getRooms(): Room[] {
    return this.getRoomsFromStorage();
  }

  getRoomById(id: string): Room | undefined {
    const rooms = this.getRoomsFromStorage();
    return rooms.find(room => room.id === id);
  }

  getAvailableRooms(): Room[] {
    return this.getRoomsFromStorage().filter(room => room.status === 'available');
  }

  addRoom(room: Omit<Room, 'id' | 'status'>): Room {
    const rooms = this.getRoomsFromStorage();
    const newRoom: Room = {
      ...room,
      id: this.generateId(),
      status: 'available'
    };
    rooms.push(newRoom);
    this.saveRoomsToStorage(rooms);
    return newRoom;
  }

  updateRoom(id: string, updates: Partial<Room>): Room | null {
    const rooms = this.getRoomsFromStorage();
    const index = rooms.findIndex(room => room.id === id);
    
    if (index === -1) return null;

    rooms[index] = { ...rooms[index], ...updates };
    this.saveRoomsToStorage(rooms);
    return rooms[index];
  }

  deleteRoom(id: string): boolean {
    const rooms = this.getRoomsFromStorage();
    const index = rooms.findIndex(room => room.id === id);
    
    if (index === -1) return false;

    rooms.splice(index, 1);
    this.saveRoomsToStorage(rooms);
    return true;
  }

  updateRoomStatus(id: string, status: 'available' | 'booked'): Room | null {
    return this.updateRoom(id, { status });
  }

  private getRoomsFromStorage(): Room[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (!data) return [];
    
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  private saveRoomsToStorage(rooms: Room[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(rooms));
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
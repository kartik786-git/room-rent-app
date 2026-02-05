export interface Room {
  id: string;
  roomNumber: string;
  type: 'Single' | 'Double' | 'Suite' | 'Deluxe';
  pricePerDay: number;
  description: string;
  status: 'available' | 'booked';
  image?: string;
}

export type RoomType = 'Single' | 'Double' | 'Suite' | 'Deluxe';
export type RoomStatus = 'available' | 'booked';
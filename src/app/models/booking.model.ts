export interface Booking {
  id: string;
  roomId: string;
  roomNumber: string;
  guestName: string;
  checkInDate: Date;
  checkOutDate: Date;
  totalCost: number;
  status: 'active' | 'completed' | 'cancelled';
  bookingDate: Date;
  createdAt: Date;
}

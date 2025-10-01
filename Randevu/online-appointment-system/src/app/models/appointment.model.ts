export interface Appointment {
  id: number;
  providerId: number;
  customerId: number;
  date: string;
  time: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  notes?: string;
}
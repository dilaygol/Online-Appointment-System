export interface User {
  id: number;
  username: string;
  password?: string; 
  role: 'provider' | 'customer';
  specialty?: string; 
  category?: string;
}
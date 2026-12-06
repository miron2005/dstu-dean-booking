export interface Faculty {
  id: number;
  name: string;
  is_active: boolean;
}

export interface FacultyCreate {
  name: string;
}

export interface FacultyUpdate {
  name?: string;
  is_active?: boolean;
}

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  faculty_id: number | null;
  group_name?: string | null;
  faculty_name?: string | null;
  dean_name?: string | null;
  is_active: boolean;
}

export interface ProfileUpdate {
  full_name?: string;
  group_name?: string;
}

export interface Dean {
  id: number;
  full_name: string;
}

export interface RegisterData {
  full_name: string;
  email: string;
  password: string;
  faculty_id?: number | null;
  group_name: string;
}

export interface UserCreate {
  full_name: string;
  email: string;
  password: string;
  role: string;
  faculty_id?: number | null;
}

export interface UserUpdate {
  full_name?: string;
  email?: string;
  password?: string;
  role?: string;
  faculty_id?: number | null;
  is_active?: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface ReceptionPeriod {
  id: number;
  faculty_id: number;
  dean_id: number;
  dean_name?: string;
  room?: string | null;
  starts_at: string;
  ends_at: string;
  capacity: number;
  slot_minutes: number;
  free_places: number;
  booked_places: number;
  past_places: number;
  status: string;
}

export type PeriodScope = 'upcoming' | 'past' | 'all';

export interface PeriodCreate {
  dean_id?: number | null;
  starts_at: string;
  ends_at: string;
  slot_minutes: number;
  room: string;
}

export interface PeriodUpdate {
  dean_id?: number;
  starts_at?: string;
  ends_at?: string;
  slot_minutes?: number;
  room?: string;
}

export interface Slot {
  starts_at: string;
  ends_at: string;
  is_free: boolean;
  is_past: boolean;
}

export interface WeekSlot extends Slot {
  period_id: number;
  dean_name: string;
  room: string | null;
}

export interface AppealTopic {
  id: number;
  faculty_id: number;
  title: string;
  description: string | null;
  is_active: boolean;
}

export interface AppealTopicCreate {
  title: string;
  description?: string | null;
}

export interface AppealTopicUpdate {
  title?: string;
  description?: string | null;
  is_active?: boolean;
}

export interface AppointmentCreate {
  period_id: number;
  slot_start: string;
  topic_id: number | null;
  question: string;
}

export interface QueueItem {
  id: number;
  period_id: number;
  topic_id: number | null;
  question: string;
  queue_number: number;
  slot_start: string | null;
  dean_name: string;
  room: string | null;
  status: string;
  created_at: string;
  student_name: string;
  result_comment: string | null;
}

export interface AppointmentResult {
  status: string;
  result_comment?: string | null;
}

export interface StudentAppointment {
  id: number;
  period_id: number;
  topic_id: number | null;
  question: string;
  queue_number: number;
  slot_start: string | null;
  dean_name: string;
  room: string | null;
  status: string;
  created_at: string;
}

export interface StudentNotification {
  id: number;
  appointment_id: number | null;
  kind: string;
  message: string;
  created_at: string;
  read_at: string | null;
}

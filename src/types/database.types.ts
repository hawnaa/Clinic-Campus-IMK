export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          booking_code: string
          created_at: string
          doctor_id: number
          faculty: string
          id: string
          phone_number: string
          reason_for_visit: string
          status: string
          student_email: string
          student_name: string
          student_npm: string
          time_slot: string
          visit_purpose: string
        }
        Insert: {
          appointment_date: string
          booking_code: string
          created_at?: string
          doctor_id: number
          faculty: string
          id?: string
          phone_number: string
          reason_for_visit: string
          status?: string
          student_email?: string
          student_name: string
          student_npm: string
          time_slot: string
          visit_purpose?: string
        }
        Update: {
          appointment_date?: string
          booking_code?: string
          created_at?: string
          doctor_id?: number
          faculty?: string
          id?: string
          phone_number?: string
          reason_for_visit?: string
          status?: string
          student_email?: string
          student_name?: string
          student_npm?: string
          time_slot?: string
          visit_purpose?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          student_name: string
          student_npm: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          student_name?: string
          student_npm?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          student_name?: string
          student_npm?: string
        }
        Relationships: []
      }
      doctors: {
        Row: {
          about: string
          clinic_location: string
          created_at: string
          experience_years: number
          id: number
          is_active: boolean
          name: string
          practice_hours: string
          rating: number
          specialization: string
        }
        Insert: {
          about: string
          clinic_location: string
          created_at?: string
          experience_years?: number
          id?: number
          is_active?: boolean
          name: string
          practice_hours: string
          rating?: number
          specialization: string
        }
        Update: {
          about?: string
          clinic_location?: string
          created_at?: string
          experience_years?: number
          id?: number
          is_active?: boolean
          name?: string
          practice_hours?: string
          rating?: number
          specialization?: string
        }
        Relationships: []
      }
      health_tips: {
        Row: {
          category: string
          content: string
          created_at: string
          id: number
          read_time: string
          summary: string
          title: string
        }
        Insert: {
          category: string
          content: string
          created_at?: string
          id?: number
          read_time?: string
          summary: string
          title: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: number
          read_time?: string
          summary?: string
          title?: string
        }
        Relationships: []
      }
      student_accounts: {
        Row: {
          created_at: string
          email: string
          faculty: string
          full_name: string
          id: string
          password_hash: string
          phone_number: string
          program_studi: string
          student_npm: string
        }
        Insert: {
          created_at?: string
          email: string
          faculty?: string
          full_name: string
          id?: string
          password_hash: string
          phone_number?: string
          program_studi?: string
          student_npm: string
        }
        Update: {
          created_at?: string
          email?: string
          faculty?: string
          full_name?: string
          id?: string
          password_hash?: string
          phone_number?: string
          program_studi?: string
          student_npm?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_campus_appointment: {
        Args: {
          p_appointment_date: string
          p_doctor_id: number
          p_faculty: string
          p_phone_number: string
          p_reason_for_visit: string
          p_student_name: string
          p_student_npm: string
          p_time_slot: string
        }
        Returns: {
          appointment_date: string
          booking_code: string
          created_at: string
          doctor_id: number
          faculty: string
          id: string
          phone_number: string
          reason_for_visit: string
          status: string
          student_email: string
          student_name: string
          student_npm: string
          time_slot: string
          visit_purpose: string
        }
        SetofOptions: {
          from: "*"
          to: "appointments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reschedule_campus_appointment: {
        Args: {
          p_appointment_id: string
          p_new_date: string
          p_new_slot: string
        }
        Returns: {
          appointment_date: string
          booking_code: string
          created_at: string
          doctor_id: number
          faculty: string
          id: string
          phone_number: string
          reason_for_visit: string
          status: string
          student_email: string
          student_name: string
          student_npm: string
          time_slot: string
          visit_purpose: string
        }
        SetofOptions: {
          from: "*"
          to: "appointments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"]
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"]


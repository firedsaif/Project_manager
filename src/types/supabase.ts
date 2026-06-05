export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
        }
      }
      projects: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string
          owner_id: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          created_at?: string
          owner_id: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          created_at?: string
          owner_id?: string
        }
      }
      project_members: {
        Row: {
          project_id: string
          user_id: string
          role: string
          created_at: string
        }
        Insert: {
          project_id: string
          user_id: string
          role?: string
          created_at?: string
        }
        Update: {
          project_id?: string
          user_id?: string
          role?: string
          created_at?: string
        }
      }
      columns: {
        Row: {
          id: string
          project_id: string
          name: string
          position: number
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          position: number
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          position?: number
          created_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          project_id: string
          column_id: string
          title: string
          description: string | null
          urgency: 'low' | 'medium' | 'high' | 'critical'
          deadline: string | null
          assignee_id: string | null
          reporter_id: string
          position: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          column_id: string
          title: string
          description?: string | null
          urgency?: 'low' | 'medium' | 'high' | 'critical'
          deadline?: string | null
          assignee_id?: string | null
          reporter_id: string
          position: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          column_id?: string
          title?: string
          description?: string | null
          urgency?: 'low' | 'medium' | 'high' | 'critical'
          deadline?: string | null
          assignee_id?: string | null
          reporter_id?: string
          position?: number
          created_at?: string
          updated_at?: string
        }
      }
      attachments: {
        Row: {
          id: string
          task_id: string
          file_name: string
          file_url: string
          uploaded_by: string
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          file_name: string
          file_url: string
          uploaded_by: string
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          file_name?: string
          file_url?: string
          uploaded_by?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

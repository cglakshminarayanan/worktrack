export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      activities: {
        Row: {
          client_id: string | null
          client_name_snapshot: string | null
          created_at: string
          date: string
          heading_id: string | null
          heading_snapshot: string
          id: string
          org_id: string
          profile_id: string
          profile_name_snapshot: string
          retained: boolean
          summary: string
          time_taken_minutes: number
        }
        Insert: {
          client_id?: string | null
          client_name_snapshot?: string | null
          created_at?: string
          date: string
          heading_id?: string | null
          heading_snapshot: string
          id?: string
          org_id: string
          profile_id: string
          profile_name_snapshot: string
          retained?: boolean
          summary: string
          time_taken_minutes?: number
        }
        Update: {
          client_id?: string | null
          client_name_snapshot?: string | null
          created_at?: string
          date?: string
          heading_id?: string | null
          heading_snapshot?: string
          id?: string
          org_id?: string
          profile_id?: string
          profile_name_snapshot?: string
          retained?: boolean
          summary?: string
          time_taken_minutes?: number
        }
        Relationships: [
          { foreignKeyName: "activities_client_id_fkey"; columns: ["client_id"]; isOneToOne: false; referencedRelation: "clients"; referencedColumns: ["id"] },
          { foreignKeyName: "activities_heading_id_fkey"; columns: ["heading_id"]; isOneToOne: false; referencedRelation: "activity_headings"; referencedColumns: ["id"] },
          { foreignKeyName: "activities_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
          { foreignKeyName: "activities_profile_id_fkey"; columns: ["profile_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      activity_headings: {
        Row: { created_at: string; created_by: string | null; id: string; name: string; org_id: string }
        Insert: { created_at?: string; created_by?: string | null; id?: string; name: string; org_id: string }
        Update: { created_at?: string; created_by?: string | null; id?: string; name?: string; org_id?: string }
        Relationships: [
          { foreignKeyName: "activity_headings_created_by_fkey"; columns: ["created_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "activity_headings_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
        ]
      }
      attendance: {
        Row: {
          created_at: string
          date: string
          first_half_lat: number | null
          first_half_lng: number | null
          first_half_status: Database["public"]["Enums"]["attendance_status"]
          first_half_time: string | null
          id: string
          org_id: string
          profile_id: string
          second_half_lat: number | null
          second_half_lng: number | null
          second_half_status: Database["public"]["Enums"]["attendance_status"]
          second_half_time: string | null
          source: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          date: string
          first_half_lat?: number | null
          first_half_lng?: number | null
          first_half_status?: Database["public"]["Enums"]["attendance_status"]
          first_half_time?: string | null
          id?: string
          org_id: string
          profile_id: string
          second_half_lat?: number | null
          second_half_lng?: number | null
          second_half_status?: Database["public"]["Enums"]["attendance_status"]
          second_half_time?: string | null
          source?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          first_half_lat?: number | null
          first_half_lng?: number | null
          first_half_status?: Database["public"]["Enums"]["attendance_status"]
          first_half_time?: string | null
          id?: string
          org_id?: string
          profile_id?: string
          second_half_lat?: number | null
          second_half_lng?: number | null
          second_half_status?: Database["public"]["Enums"]["attendance_status"]
          second_half_time?: string | null
          source?: string
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: "attendance_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
          { foreignKeyName: "attendance_profile_id_fkey"; columns: ["profile_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      attendance_requests: {
        Row: {
          created_at: string
          date: string
          id: string
          location_lat: number | null
          location_lng: number | null
          location_text: string | null
          org_id: string
          profile_id: string
          profile_name_snapshot: string
          reason: string | null
          request_type: Database["public"]["Enums"]["request_type"]
          reviewed_at: string | null
          reviewer_id: string | null
          reviewer_note: string | null
          status: Database["public"]["Enums"]["request_status"]
        }
        Insert: {
          created_at?: string
          date: string
          id?: string
          location_lat?: number | null
          location_lng?: number | null
          location_text?: string | null
          org_id: string
          profile_id: string
          profile_name_snapshot: string
          reason?: string | null
          request_type: Database["public"]["Enums"]["request_type"]
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_note?: string | null
          status?: Database["public"]["Enums"]["request_status"]
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          location_lat?: number | null
          location_lng?: number | null
          location_text?: string | null
          org_id?: string
          profile_id?: string
          profile_name_snapshot?: string
          reason?: string | null
          request_type?: Database["public"]["Enums"]["request_type"]
          reviewed_at?: string | null
          reviewer_id?: string | null
          reviewer_note?: string | null
          status?: Database["public"]["Enums"]["request_status"]
        }
        Relationships: [
          { foreignKeyName: "attendance_requests_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
          { foreignKeyName: "attendance_requests_profile_id_fkey"; columns: ["profile_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "attendance_requests_reviewer_id_fkey"; columns: ["reviewer_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
          org_id: string
          performed_by: string | null
          performed_by_name: string | null
          record_id: string | null
          table_name: string
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          org_id: string
          performed_by?: string | null
          performed_by_name?: string | null
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          org_id?: string
          performed_by?: string | null
          performed_by_name?: string | null
          record_id?: string | null
          table_name?: string
        }
        Relationships: [
          { foreignKeyName: "audit_log_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
          { foreignKeyName: "audit_log_performed_by_fkey"; columns: ["performed_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      clients: {
        Row: {
          address: string | null
          client_type: Database["public"]["Enums"]["client_type"]
          created_at: string
          created_by: string | null
          deleted_at: string | null
          gstin: string | null
          id: string
          name: string
          org_id: string
          pan: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          address?: string | null
          client_type: Database["public"]["Enums"]["client_type"]
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          gstin?: string | null
          id?: string
          name: string
          org_id: string
          pan?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address?: string | null
          client_type?: Database["public"]["Enums"]["client_type"]
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          gstin?: string | null
          id?: string
          name?: string
          org_id?: string
          pan?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          { foreignKeyName: "clients_created_by_fkey"; columns: ["created_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "clients_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
          { foreignKeyName: "clients_updated_by_fkey"; columns: ["updated_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      employee_permissions: {
        Row: { granted_at: string; granted_by: string | null; id: string; org_id: string; permission_key: string; profile_id: string }
        Insert: { granted_at?: string; granted_by?: string | null; id?: string; org_id: string; permission_key: string; profile_id: string }
        Update: { granted_at?: string; granted_by?: string | null; id?: string; org_id?: string; permission_key?: string; profile_id?: string }
        Relationships: [
          { foreignKeyName: "employee_permissions_granted_by_fkey"; columns: ["granted_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "employee_permissions_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
          { foreignKeyName: "employee_permissions_profile_id_fkey"; columns: ["profile_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      notifications: {
        Row: { created_at: string; id: string; is_read: boolean; message: string; org_id: string; profile_id: string; type: string }
        Insert: { created_at?: string; id?: string; is_read?: boolean; message: string; org_id: string; profile_id: string; type: string }
        Update: { created_at?: string; id?: string; is_read?: boolean; message?: string; org_id?: string; profile_id?: string; type?: string }
        Relationships: [
          { foreignKeyName: "notifications_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
          { foreignKeyName: "notifications_profile_id_fkey"; columns: ["profile_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      organizations: {
        Row: {
          address: string | null
          attendance_window_minutes: number
          created_at: string
          deleted_at: string | null
          email: string | null
          first_half_cutoff: string
          id: string
          logo_url: string | null
          name: string
          org_code: string
          second_half_cutoff: string
        }
        Insert: {
          address?: string | null
          attendance_window_minutes?: number
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          first_half_cutoff?: string
          id?: string
          logo_url?: string | null
          name: string
          org_code: string
          second_half_cutoff?: string
        }
        Update: {
          address?: string | null
          attendance_window_minutes?: number
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          first_half_cutoff?: string
          id?: string
          logo_url?: string | null
          name?: string
          org_code?: string
          second_half_cutoff?: string
        }
        Relationships: []
      }
      pending_employees: {
        Row: {
          claimed: boolean
          created_at: string
          created_by: string | null
          designation: string | null
          email: string
          employee_code: string
          first_half_cutoff: string | null
          id: string
          name: string
          org_id: string
          second_half_cutoff: string | null
        }
        Insert: {
          claimed?: boolean
          created_at?: string
          created_by?: string | null
          designation?: string | null
          email: string
          employee_code: string
          first_half_cutoff?: string | null
          id?: string
          name: string
          org_id: string
          second_half_cutoff?: string | null
        }
        Update: {
          claimed?: boolean
          created_at?: string
          created_by?: string | null
          designation?: string | null
          email?: string
          employee_code?: string
          first_half_cutoff?: string | null
          id?: string
          name?: string
          org_id?: string
          second_half_cutoff?: string | null
        }
        Relationships: [
          { foreignKeyName: "pending_employees_created_by_fkey"; columns: ["created_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "pending_employees_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
        ]
      }
      profiles: {
        Row: {
          activated_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          designation: string | null
          email: string
          employee_code: string | null
          first_half_cutoff: string | null
          id: string
          is_active: boolean
          is_primary_admin: boolean
          name: string
          org_id: string
          role: Database["public"]["Enums"]["user_role"]
          second_half_cutoff: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          activated_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          designation?: string | null
          email: string
          employee_code?: string | null
          first_half_cutoff?: string | null
          id: string
          is_active?: boolean
          is_primary_admin?: boolean
          name: string
          org_id: string
          role?: Database["public"]["Enums"]["user_role"]
          second_half_cutoff?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          activated_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          designation?: string | null
          email?: string
          employee_code?: string | null
          first_half_cutoff?: string | null
          id?: string
          is_active?: boolean
          is_primary_admin?: boolean
          name?: string
          org_id?: string
          role?: Database["public"]["Enums"]["user_role"]
          second_half_cutoff?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          { foreignKeyName: "profiles_created_by_fkey"; columns: ["created_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "profiles_org_id_fkey"; columns: ["org_id"]; isOneToOne: false; referencedRelation: "organizations"; referencedColumns: ["id"] },
          { foreignKeyName: "profiles_updated_by_fkey"; columns: ["updated_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_employee_profile: { Args: { p_email: string }; Returns: string }
      delete_organization: { Args: { p_org_id: string }; Returns: undefined }
      has_permission: { Args: { perm_key: string }; Returns: boolean }
      is_employer: { Args: Record<PropertyKey, never>; Returns: boolean }
      my_org_id: { Args: Record<PropertyKey, never>; Returns: string }
      my_role: { Args: Record<PropertyKey, never>; Returns: Database["public"]["Enums"]["user_role"] }
      purge_expired_activities: { Args: Record<PropertyKey, never>; Returns: undefined }
      register_organization: {
        Args: {
          p_address: string
          p_admin_designation: string
          p_admin_name: string
          p_email: string
          p_first_half_cutoff: string
          p_logo_url: string | null
          p_org_code: string
          p_org_name: string
          p_second_half_cutoff: string
        }
        Returns: string
      }
    }
    Enums: {
      attendance_status: "present" | "absent" | "pending"
      client_type:
        | "Individual"
        | "HUF"
        | "Partnership"
        | "LLP"
        | "Domestic Company"
        | "Foreign Company"
        | "AOP"
        | "BOI"
        | "Others"
      request_status: "pending" | "approved" | "rejected"
      request_type: "leave" | "wfh" | "manual"
      user_role: "employer" | "employee"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database["public"]

export type Tables<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Update"]
export type Enums<T extends keyof DefaultSchema["Enums"]> = DefaultSchema["Enums"][T]

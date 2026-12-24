export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      adrac_admin_users: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "adrac_admin_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedSchema: "auth"
          },
        ]
      }
      adrac_training_registrations: {
        Row: {
          academic_qualification: string
          continuation_token_expiry: string
          continuation_token_hash: string
          created_at: string
          delegate_name: string
          designation: string
          email_address: string
          id: string
          idempotency_key: string
          mobile_number: string
          office_address: string
          organisation_name: string
          payment_date: string
          payment_declaration_timestamp: string | null
          payment_status: string
          professional_qualification: string
          registration_reference: string
          registration_status: string
          updated_at: string
        }
        Insert: {
          academic_qualification: string
          continuation_token_expiry: string
          continuation_token_hash: string
          created_at?: string
          delegate_name: string
          designation: string
          email_address: string
          id?: string
          idempotency_key: string
          mobile_number: string
          office_address: string
          organisation_name: string
          payment_date: string
          payment_declaration_timestamp?: string | null
          payment_status?: string
          professional_qualification: string
          registration_reference: string
          registration_status?: string
          updated_at?: string
        }
        Update: {
          academic_qualification?: string
          continuation_token_expiry?: string
          continuation_token_hash?: string
          created_at?: string
          delegate_name?: string
          designation?: string
          email_address?: string
          id?: string
          idempotency_key?: string
          mobile_number?: string
          office_address?: string
          organisation_name?: string
          payment_date?: string
          payment_declaration_timestamp?: string | null
          payment_status?: string
          professional_qualification?: string
          registration_reference?: string
          registration_status?: string
          updated_at?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          amount_kobo: number
          check_in: string | null
          check_out: string | null
          created_at: string
          currency: string
          email: string
          full_name: string
          guests: number | null
          id: string
          nights: number | null
          paystack_response: Json | null
          phone: string | null
          reference: string
          room_label: string | null
          room_type: string | null
          special_requests: string | null
          status: string
        }
        Insert: {
          amount_kobo: number
          check_in?: string | null
          check_out?: string | null
          created_at?: string
          currency?: string
          email: string
          full_name: string
          guests?: number | null
          id?: string
          nights?: number | null
          paystack_response?: Json | null
          phone?: string | null
          reference: string
          room_label?: string | null
          room_type?: string | null
          special_requests?: string | null
          status?: string
        }
        Update: {
          amount_kobo?: number
          check_in?: string | null
          check_out?: string | null
          created_at?: string
          currency?: string
          email?: string
          full_name?: string
          guests?: number | null
          id?: string
          nights?: number | null
          paystack_response?: Json | null
          phone?: string | null
          reference?: string
          room_label?: string | null
          room_type?: string | null
          special_requests?: string | null
          status?: string
        }
        Relationships: []
      }
      training_registrations: {
        Row: {
          amount_kobo: number
          created_at: string
          currency: string
          email: string
          form_data: Json | null
          full_name: string | null
          id: string
          job_title: string | null
          organisation: string | null
          paystack_response: Json | null
          phone: string | null
          reference: string
          status: string
          training_id: string
          training_title: string
        }
        Insert: {
          amount_kobo: number
          created_at?: string
          currency?: string
          email: string
          form_data?: Json | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          organisation?: string | null
          paystack_response?: Json | null
          phone?: string | null
          reference: string
          status?: string
          training_id: string
          training_title: string
        }
        Update: {
          amount_kobo?: number
          created_at?: string
          currency?: string
          email?: string
          form_data?: Json | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          organisation?: string | null
          paystack_response?: Json | null
          phone?: string | null
          reference?: string
          status?: string
          training_id?: string
          training_title?: string
        }
        Relationships: []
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
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

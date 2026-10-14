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
      opportunities: {
        Row: {
          category: string
          certificate_info: string | null
          contact_email: string | null
          created_at: string
          deadline: string
          description: string
          details: Json
          eligibility: string | null
          ends_on: string | null
          external_link: string | null
          host_id: string
          id: string
          is_free: boolean
          level: string | null
          location: string | null
          mode: string
          organizer: string
          participation: string | null
          prizes: string | null
          registration_opens: string | null
          review_note: string | null
          rules: string | null
          skills: string[]
          starts_on: string | null
          status: string
          summary: string
          tags: string[]
          team_size: string | null
          timezone: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          certificate_info?: string | null
          contact_email?: string | null
          created_at?: string
          deadline: string
          description: string
          details?: Json
          eligibility?: string | null
          ends_on?: string | null
          external_link?: string | null
          host_id: string
          id?: string
          is_free?: boolean
          level?: string | null
          location?: string | null
          mode?: string
          organizer: string
          participation?: string | null
          prizes?: string | null
          registration_opens?: string | null
          review_note?: string | null
          rules?: string | null
          skills?: string[]
          starts_on?: string | null
          status?: string
          summary: string
          tags?: string[]
          team_size?: string | null
          timezone?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          certificate_info?: string | null
          contact_email?: string | null
          created_at?: string
          deadline?: string
          description?: string
          details?: Json
          eligibility?: string | null
          ends_on?: string | null
          external_link?: string | null
          host_id?: string
          id?: string
          is_free?: boolean
          level?: string | null
          location?: string | null
          mode?: string
          organizer?: string
          participation?: string | null
          prizes?: string | null
          registration_opens?: string | null
          review_note?: string | null
          rules?: string | null
          skills?: string[]
          starts_on?: string | null
          status?: string
          summary?: string
          tags?: string[]
          team_size?: string | null
          timezone?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          college: string | null
          created_at: string
          display_name: string | null
          id: string
        }
        Insert: {
          college?: string | null
          created_at?: string
          display_name?: string | null
          id: string
        }
        Update: {
          college?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          answers: Json
          id: string
          late: boolean
          quiz_id: string
          score: number | null
          started_at: string
          submitted_at: string | null
          total: number | null
          user_id: string
        }
        Insert: {
          answers?: Json
          id?: string
          late?: boolean
          quiz_id: string
          score?: number | null
          started_at?: string
          submitted_at?: string | null
          total?: number | null
          user_id: string
        }
        Update: {
          answers?: Json
          id?: string
          late?: boolean
          quiz_id?: string
          score?: number | null
          started_at?: string
          submitted_at?: string | null
          total?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          correct_index: number
          id: string
          options: string[]
          position: number
          prompt: string
          quiz_id: string
        }
        Insert: {
          correct_index: number
          id?: string
          options: string[]
          position?: number
          prompt: string
          quiz_id: string
        }
        Update: {
          correct_index?: number
          id?: string
          options?: string[]
          position?: number
          prompt?: string
          quiz_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          description: string
          host_id: string
          id: string
          opportunity_id: string | null
          seconds_per_question: number
          status: string
          title: string
        }
        Insert: {
          created_at?: string
          description?: string
          host_id: string
          id?: string
          opportunity_id?: string | null
          seconds_per_question?: number
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          host_id?: string
          id?: string
          opportunity_id?: string | null
          seconds_per_question?: number
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          created_at: string
          note: string | null
          opportunity_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          note?: string | null
          opportunity_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          note?: string | null
          opportunity_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_opportunities: {
        Row: {
          created_at: string
          opportunity_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          opportunity_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          opportunity_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_opportunities_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      quiz_questions_public: {
        Args: { _quiz_id: string }
        Returns: {
          id: string
          options: string[]
          position: number
          prompt: string
        }[]
      }
      registration_count: { Args: { _id: string }; Returns: number }
      start_quiz_attempt: { Args: { _quiz_id: string }; Returns: string }
      submit_quiz_attempt: {
        Args: { _answers: Json; _attempt_id: string }
        Returns: {
          late: boolean
          results: Json
          score: number
          total: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const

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
      certificates: {
        Row: {
          attempt_id: string | null
          canonical_certificate_id: string | null
          eligibility: string | null
          event_dates: string | null
          event_title: string
          id: string
          issued_at: string
          issued_by: string | null
          kind: string
          mode: string | null
          opportunity_id: string | null
          organizer: string
          quiz_id: string | null
          recipient_name: string
          revoked: boolean
          score: string | null
          source: string
          user_id: string
        }
        Insert: {
          attempt_id?: string | null
          canonical_certificate_id?: string | null
          eligibility?: string | null
          event_dates?: string | null
          event_title: string
          id: string
          issued_at?: string
          issued_by?: string | null
          kind?: string
          mode?: string | null
          opportunity_id?: string | null
          organizer?: string
          quiz_id?: string | null
          recipient_name: string
          revoked?: boolean
          score?: string | null
          source: string
          user_id: string
        }
        Update: {
          attempt_id?: string | null
          canonical_certificate_id?: string | null
          eligibility?: string | null
          event_dates?: string | null
          event_title?: string
          id?: string
          issued_at?: string
          issued_by?: string | null
          kind?: string
          mode?: string | null
          opportunity_id?: string | null
          organizer?: string
          quiz_id?: string | null
          recipient_name?: string
          revoked?: boolean
          score?: string | null
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_items: {
        Row: {
          created_at: string
          id: string
          link: string
          opportunity_id: string | null
          published_at: string | null
          source_id: string
          status: string
          summary: string
          title: string
        }
        Insert: {
          created_at?: string
          id?: string
          link: string
          opportunity_id?: string | null
          published_at?: string | null
          source_id: string
          status?: string
          summary?: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          link?: string
          opportunity_id?: string | null
          published_at?: string | null
          source_id?: string
          status?: string
          summary?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_items_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "feed_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_sources: {
        Row: {
          created_at: string
          default_category: string
          id: string
          last_synced_at: string | null
          name: string
          url: string
        }
        Insert: {
          created_at?: string
          default_category?: string
          id?: string
          last_synced_at?: string | null
          name: string
          url: string
        }
        Update: {
          created_at?: string
          default_category?: string
          id?: string
          last_synced_at?: string | null
          name?: string
          url?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          link: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          kind: string
          link?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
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
          available: boolean
          bio: string
          branch: string
          city: string
          college: string | null
          country: string
          course: string
          created_at: string
          display_name: string | null
          id: string
          interests: string[]
          is_public: boolean
          portfolio_url: string
          profile_completed: boolean
          region: string
          skills: string[]
          study_year: string
        }
        Insert: {
          available?: boolean
          bio?: string
          branch?: string
          city?: string
          college?: string | null
          country?: string
          course?: string
          created_at?: string
          display_name?: string | null
          id: string
          interests?: string[]
          is_public?: boolean
          portfolio_url?: string
          profile_completed?: boolean
          region?: string
          skills?: string[]
          study_year?: string
        }
        Update: {
          available?: boolean
          bio?: string
          branch?: string
          city?: string
          college?: string | null
          country?: string
          course?: string
          created_at?: string
          display_name?: string | null
          id?: string
          interests?: string[]
          is_public?: boolean
          portfolio_url?: string
          profile_completed?: boolean
          region?: string
          skills?: string[]
          study_year?: string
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
          college: string | null
          created_at: string
          host_note: string | null
          note: string | null
          opportunity_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          college?: string | null
          created_at?: string
          host_note?: string | null
          note?: string | null
          opportunity_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          college?: string | null
          created_at?: string
          host_note?: string | null
          note?: string | null
          opportunity_id?: string
          status?: string
          updated_at?: string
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
      reminder_prefs: {
        Row: {
          browser: boolean
          days_before: number[]
          email: boolean
          in_app: boolean
          include_registered: boolean
          include_saved: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          browser?: boolean
          days_before?: number[]
          email?: boolean
          in_app?: boolean
          include_registered?: boolean
          include_saved?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          browser?: boolean
          days_before?: number[]
          email?: boolean
          in_app?: boolean
          include_registered?: boolean
          include_saved?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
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
      student_contacts: {
        Row: {
          gender: string
          phone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          gender?: string
          phone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          gender?: string
          phone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_invitations: {
        Row: {
          created_at: string
          id: string
          invitee_id: string
          inviter_id: string
          responded_at: string | null
          status: string
          team_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          invitee_id: string
          inviter_id: string
          responded_at?: string | null
          status?: string
          team_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invitee_id?: string
          inviter_id?: string
          responded_at?: string | null
          status?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_invitations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          display_name: string
          is_leader: boolean
          joined_at: string
          team_id: string
          user_id: string
        }
        Insert: {
          display_name: string
          is_leader?: boolean
          joined_at?: string
          team_id: string
          user_id: string
        }
        Update: {
          display_name?: string
          is_leader?: boolean
          joined_at?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_requests: {
        Row: {
          created_at: string
          display_name: string
          id: string
          message: string
          status: string
          team_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string
          id?: string
          message?: string
          status?: string
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          message?: string
          status?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_requests_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          description: string
          id: string
          leader_id: string
          max_members: number
          name: string
          roles: string[]
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          leader_id: string
          max_members?: number
          name: string
          roles?: string[]
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          leader_id?: string
          max_members?: number
          name?: string
          roles?: string[]
        }
        Relationships: []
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
      decide_team_request: {
        Args: { _accept: boolean; _request_id: string }
        Returns: undefined
      }
      display_name_of: { Args: { _u: string }; Returns: string }
      event_registrants: {
        Args: { _opportunity_id: string }
        Returns: {
          certificate_id: string
          college: string
          display_name: string
          host_note: string
          note: string
          registered_at: string
          status: string
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_team_leader: {
        Args: { _team: string; _user: string }
        Returns: boolean
      }
      is_team_member: {
        Args: { _team: string; _user: string }
        Returns: boolean
      }
      issue_event_certificate: {
        Args: { _kind?: string; _opportunity_id: string; _user_id: string }
        Returns: string
      }
      my_team_invitations: {
        Args: never
        Returns: {
          description: string
          id: string
          inviter_name: string
          status: string
          team_id: string
          team_name: string
        }[]
      }
      new_certificate_id: { Args: { _prefix: string }; Returns: string }
      notify: {
        Args: {
          _body: string
          _kind: string
          _link: string
          _title: string
          _user: string
        }
        Returns: undefined
      }
      open_teams: {
        Args: never
        Returns: {
          description: string
          has_pending: boolean
          id: string
          is_member: boolean
          max_members: number
          member_count: number
          name: string
          roles: string[]
        }[]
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
      respond_team_invitation: {
        Args: { _accept: boolean; _invitation_id: string }
        Returns: undefined
      }
      save_student_profile: {
        Args: { _phone: string; _profile: Json }
        Returns: undefined
      }
      send_team_invitation: {
        Args: { _invitee_id: string; _team_id: string }
        Returns: string
      }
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
      verify_certificate: {
        Args: { _id: string }
        Returns: {
          eligibility: string
          event_dates: string
          event_title: string
          id: string
          issued_at: string
          kind: string
          mode: string
          organizer: string
          recipient_name: string
          revoked: boolean
          score: string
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

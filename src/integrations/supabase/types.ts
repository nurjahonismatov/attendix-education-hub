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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      attendance: {
        Row: {
          id: string
          institution_id: string
          lesson_id: string
          marked_at: string
          marked_by: string | null
          status: Database["public"]["Enums"]["att_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          institution_id: string
          lesson_id: string
          marked_at?: string
          marked_by?: string | null
          status: Database["public"]["Enums"]["att_status"]
          student_id: string
        }
        Update: {
          id?: string
          institution_id?: string
          lesson_id?: string
          marked_at?: string
          marked_by?: string | null
          status?: Database["public"]["Enums"]["att_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: number
          institution_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: number
          institution_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: number
          institution_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          address: string
          id: string
          institution_id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          id?: string
          institution_id: string
          name: string
        }
        Update: {
          address?: string
          id?: string
          institution_id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "branches_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      grades: {
        Row: {
          created_by: string | null
          grade_date: string
          id: string
          institution_id: string
          note: string | null
          student_id: string
          subject_id: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          grade_date?: string
          id?: string
          institution_id: string
          note?: string | null
          student_id: string
          subject_id?: string | null
          value: number
        }
        Update: {
          created_by?: string | null
          grade_date?: string
          id?: string
          institution_id?: string
          note?: string | null
          student_id?: string
          subject_id?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "grades_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grades_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grades_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          branch_id: string | null
          id: string
          institution_id: string
          name: string
          teacher_member_id: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          id?: string
          institution_id: string
          name: string
          teacher_member_id?: string | null
        }
        Update: {
          branch_id?: string | null
          id?: string
          institution_id?: string
          name?: string
          teacher_member_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "groups_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_teacher_member_id_fkey"
            columns: ["teacher_member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      homework: {
        Row: {
          created_at: string
          created_by: string
          description: string
          due_date: string
          group_id: string
          id: string
          institution_id: string
          subject_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          description?: string
          due_date: string
          group_id: string
          id?: string
          institution_id: string
          subject_id: string
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string
          due_date?: string
          group_id?: string
          id?: string
          institution_id?: string
          subject_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "homework_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "homework_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      homework_submissions: {
        Row: {
          answer: string
          homework_id: string
          id: string
          student_id: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          homework_id: string
          id?: string
          student_id: string
          submitted_at?: string
        }
        Update: {
          answer?: string
          homework_id?: string
          id?: string
          student_id?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_submissions_homework_id_fkey"
            columns: ["homework_id"]
            isOneToOne: false
            referencedRelation: "homework"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "homework_submissions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      institutions: {
        Row: {
          created_at: string
          created_by: string
          id: string
          join_code: string
          kind: string
          name: string
          plan: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          join_code?: string
          kind?: string
          name: string
          plan?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          join_code?: string
          kind?: string
          name?: string
          plan?: string
        }
        Relationships: []
      }
      lessons: {
        Row: {
          completed: boolean
          created_at: string
          group_id: string
          id: string
          institution_id: string
          lesson_date: string
          qr_expires_at: string
          qr_token: string
          start_time: string | null
          subject_id: string | null
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          group_id: string
          id?: string
          institution_id: string
          lesson_date?: string
          qr_expires_at?: string
          qr_token?: string
          start_time?: string | null
          subject_id?: string | null
          teacher_id?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          group_id?: string
          id?: string
          institution_id?: string
          lesson_date?: string
          qr_expires_at?: string
          qr_token?: string
          start_time?: string | null
          subject_id?: string | null
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          approved: boolean
          created_at: string
          full_name: string
          id: string
          institution_id: string
          phone: string | null
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          created_at?: string
          full_name?: string
          id?: string
          institution_id: string
          phone?: string | null
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          approved?: boolean
          created_at?: string
          full_name?: string
          id?: string
          institution_id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "members_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_links: {
        Row: {
          id: string
          parent_user_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          parent_user_id: string
          student_id: string
        }
        Update: {
          id?: string
          parent_user_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_links_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          institution_id: string
          month: string
          paid: boolean
          student_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          institution_id: string
          month: string
          paid?: boolean
          student_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          institution_id?: string
          month?: string
          paid?: boolean
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          full_name: string
          id: string
          language: string
          theme: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          full_name?: string
          id: string
          language?: string
          theme?: string
        }
        Update: {
          avatar_url?: string | null
          full_name?: string
          id?: string
          language?: string
          theme?: string
        }
        Relationships: []
      }
      sms_logs: {
        Row: {
          attempts: number
          created_at: string
          error: string | null
          id: string
          institution_id: string
          lesson_id: string | null
          message: string
          next_retry_at: string | null
          phone: string | null
          provider_id: string | null
          sent_at: string | null
          status: string
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          institution_id: string
          lesson_id?: string | null
          message: string
          next_retry_at?: string | null
          phone?: string | null
          provider_id?: string | null
          sent_at?: string | null
          status?: string
          student_id?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          institution_id?: string
          lesson_id?: string | null
          message?: string
          next_retry_at?: string | null
          phone?: string | null
          provider_id?: string | null
          sent_at?: string | null
          status?: string
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sms_logs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_logs_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_logs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_templates: {
        Row: {
          absent_template: string
          institution_id: string
        }
        ComputedFields: never
        Insert: {
          absent_template?: string
          institution_id: string
        }
        Update: {
          absent_template?: string
          institution_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sms_templates_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          created_at: string
          full_name: string
          group_id: string | null
          id: string
          institution_id: string
          parent_phone: string | null
          parent_phone_verified: boolean
          parent_verified_at: string | null
          parent_verified_by: string | null
          student_code: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          group_id?: string | null
          id?: string
          institution_id: string
          parent_phone?: string | null
          parent_phone_verified?: boolean
          parent_verified_at?: string | null
          parent_verified_by?: string | null
          student_code?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          group_id?: string | null
          id?: string
          institution_id?: string
          parent_phone?: string | null
          parent_phone_verified?: boolean
          parent_verified_at?: string | null
          parent_verified_by?: string | null
          student_code?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          id: string
          institution_id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          institution_id: string
          name: string
        }
        Update: {
          id?: string
          institution_id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "subjects_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          expires_at: string | null
          institution_id: string
          plan: string
          provider_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string | null
          institution_id: string
          plan?: string
          provider_id?: string | null
          status?: string
        }
        Update: {
          expires_at?: string | null
          institution_id?: string
          plan?: string
          provider_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable: {
        Row: {
          end_time: string
          group_id: string
          id: string
          institution_id: string
          room: string
          start_time: string
          subject_id: string
          teacher_member_id: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          end_time: string
          group_id: string
          id?: string
          institution_id: string
          room?: string
          start_time: string
          subject_id: string
          teacher_member_id: string
          weekday: number
        }
        Update: {
          end_time?: string
          group_id?: string
          id?: string
          institution_id?: string
          room?: string
          start_time?: string
          subject_id?: string
          teacher_member_id?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "timetable_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_teacher_member_id_fkey"
            columns: ["teacher_member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: string
          user_id: string
        }
        Update: {
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_see_student: { Args: { _sid: string }; Returns: boolean }
      can_teach: { Args: { _group: string; _inst: string }; Returns: boolean }
      claim_sms: {
        Args: { _id: string }
        Returns: {
          attempts: number
          created_at: string
          error: string | null
          id: string
          institution_id: string
          lesson_id: string | null
          message: string
          next_retry_at: string | null
          phone: string | null
          provider_id: string | null
          sent_at: string | null
          status: string
          student_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "sms_logs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      confirm_attendance: {
        Args: {
          _date: string
          _group: string
          _inst: string
          _marks: Json
          _subject: string
        }
        Returns: string
      }
      create_institution: {
        Args: { _full_name: string; _kind: string; _name: string }
        Returns: string
      }
      director_link_parent: {
        Args: { _parent: string; _student: string }
        Returns: undefined
      }
      finish_qr_lesson: { Args: { _lesson: string }; Returns: undefined }
      institution_enabled: { Args: { _inst: string }; Returns: boolean }
      is_director: { Args: { _inst: string }; Returns: boolean }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      join_institution: {
        Args: {
          _code: string
          _full_name: string
          _phone: string
          _role: Database["public"]["Enums"]["member_role"]
        }
        Returns: string
      }
      link_student: { Args: { _code: string; _phone: string }; Returns: string }
      my_role: {
        Args: { _inst: string }
        Returns: Database["public"]["Enums"]["member_role"]
      }
      qr_check_in: { Args: { _token: string }; Returns: string }
      revoke_parent_link: {
        Args: { _parent: string; _student: string }
        Returns: undefined
      }
      school_summary: { Args: { _inst: string }; Returns: Json }
      update_attendance: {
        Args: {
          _id: string
          _status: Database["public"]["Enums"]["att_status"]
        }
        Returns: undefined
      }
    }
    Enums: {
      att_status: "present" | "absent" | "late" | "excused" | "left_early"
      member_role: "director" | "teacher" | "student" | "parent"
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
      att_status: ["present", "absent", "late", "excused", "left_early"],
      member_role: ["director", "teacher", "student", "parent"],
    },
  },
} as const

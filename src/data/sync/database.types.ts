export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      farms: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          household_id: string;
          id: string;
          name: string;
          synced_at: string;
          tree_status_counts: Json | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at: string;
          deleted_at?: string | null;
          household_id: string;
          id: string;
          name: string;
          synced_at?: string;
          tree_status_counts?: Json | null;
          updated_at: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          household_id?: string;
          id?: string;
          name?: string;
          synced_at?: string;
          tree_status_counts?: Json | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'farms_household_id_fkey';
            columns: ['household_id'];
            isOneToOne: false;
            referencedRelation: 'households';
            referencedColumns: ['id'];
          },
        ];
      };
      households: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      invites: {
        Row: {
          code: string;
          created_at: string;
          created_by: string;
          expires_at: string;
          household_id: string;
          used_at: string | null;
          used_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          created_by: string;
          expires_at: string;
          household_id: string;
          used_at?: string | null;
          used_by?: string | null;
        };
        Update: {
          code?: string;
          created_at?: string;
          created_by?: string;
          expires_at?: string;
          household_id?: string;
          used_at?: string | null;
          used_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'invites_household_id_fkey';
            columns: ['household_id'];
            isOneToOne: false;
            referencedRelation: 'households';
            referencedColumns: ['id'];
          },
        ];
      };
      members: {
        Row: {
          created_at: string;
          display_name: string;
          household_id: string;
          role: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name: string;
          household_id: string;
          role: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          household_id?: string;
          role?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'members_household_id_fkey';
            columns: ['household_id'];
            isOneToOne: false;
            referencedRelation: 'households';
            referencedColumns: ['id'];
          },
        ];
      };
      parcels: {
        Row: {
          area_m2: number;
          created_at: string;
          deleted_at: string | null;
          farm_id: string;
          household_id: string;
          id: string;
          irrigation: string | null;
          name: string;
          synced_at: string;
          tree_count: number;
          updated_at: string;
          variety: string | null;
        };
        ComputedFields: never;
        Insert: {
          area_m2: number;
          created_at: string;
          deleted_at?: string | null;
          farm_id: string;
          household_id: string;
          id: string;
          irrigation?: string | null;
          name: string;
          synced_at?: string;
          tree_count: number;
          updated_at: string;
          variety?: string | null;
        };
        Update: {
          area_m2?: number;
          created_at?: string;
          deleted_at?: string | null;
          farm_id?: string;
          household_id?: string;
          id?: string;
          irrigation?: string | null;
          name?: string;
          synced_at?: string;
          tree_count?: number;
          updated_at?: string;
          variety?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'parcels_farm_id_household_id_fkey';
            columns: ['farm_id', 'household_id'];
            isOneToOne: false;
            referencedRelation: 'farms';
            referencedColumns: ['id', 'household_id'];
          },
          {
            foreignKeyName: 'parcels_household_id_fkey';
            columns: ['household_id'];
            isOneToOne: false;
            referencedRelation: 'households';
            referencedColumns: ['id'];
          },
        ];
      };
      photos: {
        Row: {
          content_type: string;
          created_at: string;
          deleted_at: string | null;
          household_id: string;
          id: string;
          storage_path: string;
          synced_at: string;
          updated_at: string;
          work_id: string;
        };
        ComputedFields: never;
        Insert: {
          content_type: string;
          created_at: string;
          deleted_at?: string | null;
          household_id: string;
          id: string;
          storage_path: string;
          synced_at?: string;
          updated_at: string;
          work_id: string;
        };
        Update: {
          content_type?: string;
          created_at?: string;
          deleted_at?: string | null;
          household_id?: string;
          id?: string;
          storage_path?: string;
          synced_at?: string;
          updated_at?: string;
          work_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'photos_household_id_fkey';
            columns: ['household_id'];
            isOneToOne: false;
            referencedRelation: 'households';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'photos_work_id_household_id_fkey';
            columns: ['work_id', 'household_id'];
            isOneToOne: false;
            referencedRelation: 'works';
            referencedColumns: ['id', 'household_id'];
          },
        ];
      };
      works: {
        Row: {
          cost_cents: number;
          created_at: string;
          date: string;
          deleted_at: string | null;
          farm_id: string;
          household_id: string;
          id: string;
          notes: string | null;
          parcel_id: string;
          rows_from: number | null;
          rows_to: number | null;
          synced_at: string;
          title: string;
          type: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          cost_cents: number;
          created_at: string;
          date: string;
          deleted_at?: string | null;
          farm_id: string;
          household_id: string;
          id: string;
          notes?: string | null;
          parcel_id: string;
          rows_from?: number | null;
          rows_to?: number | null;
          synced_at?: string;
          title: string;
          type: string;
          updated_at: string;
        };
        Update: {
          cost_cents?: number;
          created_at?: string;
          date?: string;
          deleted_at?: string | null;
          farm_id?: string;
          household_id?: string;
          id?: string;
          notes?: string | null;
          parcel_id?: string;
          rows_from?: number | null;
          rows_to?: number | null;
          synced_at?: string;
          title?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'works_farm_id_household_id_fkey';
            columns: ['farm_id', 'household_id'];
            isOneToOne: false;
            referencedRelation: 'farms';
            referencedColumns: ['id', 'household_id'];
          },
          {
            foreignKeyName: 'works_household_id_fkey';
            columns: ['household_id'];
            isOneToOne: false;
            referencedRelation: 'households';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'works_parcel_id_household_id_fkey';
            columns: ['parcel_id', 'household_id'];
            isOneToOne: false;
            referencedRelation: 'parcels';
            referencedColumns: ['id', 'household_id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_household: { Args: { display_name: string; household_name: string }; Returns: string };
      create_invite: {
        Args: Record<PropertyKey, never>;
        Returns: {
          code: string;
          expires_at: string;
        }[];
      };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      join_household: { Args: { display_name: string; invite_code: string }; Returns: string };
      my_household_id: { Args: Record<PropertyKey, never>; Returns: string };
      remove_member: { Args: { member_user_id: string }; Returns: undefined };
      set_member_role: { Args: { member_user_id: string; new_role: string }; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema['Tables'] & DefaultSchema['Views']) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;

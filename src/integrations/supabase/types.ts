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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      airlines: {
        Row: {
          id: string
          logo_path: string
          name: string
        }
        Insert: {
          id?: string
          logo_path: string
          name: string
        }
        Update: {
          id?: string
          logo_path?: string
          name?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          adults: number
          booking_code: string
          booking_type: Database["public"]["Enums"]["booking_type"]
          children: number
          created_at: string
          destination_city_id: string
          discount_amount: number
          end_date: string
          final_total: number
          id: string
          nights: number
          offer_code: string | null
          offer_discount_amount: number
          offer_points_spent: number
          passenger_total: number
          points_earned: number
          selected_bus_id: string | null
          selected_flight_id: string | null
          selected_hotel_id: string
          selected_package_id: string | null
          selected_transport: Database["public"]["Enums"]["transport_type"]
          start_date: string
          status: Database["public"]["Enums"]["booking_status"]
          subtotal: number
          tier_at_booking: Database["public"]["Enums"]["tier_type"]
          user_id: string
        }
        Insert: {
          adults: number
          booking_code: string
          booking_type: Database["public"]["Enums"]["booking_type"]
          children?: number
          created_at?: string
          destination_city_id: string
          discount_amount?: number
          end_date: string
          final_total: number
          id?: string
          nights: number
          offer_code?: string | null
          offer_discount_amount?: number
          offer_points_spent?: number
          passenger_total: number
          points_earned?: number
          selected_bus_id?: string | null
          selected_flight_id?: string | null
          selected_hotel_id: string
          selected_package_id?: string | null
          selected_transport: Database["public"]["Enums"]["transport_type"]
          start_date: string
          status?: Database["public"]["Enums"]["booking_status"]
          subtotal: number
          tier_at_booking?: Database["public"]["Enums"]["tier_type"]
          user_id: string
        }
        Update: {
          adults?: number
          booking_code?: string
          booking_type?: Database["public"]["Enums"]["booking_type"]
          children?: number
          created_at?: string
          destination_city_id?: string
          discount_amount?: number
          end_date?: string
          final_total?: number
          id?: string
          nights?: number
          offer_code?: string | null
          offer_discount_amount?: number
          offer_points_spent?: number
          passenger_total?: number
          points_earned?: number
          selected_bus_id?: string | null
          selected_flight_id?: string | null
          selected_hotel_id?: string
          selected_package_id?: string | null
          selected_transport?: Database["public"]["Enums"]["transport_type"]
          start_date?: string
          status?: Database["public"]["Enums"]["booking_status"]
          subtotal?: number
          tier_at_booking?: Database["public"]["Enums"]["tier_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_destination_city_id_fkey"
            columns: ["destination_city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_selected_bus_id_fkey"
            columns: ["selected_bus_id"]
            isOneToOne: false
            referencedRelation: "buses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_selected_flight_id_fkey"
            columns: ["selected_flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_selected_hotel_id_fkey"
            columns: ["selected_hotel_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_selected_package_id_fkey"
            columns: ["selected_package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bus_buslines: {
        Row: {
          bus_id: string
          busline_id: string
        }
        Insert: {
          bus_id: string
          busline_id: string
        }
        Update: {
          bus_id?: string
          busline_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bus_buslines_bus_id_fkey"
            columns: ["bus_id"]
            isOneToOne: false
            referencedRelation: "buses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bus_buslines_busline_id_fkey"
            columns: ["busline_id"]
            isOneToOne: false
            referencedRelation: "buslines"
            referencedColumns: ["id"]
          },
        ]
      }
      buses: {
        Row: {
          arrive_time: string
          bus_code: string
          city_id: string
          country_id: string
          depart_time: string
          from_city: string
          id: string
          price_per_adult: number
          price_per_child: number
          seats_available: number
          to_city: string
        }
        Insert: {
          arrive_time: string
          bus_code: string
          city_id: string
          country_id: string
          depart_time: string
          from_city?: string
          id?: string
          price_per_adult: number
          price_per_child: number
          seats_available: number
          to_city: string
        }
        Update: {
          arrive_time?: string
          bus_code?: string
          city_id?: string
          country_id?: string
          depart_time?: string
          from_city?: string
          id?: string
          price_per_adult?: number
          price_per_child?: number
          seats_available?: number
          to_city?: string
        }
        Relationships: [
          {
            foreignKeyName: "buses_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buses_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      buslines: {
        Row: {
          id: string
          logo_path: string
          name: string
        }
        Insert: {
          id?: string
          logo_path: string
          name: string
        }
        Update: {
          id?: string
          logo_path?: string
          name?: string
        }
        Relationships: []
      }
      cancellation_requests: {
        Row: {
          booking_id: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          fee_amount: number
          id: string
          reason: string
          requested_at: string
          status: Database["public"]["Enums"]["cancel_status"]
          user_id: string
        }
        Insert: {
          booking_id: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          fee_amount?: number
          id?: string
          reason: string
          requested_at?: string
          status?: Database["public"]["Enums"]["cancel_status"]
          user_id: string
        }
        Update: {
          booking_id?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          fee_amount?: number
          id?: string
          reason?: string
          requested_at?: string
          status?: Database["public"]["Enums"]["cancel_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cancellation_requests_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cancellation_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cancellation_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          country_id: string
          id: string
          name: string
          photo_path: string | null
        }
        Insert: {
          country_id: string
          id?: string
          name: string
          photo_path?: string | null
        }
        Update: {
          country_id?: string
          id?: string
          name?: string
          photo_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cities_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      countries: {
        Row: {
          id: string
          name: string
          photo_path: string | null
        }
        Insert: {
          id?: string
          name: string
          photo_path?: string | null
        }
        Update: {
          id?: string
          name?: string
          photo_path?: string | null
        }
        Relationships: []
      }
      flight_airlines: {
        Row: {
          airline_id: string
          flight_id: string
        }
        Insert: {
          airline_id: string
          flight_id: string
        }
        Update: {
          airline_id?: string
          flight_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flight_airlines_airline_id_fkey"
            columns: ["airline_id"]
            isOneToOne: false
            referencedRelation: "airlines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flight_airlines_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
        ]
      }
      flights: {
        Row: {
          arrive_time: string
          city_id: string | null
          country_id: string
          depart_time: string
          flight_code: string
          from_city: string
          id: string
          price_per_adult: number
          price_per_child: number
          seats_available: number
          to_city: string
          type: Database["public"]["Enums"]["flight_type"]
        }
        Insert: {
          arrive_time: string
          city_id?: string | null
          country_id: string
          depart_time: string
          flight_code: string
          from_city?: string
          id?: string
          price_per_adult: number
          price_per_child: number
          seats_available: number
          to_city: string
          type: Database["public"]["Enums"]["flight_type"]
        }
        Update: {
          arrive_time?: string
          city_id?: string | null
          country_id?: string
          depart_time?: string
          flight_code?: string
          from_city?: string
          id?: string
          price_per_adult?: number
          price_per_child?: number
          seats_available?: number
          to_city?: string
          type?: Database["public"]["Enums"]["flight_type"]
        }
        Relationships: [
          {
            foreignKeyName: "flights_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flights_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      hotels: {
        Row: {
          city_id: string
          description: string | null
          id: string
          name: string
          photo_path: string
          price_per_night: number
          stars: number
        }
        Insert: {
          city_id: string
          description?: string | null
          id?: string
          name: string
          photo_path: string
          price_per_night: number
          stars: number
        }
        Update: {
          city_id?: string
          description?: string | null
          id?: string
          name?: string
          photo_path?: string
          price_per_night?: number
          stars?: number
        }
        Relationships: [
          {
            foreignKeyName: "hotels_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      membership: {
        Row: {
          points: number
          tier: Database["public"]["Enums"]["tier_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          points?: number
          tier?: Database["public"]["Enums"]["tier_type"]
          updated_at?: string
          user_id: string
        }
        Update: {
          points?: number
          tier?: Database["public"]["Enums"]["tier_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          code: string
          points_cost: number
          type: Database["public"]["Enums"]["offer_type"]
          value: number
        }
        Insert: {
          code: string
          points_cost: number
          type: Database["public"]["Enums"]["offer_type"]
          value: number
        }
        Update: {
          code?: string
          points_cost?: number
          type?: Database["public"]["Enums"]["offer_type"]
          value?: number
        }
        Relationships: []
      }
      package_hotels: {
        Row: {
          hotel_id: string
          package_id: string
        }
        Insert: {
          hotel_id: string
          package_id: string
        }
        Update: {
          hotel_id?: string
          package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_hotels_hotel_id_fkey"
            columns: ["hotel_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_hotels_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      package_places: {
        Row: {
          package_id: string
          place_id: string
        }
        Insert: {
          package_id: string
          place_id: string
        }
        Update: {
          package_id?: string
          place_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_places_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_places_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      package_routes: {
        Row: {
          city_id: string
          country_id: string
          day_order: number
          id: string
          package_id: string
        }
        Insert: {
          city_id: string
          country_id: string
          day_order: number
          id?: string
          package_id: string
        }
        Update: {
          city_id?: string
          country_id?: string
          day_order?: number
          id?: string
          package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_routes_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_routes_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_routes_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      package_transport_options: {
        Row: {
          bus_id: string | null
          flight_id: string | null
          id: string
          package_id: string
          transport_type: Database["public"]["Enums"]["transport_type"]
        }
        Insert: {
          bus_id?: string | null
          flight_id?: string | null
          id?: string
          package_id: string
          transport_type: Database["public"]["Enums"]["transport_type"]
        }
        Update: {
          bus_id?: string | null
          flight_id?: string | null
          id?: string
          package_id?: string
          transport_type?: Database["public"]["Enums"]["transport_type"]
        }
        Relationships: [
          {
            foreignKeyName: "package_transport_options_bus_id_fkey"
            columns: ["bus_id"]
            isOneToOne: false
            referencedRelation: "buses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_transport_options_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_transport_options_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          base_package_fee: number
          cover_photo_path: string
          description: string
          destination_city_id: string
          duration_days: number
          hotel_price_per_night: number
          id: string
          includes_hotel: boolean
          includes_meals: boolean
          includes_round_trip: boolean
          includes_transportation: boolean
          meals_price_adult_per_day: number
          meals_price_child_per_day: number
          min_budget: number
          package_type: Database["public"]["Enums"]["package_type"]
          recommended_adults: number
          recommended_children: number
          title: string
          transport_allowed: Database["public"]["Enums"]["transport_allowed"]
          transportation_base: number
        }
        Insert: {
          base_package_fee?: number
          cover_photo_path?: string
          description?: string
          destination_city_id: string
          duration_days: number
          hotel_price_per_night?: number
          id?: string
          includes_hotel?: boolean
          includes_meals?: boolean
          includes_round_trip?: boolean
          includes_transportation?: boolean
          meals_price_adult_per_day?: number
          meals_price_child_per_day?: number
          min_budget?: number
          package_type: Database["public"]["Enums"]["package_type"]
          recommended_adults?: number
          recommended_children?: number
          title: string
          transport_allowed?: Database["public"]["Enums"]["transport_allowed"]
          transportation_base?: number
        }
        Update: {
          base_package_fee?: number
          cover_photo_path?: string
          description?: string
          destination_city_id?: string
          duration_days?: number
          hotel_price_per_night?: number
          id?: string
          includes_hotel?: boolean
          includes_meals?: boolean
          includes_round_trip?: boolean
          includes_transportation?: boolean
          meals_price_adult_per_day?: number
          meals_price_child_per_day?: number
          min_budget?: number
          package_type?: Database["public"]["Enums"]["package_type"]
          recommended_adults?: number
          recommended_children?: number
          title?: string
          transport_allowed?: Database["public"]["Enums"]["transport_allowed"]
          transportation_base?: number
        }
        Relationships: [
          {
            foreignKeyName: "packages_destination_city_id_fkey"
            columns: ["destination_city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      places: {
        Row: {
          city_id: string
          description: string | null
          id: string
          name: string
          photo_path: string
        }
        Insert: {
          city_id: string
          description?: string | null
          id?: string
          name: string
          photo_path: string
        }
        Update: {
          city_id?: string
          description?: string | null
          id?: string
          name?: string
          photo_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "places_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string
          id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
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
          role?: Database["public"]["Enums"]["app_role"]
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
      create_booking: {
        Args: {
          p_adults: number
          p_booking_type: string
          p_children: number
          p_destination_city_id: string
          p_discount_amount?: number
          p_end_date: string
          p_final_total?: number
          p_offer_code?: string
          p_offer_discount_amount?: number
          p_offer_points_spent?: number
          p_selected_bus_id?: string
          p_selected_flight_id?: string
          p_selected_hotel_id?: string
          p_selected_package_id?: string
          p_selected_transport: string
          p_start_date: string
          p_subtotal?: number
          p_user_id: string
        }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "customer"
      booking_status: "PAID" | "CONFIRMED" | "CANCELED"
      booking_type: "PACKAGE" | "CUSTOMIZE"
      cancel_status: "PENDING" | "APPROVED" | "REJECTED"
      flight_type: "COUNTRY_FLIGHT" | "CITY_FLIGHT"
      offer_type: "FLAT" | "PERCENT"
      package_type: "GROUP" | "INDIVIDUAL" | "FAMILY"
      tier_type: "BRONZE" | "SILVER" | "GOLD"
      transport_allowed: "FLIGHT_OR_BUS"
      transport_type: "FLIGHT" | "BUS"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "customer"],
      booking_status: ["PAID", "CONFIRMED", "CANCELED"],
      booking_type: ["PACKAGE", "CUSTOMIZE"],
      cancel_status: ["PENDING", "APPROVED", "REJECTED"],
      flight_type: ["COUNTRY_FLIGHT", "CITY_FLIGHT"],
      offer_type: ["FLAT", "PERCENT"],
      package_type: ["GROUP", "INDIVIDUAL", "FAMILY"],
      tier_type: ["BRONZE", "SILVER", "GOLD"],
      transport_allowed: ["FLIGHT_OR_BUS"],
      transport_type: ["FLIGHT", "BUS"],
    },
  },
} as const

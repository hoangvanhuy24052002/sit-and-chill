
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "menu_categories": {
                  Row: {
                    "id": string,"is_visible": boolean,"name_en": string,"name_fr": string,"name_vi": string,"slug": string,"sort_order": number,"store_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"is_visible"?: boolean,"name_en": string,"name_fr": string,"name_vi": string,"slug": string,"sort_order"?: number,"store_id": string
                  }
                  Update: {
                    "id"?: string,"is_visible"?: boolean,"name_en"?: string,"name_fr"?: string,"name_vi"?: string,"slug"?: string,"sort_order"?: number,"store_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_categories_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"menu_item_option_groups": {
                  Row: {
                    "default_choice_id": string | null,"group_id": string,"item_id": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "default_choice_id"?: string | null,"group_id": string,"item_id": string,"sort_order"?: number
                  }
                  Update: {
                    "default_choice_id"?: string | null,"group_id"?: string,"item_id"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_item_option_groups_group_id_default_choice_id_fkey"
      columns: ["group_id","default_choice_id"]
isOneToOne: false
      referencedRelation: "option_group_choices"
      referencedColumns: ["group_id","id"]
    },{
      foreignKeyName: "menu_item_option_groups_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "option_groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "menu_item_option_groups_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "menu_items"
      referencedColumns: ["id"]
    }
                  ]
                },"menu_items": {
                  Row: {
                    "allergens": (string)[],"badges": (string)[],"caffeine": string,"category_id": string,"created_at": string,"description_en": string,"description_fr": string,"description_vi": string,"id": string,"image_url": string | null,"is_sold_out": boolean,"is_visible": boolean,"name_en": string,"name_fr": string,"name_vi": string,"price_large_cents": number | null,"price_regular_cents": number,"slug": string,"sort_order": number,"store_id": string,"tax_category_code": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "allergens"?: (string)[],"badges"?: (string)[],"caffeine"?: string,"category_id": string,"created_at"?: string,"description_en"?: string,"description_fr"?: string,"description_vi"?: string,"id"?: string,"image_url"?: string | null,"is_sold_out"?: boolean,"is_visible"?: boolean,"name_en": string,"name_fr": string,"name_vi": string,"price_large_cents"?: number | null,"price_regular_cents": number,"slug": string,"sort_order"?: number,"store_id": string,"tax_category_code"?: string,"updated_at"?: string
                  }
                  Update: {
                    "allergens"?: (string)[],"badges"?: (string)[],"caffeine"?: string,"category_id"?: string,"created_at"?: string,"description_en"?: string,"description_fr"?: string,"description_vi"?: string,"id"?: string,"image_url"?: string | null,"is_sold_out"?: boolean,"is_visible"?: boolean,"name_en"?: string,"name_fr"?: string,"name_vi"?: string,"price_large_cents"?: number | null,"price_regular_cents"?: number,"slug"?: string,"sort_order"?: number,"store_id"?: string,"tax_category_code"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_items_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "menu_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "menu_items_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "menu_items_tax_category_code_fkey"
      columns: ["tax_category_code"]
isOneToOne: false
      referencedRelation: "tax_categories"
      referencedColumns: ["code"]
    }
                  ]
                },"option_group_choices": {
                  Row: {
                    "code": string,"group_id": string,"id": string,"is_available": boolean,"is_default": boolean,"name_en": string,"name_fr": string,"name_vi": string,"price_delta_cents": number,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"group_id": string,"id"?: string,"is_available"?: boolean,"is_default"?: boolean,"name_en": string,"name_fr": string,"name_vi": string,"price_delta_cents"?: number,"sort_order"?: number
                  }
                  Update: {
                    "code"?: string,"group_id"?: string,"id"?: string,"is_available"?: boolean,"is_default"?: boolean,"name_en"?: string,"name_fr"?: string,"name_vi"?: string,"price_delta_cents"?: number,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "option_group_choices_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "option_groups"
      referencedColumns: ["id"]
    }
                  ]
                },"option_groups": {
                  Row: {
                    "code": string,"id": string,"is_required": boolean,"max_select": number,"min_select": number,"name_en": string,"name_fr": string,"name_vi": string,"selection_type": Database["public"]['Enums']["selection_type"],"sort_order": number,"store_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"id"?: string,"is_required"?: boolean,"max_select"?: number,"min_select"?: number,"name_en": string,"name_fr": string,"name_vi": string,"selection_type"?: Database["public"]['Enums']["selection_type"],"sort_order"?: number,"store_id": string
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_required"?: boolean,"max_select"?: number,"min_select"?: number,"name_en"?: string,"name_fr"?: string,"name_vi"?: string,"selection_type"?: Database["public"]['Enums']["selection_type"],"sort_order"?: number,"store_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "option_groups_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "id": string,"line_total_cents": number,"menu_item_id": string | null,"name_en": string,"name_fr": string,"name_vi": string,"note": string | null,"order_id": string,"quantity": number,"selections": NonNullable<Json>,"tax_category_code": string,"unit_price_cents": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"line_total_cents": number,"menu_item_id"?: string | null,"name_en": string,"name_fr": string,"name_vi": string,"note"?: string | null,"order_id": string,"quantity": number,"selections"?: NonNullable<Json>,"tax_category_code": string,"unit_price_cents": number
                  }
                  Update: {
                    "id"?: string,"line_total_cents"?: number,"menu_item_id"?: string | null,"name_en"?: string,"name_fr"?: string,"name_vi"?: string,"note"?: string | null,"order_id"?: string,"quantity"?: number,"selections"?: NonNullable<Json>,"tax_category_code"?: string,"unit_price_cents"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_menu_item_id_fkey"
      columns: ["menu_item_id"]
isOneToOne: false
      referencedRelation: "menu_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"order_status_events": {
                  Row: {
                    "changed_by": string | null,"created_at": string,"from_status": Database["public"]['Enums']["order_status"] | null,"id": number,"order_id": string,"to_status": Database["public"]['Enums']["order_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "changed_by"?: string | null,"created_at"?: string,"from_status"?: Database["public"]['Enums']["order_status"] | null,"id"?: never,"order_id": string,"to_status": Database["public"]['Enums']["order_status"]
                  }
                  Update: {
                    "changed_by"?: string | null,"created_at"?: string,"from_status"?: Database["public"]['Enums']["order_status"] | null,"id"?: never,"order_id"?: string,"to_status"?: Database["public"]['Enums']["order_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_status_events_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "business_date": string | null,"created_at": string,"currency": string,"customer_email": string,"customer_name": string,"customer_phone": string | null,"gst_cents": number,"gst_rate_bps": number,"id": string,"locale": string,"marketing_opt_in": boolean,"notes": string | null,"paid_at": string | null,"payment_mode": string,"picked_up_at": string | null,"pickup_at": string | null,"pickup_number": string | null,"pickup_type": Database["public"]['Enums']["pickup_type"],"pst_cents": number,"pst_rate_bps": number,"public_token": string,"ready_at": string | null,"receipt_sent_at": string | null,"status": Database["public"]['Enums']["order_status"],"store_id": string,"stripe_payment_intent_id": string | null,"subtotal_cents": number,"tax_breakdown": NonNullable<Json>,"tax_cents": number,"total_cents": number,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "business_date"?: string | null,"created_at"?: string,"currency"?: string,"customer_email": string,"customer_name": string,"customer_phone"?: string | null,"gst_cents"?: number,"gst_rate_bps"?: number,"id"?: string,"locale"?: string,"marketing_opt_in"?: boolean,"notes"?: string | null,"paid_at"?: string | null,"payment_mode"?: string,"picked_up_at"?: string | null,"pickup_at"?: string | null,"pickup_number"?: string | null,"pickup_type": Database["public"]['Enums']["pickup_type"],"pst_cents"?: number,"pst_rate_bps"?: number,"public_token"?: string,"ready_at"?: string | null,"receipt_sent_at"?: string | null,"status"?: Database["public"]['Enums']["order_status"],"store_id": string,"stripe_payment_intent_id"?: string | null,"subtotal_cents": number,"tax_breakdown"?: NonNullable<Json>,"tax_cents": number,"total_cents": number,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "business_date"?: string | null,"created_at"?: string,"currency"?: string,"customer_email"?: string,"customer_name"?: string,"customer_phone"?: string | null,"gst_cents"?: number,"gst_rate_bps"?: number,"id"?: string,"locale"?: string,"marketing_opt_in"?: boolean,"notes"?: string | null,"paid_at"?: string | null,"payment_mode"?: string,"picked_up_at"?: string | null,"pickup_at"?: string | null,"pickup_number"?: string | null,"pickup_type"?: Database["public"]['Enums']["pickup_type"],"pst_cents"?: number,"pst_rate_bps"?: number,"public_token"?: string,"ready_at"?: string | null,"receipt_sent_at"?: string | null,"status"?: Database["public"]['Enums']["order_status"],"store_id"?: string,"stripe_payment_intent_id"?: string | null,"subtotal_cents"?: number,"tax_breakdown"?: NonNullable<Json>,"tax_cents"?: number,"total_cents"?: number,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"pickup_counters": {
                  Row: {
                    "business_date": string,"last_sequence": number,"store_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_date": string,"last_sequence": number,"store_id": string
                  }
                  Update: {
                    "business_date"?: string,"last_sequence"?: number,"store_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pickup_counters_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string,"id": string,"marketing_opt_in": boolean,"marketing_opt_in_at": string | null,"phone": string | null,"preferred_locale": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name"?: string,"id": string,"marketing_opt_in"?: boolean,"marketing_opt_in_at"?: string | null,"phone"?: string | null,"preferred_locale"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string,"id"?: string,"marketing_opt_in"?: boolean,"marketing_opt_in_at"?: string | null,"phone"?: string | null,"preferred_locale"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"settings": {
                  Row: {
                    "online_ordering_paused": boolean,"pause_message": string,"pickup_lead_minutes": number,"slot_interval_minutes": number,"store_id": string,"uber_eats_url": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "online_ordering_paused"?: boolean,"pause_message"?: string,"pickup_lead_minutes"?: number,"slot_interval_minutes"?: number,"store_id": string,"uber_eats_url"?: string,"updated_at"?: string
                  }
                  Update: {
                    "online_ordering_paused"?: boolean,"pause_message"?: string,"pickup_lead_minutes"?: number,"slot_interval_minutes"?: number,"store_id"?: string,"uber_eats_url"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "settings_store_id_fkey"
      columns: ["store_id"]
isOneToOne: true
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"staff_roles": {
                  Row: {
                    "created_at": string,"role": Database["public"]['Enums']["staff_role"],"store_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"role": Database["public"]['Enums']["staff_role"],"store_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"role"?: Database["public"]['Enums']["staff_role"],"store_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_roles_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"store_hours": {
                  Row: {
                    "closes": string,"opens": string,"store_id": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "closes": string,"opens": string,"store_id": string,"weekday": number
                  }
                  Update: {
                    "closes"?: string,"opens"?: string,"store_id"?: string,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_hours_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"stores": {
                  Row: {
                    "address_line1": string,"city": string,"country": string,"created_at": string,"email": string,"id": string,"latitude": number | null,"longitude": number | null,"name": string,"phone": string,"pickup_prefix": string,"postal_code": string,"province": string,"slug": string,"timezone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address_line1"?: string,"city"?: string,"country"?: string,"created_at"?: string,"email"?: string,"id"?: string,"latitude"?: number | null,"longitude"?: number | null,"name": string,"phone"?: string,"pickup_prefix"?: string,"postal_code"?: string,"province"?: string,"slug": string,"timezone"?: string,"updated_at"?: string
                  }
                  Update: {
                    "address_line1"?: string,"city"?: string,"country"?: string,"created_at"?: string,"email"?: string,"id"?: string,"latitude"?: number | null,"longitude"?: number | null,"name"?: string,"phone"?: string,"pickup_prefix"?: string,"postal_code"?: string,"province"?: string,"slug"?: string,"timezone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"stripe_events": {
                  Row: {
                    "id": string,"payment_intent_id": string | null,"processed_at": string,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"payment_intent_id"?: string | null,"processed_at"?: string,"type": string
                  }
                  Update: {
                    "id"?: string,"payment_intent_id"?: string | null,"processed_at"?: string,"type"?: string
                  }
                  Relationships: [
                    
                  ]
                },"tax_categories": {
                  Row: {
                    "code": string,"description": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"description"?: string,"name": string
                  }
                  Update: {
                    "code"?: string,"description"?: string,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"tax_category_rates": {
                  Row: {
                    "category_code": string,"rate_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_code": string,"rate_code": string
                  }
                  Update: {
                    "category_code"?: string,"rate_code"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tax_category_rates_category_code_fkey"
      columns: ["category_code"]
isOneToOne: false
      referencedRelation: "tax_categories"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "tax_category_rates_rate_code_fkey"
      columns: ["rate_code"]
isOneToOne: false
      referencedRelation: "tax_rates"
      referencedColumns: ["code"]
    }
                  ]
                },"tax_rates": {
                  Row: {
                    "active": boolean,"code": string,"name": string,"rate_bps": number,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"code": string,"name": string,"rate_bps": number,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"code"?: string,"name"?: string,"rate_bps"?: number,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "create_pending_order":
{ Args: { "p_items": Json,"p_order": Json }; Returns: string
                           },
"has_store_role":
{ Args: { "p_roles"?: (Database["public"]['Enums']["staff_role"])[],"p_store_id": string }; Returns: boolean
                           },
"is_any_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_owner":
{ Args: { "p_store_id": string }; Returns: boolean
                           },
"is_staff":
{ Args: { "p_store_id": string }; Returns: boolean
                           },
"mark_order_paid":
{ Args: { "p_amount_cents": number,"p_order_id": string,"p_payment_intent_id": string }; Returns: {
              "newly_paid": boolean,"order_id": string,"pickup_number": string
            }[]
                           },
"next_pickup_number":
{ Args: { "p_business_date": string,"p_store_id": string }; Returns: string
                           },
"set_order_status":
{ Args: { "p_order_id": string,"p_status": Database["public"]['Enums']["order_status"] }; Returns: {
              "business_date": string | null,
"created_at": string,
"currency": string,
"customer_email": string,
"customer_name": string,
"customer_phone": string | null,
"gst_cents": number,
"gst_rate_bps": number,
"id": string,
"locale": string,
"marketing_opt_in": boolean,
"notes": string | null,
"paid_at": string | null,
"payment_mode": string,
"picked_up_at": string | null,
"pickup_at": string | null,
"pickup_number": string | null,
"pickup_type": Database["public"]['Enums']["pickup_type"],
"pst_cents": number,
"pst_rate_bps": number,
"public_token": string,
"ready_at": string | null,
"receipt_sent_at": string | null,
"status": Database["public"]['Enums']["order_status"],
"store_id": string,
"stripe_payment_intent_id": string | null,
"subtotal_cents": number,
"tax_breakdown": NonNullable<Json>,
"tax_cents": number,
"total_cents": number,
"updated_at": string,
"user_id": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "orders"
        isOneToOne: true
        isSetofReturn: false
      } }
          }
          Enums: {
            "order_status": "pending_payment"|"received"|"preparing"|"ready"|"picked_up"|"cancelled","pickup_type": "asap"|"scheduled","selection_type": "single"|"multiple","staff_role": "owner"|"staff"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "order_status": ["pending_payment", "received", "preparing", "ready", "picked_up", "cancelled"],"pickup_type": ["asap", "scheduled"],"selection_type": ["single", "multiple"],"staff_role": ["owner", "staff"]
          }
        }
} as const

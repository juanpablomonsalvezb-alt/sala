// ─── Tipos de dominio ────────────────────────────────────────────────────────

export type Creator = {
  id: string
  user_id: string
  name: string
  slug: string
  specialty: string
  bio: string
  bio_long: string | null
  linkedin_url: string | null
  price_clp: number
  plan: 'free' | 'creator' | 'pro'
  publish_frequency: string
  created_at: string
  subscriber_count: number
  stripe_account_id: string | null
  // MercadoPago Connect — solo accesibles vía service role (nunca expuestos al cliente)
  mp_access_token?:  string | null
  mp_refresh_token?: string | null
  mp_user_id?:       string | null
  mp_connected_at?:  string | null
  verified?: boolean
  is_official?: boolean
  discipline_name_es?: string
  publication_name: string | null
  pull_quote: string | null
  cover_image_url: string | null
}

export type Post = {
  id: string
  creator_id: string
  title: string
  excerpt: string | null
  content: string
  is_free: boolean
  published_at: string | null
  created_at: string
  read_time_minutes: number
  slug: string
  post_type?: 'post' | 'revista'
  column_kind?: 'analisis' | 'opinion'
  cover_image_url?: string | null
  cover_focus_x?: number
  cover_focus_y?: number
  // Ediciones de la Revista: el PDF vive en el bucket privado `revistas`,
  // así que guardamos el path y la URL se firma al renderizar.
  revista_pdf_path?: string | null
  revista_pdf_name?: string | null
  revista_pdf_size?: number | null
  // Clasificación/SEO simple: sin país, no aplica a columnas.
  category?: string | null
  sector?: string | null
  tags?: string[]
  meta_description?: string | null
}

export type Subscription = {
  id: string
  subscriber_id: string
  creator_id: string
  status: 'active' | 'cancelled' | 'past_due'
  stripe_subscription_id: string | null
  price_clp: number
  created_at: string
  cancelled_at: string | null
}

export type Profile = {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  is_creator: boolean
  is_superadmin: boolean
  created_at: string
  onboarding_completed: boolean
  profession: string | null
  interests: string[] | null
  content_frequency: string | null
}

export type Discipline = {
  id: string
  name_es: string
  name_en: string
  icon: string | null
  is_active: boolean
  sort_order: number
  created_at: string
}

export type UnsubscribeToken = {
  id: string
  token: string
  subscriber_id: string
  creator_id: string
  created_at: string
  expires_at: string
}

// ─── Database type para @supabase/ssr ────────────────────────────────────────

type Relationship = {
  foreignKeyName: string
  columns: string[]
  isOneToOne: boolean
  referencedRelation: string
  referencedColumns: string[]
}

type TableDef<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: Relationship[]
}

export type Database = {
  public: {
    Tables: {
      sala_profiles: TableDef<
        Profile,
        Omit<Profile, 'created_at'> & { created_at?: string },
        Partial<Omit<Profile, 'id'>>
      >
      sala_creators: TableDef<
        Creator,
        Omit<Creator, 'id' | 'created_at' | 'subscriber_count'> & { id?: string; created_at?: string; subscriber_count?: number },
        Partial<Omit<Creator, 'id'>>
      >
      sala_posts: TableDef<
        Post,
        Omit<Post, 'id' | 'created_at'> & { id?: string; created_at?: string },
        Partial<Omit<Post, 'id'>>
      >
      sala_subscriptions: TableDef<
        Subscription,
        Omit<Subscription, 'id' | 'created_at'> & { id?: string; created_at?: string },
        Partial<Omit<Subscription, 'id'>>
      >
      sala_disciplines: TableDef<
        Discipline,
        Omit<Discipline, 'created_at'> & { created_at?: string },
        Partial<Omit<Discipline, 'id'>>
      >
      sala_unsubscribe_tokens: TableDef<
        UnsubscribeToken,
        Omit<UnsubscribeToken, 'id' | 'created_at'> & { id?: string; created_at?: string },
        Partial<Omit<UnsubscribeToken, 'id'>>
      >
    }
    Views: {
      sala_subscriber_emails: {
        Row: {
          subscription_id: string
          subscriber_id: string
          creator_id: string
          status: string
          price_clp: number
          email: string
          full_name: string | null
        }
      }
    }
    Functions: Record<string, never>
    Enums: {
      sala_creator_plan: 'free' | 'creator' | 'pro'
      sala_subscription_status: 'active' | 'cancelled' | 'past_due'
    }
    CompositeTypes: Record<string, never>
  }
}

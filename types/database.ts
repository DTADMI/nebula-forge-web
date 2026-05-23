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
      feature_flags: {
        Row: {
          id: string
          name: string
          description: string | null
          type: string
          enabled: boolean
          value: Json
          category: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          type?: string
          enabled?: boolean
          value?: Json
          category?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          type?: string
          enabled?: boolean
          value?: Json
          category?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          email: string | null
          display_name: string | null
          role: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          display_name?: string | null
          role?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          display_name?: string | null
          role?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      cms_pages: {
        Row: {
          id: string
          slug: string
          title: string
          description: string | null
          content: string | null
          locale: string
          published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          description?: string | null
          content?: string | null
          locale?: string
          published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          description?: string | null
          content?: string | null
          locale?: string
          published?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      cms_blog_posts: {
        Row: {
          id: string
          slug: string
          title: string
          excerpt: string | null
          content: string | null
          category: string | null
          cover_image_url: string | null
          published: boolean
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          excerpt?: string | null
          content?: string | null
          category?: string | null
          cover_image_url?: string | null
          published?: boolean
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          excerpt?: string | null
          content?: string | null
          category?: string | null
          cover_image_url?: string | null
          published?: boolean
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      upcoming_projects: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          long_description: string | null
          status: string
          category: string | null
          features: Json | null
          technologies: Json | null
          feature_flag_id: string | null
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          long_description?: string | null
          status?: string
          category?: string | null
          features?: Json | null
          technologies?: Json | null
          feature_flag_id?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          long_description?: string | null
          status?: string
          category?: string | null
          features?: Json | null
          technologies?: Json | null
          feature_flag_id?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      site_settings: {
        Row: {
          id: string
          key: string
          value: Json
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value: Json
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value?: Json
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      rate_limits: {
        Row: {
          id: string
          key: string
          max_requests: number
          window_seconds: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          max_requests?: number
          window_seconds?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          max_requests?: number
          window_seconds?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {}
    Functions: {
      provision_admin_profile: {
        Args: {
          p_user_id?: string | null
          p_email?: string | null
          p_display_name?: string | null
        }
        Returns: Database["public"]["Tables"]["profiles"]["Row"]
      }
    }
    Enums: {}
  }
}

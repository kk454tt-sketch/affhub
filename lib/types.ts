import type { Country } from './countries';

export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_path: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductInsert = {
  id?: string;
  slug: string;
  name: string;
  description?: string | null;
  image_path?: string | null;
  is_published?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type ProductUpdate = {
  id?: string;
  slug?: string;
  name?: string;
  description?: string | null;
  image_path?: string | null;
  is_published?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type ProductLinkRow = {
  id: string;
  product_id: string;
  country_code: Country;
  url: string;
  in_stock: boolean;
};

export type ProductLinkInsert = {
  id?: string;
  product_id: string;
  country_code: Country;
  url: string;
  in_stock?: boolean;
};

export type ProductLinkUpdate = {
  id?: string;
  product_id?: string;
  country_code?: Country;
  url?: string;
  in_stock?: boolean;
};

export type AdminRow = {
  user_id: string;
};

export type Database = {
  public: {
    Tables: {
      admins: {
        Row: AdminRow;
        Insert: AdminRow;
        Update: Partial<AdminRow>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: ProductInsert;
        Update: ProductUpdate;
        Relationships: [];
      };
      product_links: {
        Row: ProductLinkRow;
        Insert: ProductLinkInsert;
        Update: ProductLinkUpdate;
        Relationships: [
          {
            foreignKeyName: 'product_links_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
  };
};

export type ProductWithLinks = ProductRow & {
  product_links: ProductLinkRow[];
};

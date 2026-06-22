/**
 * Row types for the Supabase `items` and `favorites` tables.
 * Matches the schema defined in db/items.sql and db/schema.sql.
 */
export type Item = {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  /** Price in cents (e.g. 999 = $9.99) */
  price: number;
  created_at: string;
};

export type Favorite = {
  id: string;
  user_id: string;
  item_id: string;
  created_at: string;
};

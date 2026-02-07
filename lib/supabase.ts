
import { createClient } from '@supabase/supabase-js';

/**
 * Función para obtener variables de entorno de forma segura.
 * En entornos de navegador simples o sandboxes, process.env puede no estar disponible.
 */
const getEnv = (key: string): string => {
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key] as string;
    }
  } catch (e) {
    // Ignorar errores de acceso a process
  }
  return '';
};

/**
 * DATOS DEL PROYECTO PROPORCIONADOS:
 * Se utilizan como fallback para asegurar la funcionalidad inmediata.
 */
const DEFAULT_URL = 'https://ednsrigdimccnhrqfnbh.supabase.co';
const DEFAULT_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkbnNyaWdkaW1jY25ocnFmbmJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0MTcxNTMsImV4cCI6MjA4NTk5MzE1M30.q6XetXtUZUNkBRz-90IcuKHZD-BeOllGHSe78m4E7es';

const supabaseUrl = getEnv('NEXT_PUBLIC_SUPABASE_URL') || DEFAULT_URL;
const supabaseAnonKey = getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') || DEFAULT_KEY;

// Flag para validación interna en componentes
// Ahora siempre será true si existen los valores por defecto o las variables de entorno
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'https://your-project.supabase.co');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * ESTRUCTURA SQL RECOMENDADA (Ejecutar en el SQL Editor de Supabase):
 * 
 * -- 1. Crear tabla de categorías
 * create table categories (
 *   id uuid default gen_random_uuid() primary key,
 *   name text not null,
 *   created_at timestamp with time zone default now()
 * );
 * 
 * -- 2. Crear tabla de productos
 * create table products (
 *   id uuid default gen_random_uuid() primary key,
 *   name text not null,
 *   description text,
 *   price numeric not null default 0,
 *   image_url text,
 *   category_id uuid references categories(id) on delete set null,
 *   created_at timestamp with time zone default now()
 * );
 * 
 * -- 3. Habilitar RLS
 * alter table categories enable row level security;
 * alter table products enable row level security;
 * 
 * -- 4. Políticas para categorías
 * create policy "Public read categories" on categories for select using (true);
 * create policy "Admin write categories" on categories for all to authenticated using (true);
 * 
 * -- 5. Políticas para productos
 * create policy "Public read products" on products for select using (true);
 * create policy "Admin write products" on products for all to authenticated using (true);
 * 
 * -- 6. IMPORTANTE: Crear un bucket público llamado 'products' en Storage.
 */

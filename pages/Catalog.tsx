
import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';

const Catalog: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isSupabaseConfigured) {
        throw new Error("Supabase no está configurado. Por favor, añade las variables de entorno NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      }

      const [productsRes, categoriesRes] = await Promise.all([
        supabase
          .from('products')
          .select('*, categories(name)')
          .order('created_at', { ascending: false }),
        supabase
          .from('categories')
          .select('*')
          .order('name')
      ]);

      if (productsRes.error) throw productsRes.error;
      if (categoriesRes.error) throw categoriesRes.error;

      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (err: any) {
      console.error("Fetch error:", err);
      setError(err.message || "Error de conexión con el catálogo.");
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = selectedCategory 
    ? products.filter(p => p.category_id === selectedCategory)
    : products;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-6">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-600 border-t-transparent"></div>
        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs animate-pulse">Obteniendo productos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-6">
        <div className="bg-white border-2 border-red-50 p-10 rounded-[2.5rem] shadow-2xl text-center space-y-6">
          <div className="bg-red-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Vaya, algo salió mal</h2>
          <p className="text-gray-500 font-medium leading-relaxed">{error}</p>
          <button 
            onClick={() => fetchData()}
            className="bg-red-600 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-red-100 hover:bg-red-700 transition-all active:scale-95"
          >
            Reintentar Conexión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-fadeIn max-w-7xl mx-auto">
      <header className="text-center max-w-3xl mx-auto space-y-6 py-10">
        <h1 className="text-5xl font-black text-gray-900 tracking-tighter sm:text-7xl leading-none">
          Catálogo <span className="text-blue-600">Pro</span>
        </h1>
        <p className="text-xl text-gray-500 font-medium">Calidad y exclusividad en cada pieza de nuestra colección.</p>
      </header>

      {/* Filtros de Categoría Estilo Chip */}
      <div className="flex flex-wrap justify-center gap-3 py-6 px-4">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-8 py-3 rounded-2xl text-sm font-black transition-all border-2 active:scale-95 ${
            selectedCategory === null 
              ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-100' 
              : 'bg-white border-gray-100 text-gray-400 hover:border-blue-400 hover:text-blue-500'
          }`}
        >
          TODOS
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-8 py-3 rounded-2xl text-sm font-black transition-all border-2 active:scale-95 ${
              selectedCategory === cat.id 
                ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-100' 
                : 'bg-white border-gray-100 text-gray-400 hover:border-blue-400 hover:text-blue-500'
            }`}
          >
            {cat.name.toUpperCase()}
          </button>
        ))}
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 px-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200 mx-4">
          <svg className="mx-auto h-20 w-20 text-gray-200 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="text-gray-400 font-black text-xl tracking-tight uppercase">No hay existencias</p>
          <p className="text-gray-300 font-medium">Vuelve a consultar más tarde para ver novedades.</p>
        </div>
      )}
    </div>
  );
};

export default Catalog;

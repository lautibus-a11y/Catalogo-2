
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Product, Category } from '../types';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');
  const [loading, setLoading] = useState(false);
  
  // Productos
  const [products, setProducts] = useState<Product[]>([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Categorías
  const [categories, setCategories] = useState<Category[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    await Promise.all([fetchProducts(), fetchCategories()]);
    setLoading(false);
  };

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(name)')
      .order('created_at', { ascending: false });
    if (!error) setProducts(data || []);
  };

  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    if (!error) setCategories(data || []);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('¿Realmente deseas eliminar este producto?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (!error) fetchProducts();
    else alert('Error al eliminar: ' + error.message);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('¿Eliminar esta categoría? Los productos asociados quedarán sin categoría.')) return;
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (!error) {
      fetchCategories();
      fetchProducts();
    } else {
      alert('Error al eliminar categoría: ' + error.message);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b pb-8">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Panel Admin</h1>
          <p className="text-gray-500 mt-1">Gestión centralizada de inventario y estructura.</p>
        </div>
        
        <div className="flex bg-gray-200/50 p-1.5 rounded-2xl w-fit">
          <button 
            onClick={() => setActiveTab('products')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'products' ? 'bg-white shadow-lg text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Productos
          </button>
          <button 
            onClick={() => setActiveTab('categories')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'categories' ? 'bg-white shadow-lg text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Categorías
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-gray-500 animate-pulse">Sincronizando con la base de datos...</p>
        </div>
      ) : activeTab === 'products' ? (
        <ProductList 
          products={products} 
          onAdd={() => { setEditingProduct(null); setShowProductModal(true); }}
          onEdit={(p) => { setEditingProduct(p); setShowProductModal(true); }}
          onDelete={handleDeleteProduct}
        />
      ) : (
        <CategoryList 
          categories={categories} 
          onAdd={() => { setEditingCategory(null); setShowCategoryModal(true); }}
          onEdit={(c) => { setEditingCategory(c); setShowCategoryModal(true); }}
          onDelete={handleDeleteCategory}
        />
      )}

      {showProductModal && (
        <ProductFormModal 
          product={editingProduct} 
          categories={categories}
          onClose={() => setShowProductModal(false)} 
          onSuccess={() => { setShowProductModal(false); fetchProducts(); }}
        />
      )}

      {showCategoryModal && (
        <CategoryFormModal 
          category={editingCategory} 
          onClose={() => setShowCategoryModal(false)} 
          onSuccess={() => { setShowCategoryModal(false); fetchCategories(); }}
        />
      )}
    </div>
  );
};

const ProductList: React.FC<{
  products: Product[], 
  onAdd: () => void, 
  onEdit: (p: Product) => void, 
  onDelete: (id: string) => void
}> = ({ products, onAdd, onEdit, onDelete }) => (
  <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
    <div className="p-6 border-b flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50/30">
      <h3 className="font-bold text-gray-800 flex items-center gap-2">
        <span className="bg-blue-600 w-2 h-6 rounded-full"></span>
        Inventario ({products.length})
      </h3>
      <button 
        onClick={onAdd}
        className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
        Añadir Producto
      </button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-widest border-b">
            <th className="px-8 py-4">Visual</th>
            <th className="px-8 py-4">Producto</th>
            <th className="px-8 py-4">Categoría</th>
            <th className="px-8 py-4 text-right">Precio</th>
            <th className="px-8 py-4 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {products.map((p) => (
            <tr key={p.id} className="hover:bg-blue-50/20 transition-colors group">
              <td className="px-8 py-5">
                <div className="w-14 h-14 rounded-2xl bg-gray-100 overflow-hidden border border-gray-100 shadow-sm">
                  {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-300">SIN FOTO</div>}
                </div>
              </td>
              <td className="px-8 py-5">
                <p className="font-bold text-gray-800 leading-tight">{p.name}</p>
                <p className="text-xs text-gray-400 truncate max-w-xs">{p.description || 'No hay descripción'}</p>
              </td>
              <td className="px-8 py-5">
                <span className="bg-white border border-gray-200 text-gray-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight shadow-sm">
                  {p.categories?.name || 'General'}
                </span>
              </td>
              <td className="px-8 py-5 text-right">
                <span className="font-black text-gray-900 text-sm tracking-tighter">${p.price.toFixed(2)}</span>
              </td>
              <td className="px-8 py-5">
                <div className="flex justify-center gap-2">
                  <button onClick={() => onEdit(p)} className="p-2.5 text-blue-600 hover:bg-blue-100 rounded-xl transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                  <button onClick={() => onDelete(p.id)} className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                </div>
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr><td colSpan={5} className="px-8 py-20 text-center text-gray-400 italic font-medium">No hay productos en el inventario. Pulsa "Añadir Producto" para comenzar.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const CategoryList: React.FC<{
  categories: Category[], 
  onAdd: () => void, 
  onEdit: (c: Category) => void, 
  onDelete: (id: string) => void
}> = ({ categories, onAdd, onEdit, onDelete }) => (
  <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden max-w-3xl mx-auto">
    <div className="p-6 border-b flex justify-between items-center bg-gray-50/30">
      <h3 className="font-bold text-gray-800 flex items-center gap-2">
        <span className="bg-blue-600 w-2 h-6 rounded-full"></span>
        Categorías ({categories.length})
      </h3>
      <button 
        onClick={onAdd}
        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all shadow-md active:scale-95"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
        Nueva
      </button>
    </div>
    <div className="divide-y divide-gray-100">
      {categories.map((c) => (
        <div key={c.id} className="px-8 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
          <div>
            <p className="font-bold text-gray-800">{c.name}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black">ID: {c.id.split('-')[0]}...</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => onEdit(c)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-xl transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
            <button onClick={() => onDelete(c.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
          </div>
        </div>
      ))}
      {categories.length === 0 && (
        <div className="px-8 py-20 text-center text-gray-400 italic">No existen categorías definidas.</div>
      )}
    </div>
  </div>
);

const ProductFormModal: React.FC<{
  product: Product | null, 
  categories: Category[], 
  onClose: () => void, 
  onSuccess: () => void
}> = ({ product, categories, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || 0,
    category_id: product?.category_id || '',
    image_url: product?.image_url || ''
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, image_url: publicUrl }));
    } catch (err: any) {
      alert('Fallo en la subida: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.price < 0) return;
    
    setSaving(true);
    try {
      const dataToSave = { 
        ...formData,
        category_id: formData.category_id || null 
      };

      if (product) {
        const { error } = await supabase.from('products').update(dataToSave).eq('id', product.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert([dataToSave]);
        if (error) throw error;
      }
      onSuccess();
    } catch (err: any) {
      alert('Error guardando producto: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-slideUp">
        <div className="p-8 border-b flex justify-between items-center bg-gray-50/50">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">{product ? 'Actualizar Producto' : 'Crear Producto'}</h2>
          <button onClick={onClose} className="p-2.5 hover:bg-gray-200 rounded-2xl transition-all"><svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[75vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Denominación *</label>
              <input 
                type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all font-medium"
                placeholder="Nombre descriptivo"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Precio de Venta ($) *</label>
              <input 
                type="number" step="0.01" required value={formData.price} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Categoría</label>
              <select 
                value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})}
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 outline-none focus:border-blue-500 bg-white transition-all font-medium appearance-none"
              >
                <option value="">Sin Categoría</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Especificaciones / Descripción</label>
              <textarea 
                rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 outline-none focus:border-blue-500 transition-all font-medium"
                placeholder="Detalles del producto..."
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Imagen del Producto</label>
              <div className="flex items-center gap-6">
                <div className="flex-grow">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="image-upload" />
                  <label 
                    htmlFor="image-upload"
                    className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl p-6 cursor-pointer hover:bg-gray-50 hover:border-blue-300 transition-all group"
                  >
                    {uploading ? (
                      <div className="flex flex-col items-center">
                        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-2"></div>
                        <span className="text-[10px] font-black uppercase text-blue-600">Subiendo...</span>
                      </div>
                    ) : (
                      <>
                        <svg className="w-10 h-10 text-gray-300 group-hover:text-blue-400 mb-2 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <span className="text-[10px] font-black uppercase text-gray-400">Click para cargar foto</span>
                      </>
                    )}
                  </label>
                </div>
                {formData.image_url && (
                  <div className="w-28 h-28 rounded-2xl border-2 border-gray-100 overflow-hidden relative group shadow-xl">
                    <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, image_url: ''})}
                      className="absolute inset-0 bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-4 pt-4 sticky bottom-0 bg-white">
            <button 
              type="button" onClick={onClose}
              className="px-8 py-4 rounded-2xl font-bold text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
            >
              Cerrar
            </button>
            <button 
              type="submit" disabled={saving || uploading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-blue-200 disabled:opacity-50 transition-all active:scale-95 flex items-center gap-3"
            >
              {saving ? <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div> : 'Confirmar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CategoryFormModal: React.FC<{
  category: Category | null, 
  onClose: () => void, 
  onSuccess: () => void
}> = ({ category, onClose, onSuccess }) => {
  const [name, setName] = useState(category?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (category) {
        const { error } = await supabase.from('categories').update({ name }).eq('id', category.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('categories').insert([{ name }]);
        if (error) throw error;
      }
      onSuccess();
    } catch (err: any) {
      alert('Error en categoría: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md animate-slideUp">
        <div className="p-8 border-b flex justify-between items-center">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">{category ? 'Editar' : 'Nueva'} Categoría</h2>
          <button onClick={onClose} className="p-2.5 hover:bg-gray-100 rounded-2xl transition-all"><svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Nombre *</label>
            <input 
              type="text" required value={name} onChange={e => setName(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 outline-none focus:border-blue-500 transition-all font-bold"
              placeholder="Ej: Accesorios, Calzado..."
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-3">
            <button 
              type="button" onClick={onClose}
              className="px-6 py-4 rounded-2xl font-bold text-gray-400 hover:text-gray-600 transition-all"
            >
              Cancelar
            </button>
            <button 
              type="submit" disabled={saving || !name.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-blue-200 disabled:opacity-50 transition-all active:scale-95 flex items-center gap-2"
            >
              {saving ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div> : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminDashboard;


import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Session } from '@supabase/supabase-js';

interface NavbarProps {
  session: Session | null;
  isAdmin: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ session, isAdmin }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b sticky top-0 z-50 shadow-sm backdrop-blur-md bg-white/90">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-blue-600 p-2 rounded-xl group-hover:rotate-12 transition-transform shadow-lg shadow-blue-100">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
            </svg>
          </div>
          <span className="text-xl font-black text-gray-900 tracking-tighter">Catálogo<span className="text-blue-600">Pro</span></span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-8">
          <Link to="/" className="text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors uppercase tracking-widest">Tienda</Link>
          
          {session ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors uppercase tracking-widest">Panel</Link>
              )}
              <button 
                onClick={handleLogout}
                className="bg-gray-100 hover:bg-red-50 text-gray-500 hover:text-red-600 px-4 py-2 rounded-xl text-xs font-black uppercase transition-all"
              >
                Salir
              </button>
            </>
          ) : (
            <Link 
              to="/login" 
              className="bg-gray-900 hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-gray-200"
            >
              Acceso
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

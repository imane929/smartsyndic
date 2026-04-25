import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';

function Layout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const notifRef = useRef(null);
  const langRef = useRef(null);

  const userRole = localStorage.getItem('userRole') || 'admin';
  const userName = localStorage.getItem('userName') || localStorage.getItem('user') || 'Utilisateur';
  const userEmail = localStorage.getItem('userEmail') || '';
  const userInitial = userName.charAt(0).toUpperCase();

  const isDark = document.documentElement.classList.contains('dark');
  const currentLang = localStorage.getItem('language') || 'fr';

  const toggleDarkMode = () => {
    const newTheme = isDark ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const changeLanguage = (lang) => {
    localStorage.setItem('language', lang);
    setLangMenuOpen(false);
  };

  const getRoleBadge = () => {
    switch (userRole) {
      case 'admin': return { label: 'Administrateur', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' };
      case 'tresorier': return { label: 'Trésorier', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300' };
      default: return { label: 'Propriétaire', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' };
    }
  };
  const roleBadge = getRoleBadge();

  const getNavGroups = () => {
    if (userRole === 'admin') {
      return [
        { title: 'Général', items: [
          { path: '/dashboard', icon: 'dashboard', label: 'Tableau de bord' },
          { path: '/messages', icon: 'mail', label: 'Messages' },
        ]},
        { title: 'Gestion', items: [
          { path: '/appartements', icon: 'apartment', label: 'Biens' },
          { path: '/proprietaires', icon: 'groups', label: 'Propriétaires' },
          { path: '/charges', icon: 'payments', label: 'Charges' },
          { path: '/historique-paiements', icon: 'receipt_long', label: 'Paiements' },
        ]},
        { title: 'Finances', items: [
          { path: '/depenses', icon: 'account_balance_wallet', label: 'Dépenses' },
          { path: '/recettes', icon: 'account_balance', label: 'Recettes' },
          { path: '/etat-financier', icon: 'analytics', label: 'État Financier' },
        ]},
        { title: 'Communication', items: [
          { path: '/annonces', icon: 'campaign', label: 'Annonces' },
          { path: '/reclamations', icon: 'warning', label: 'Réclamations' },
        ]},
        { title: 'Système', items: [
          { path: '/access-requests', icon: 'person_add', label: 'Demandes' },
          { path: '/categories', icon: 'category', label: 'Catégories' },
          { path: '/parametres', icon: 'settings', label: 'Paramètres' },
        ]},
      ];
    }
    
    if (userRole === 'tresorier') {
      return [
        { title: 'Général', items: [
          { path: '/dashboard', icon: 'dashboard', label: 'Tableau de bord' },
          { path: '/messages', icon: 'mail', label: 'Messages' },
        ]},
        { title: 'Gestion', items: [
          { path: '/appartements', icon: 'apartment', label: 'Biens' },
          { path: '/proprietaires', icon: 'groups', label: 'Propriétaires' },
          { path: '/charges', icon: 'payments', label: 'Charges' },
          { path: '/historique-paiements', icon: 'receipt_long', label: 'Paiements' },
        ]},
        { title: 'Finances', items: [
          { path: '/depenses', icon: 'account_balance_wallet', label: 'Dépenses' },
          { path: '/recettes', icon: 'account_balance', label: 'Recettes' },
          { path: '/etat-financier', icon: 'analytics', label: 'État Financier' },
        ]},
        { title: 'Communication', items: [
          { path: '/annonces', icon: 'campaign', label: 'Annonces' },
          { path: '/reclamations', icon: 'warning', label: 'Réclamations' },
        ]},
      ];
    }
    
    return [
      { title: 'Général', items: [
        { path: '/dashboard', icon: 'dashboard', label: 'Tableau de bord' },
        { path: '/messages', icon: 'mail', label: 'Messages' },
      ]},
      { title: 'Mes Services', items: [
        { path: '/mes-charges', icon: 'payments', label: 'Mes Charges' },
        { path: '/mes-paiements', icon: 'receipt_long', label: 'Mes Paiements' },
      ]},
      { title: 'Communication', items: [
        { path: '/annonces', icon: 'campaign', label: 'Annonces' },
        { path: '/mes-reclamations', icon: 'warning', label: 'Mes Réclamations' },
      ]},
      { title: 'Compte', items: [
        { path: '/profil', icon: 'person', label: 'Mon Profil' },
      ]},
    ];
  };

  const navGroups = getNavGroups();
  const notifCount = 3;

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifMenuOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
      setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-40 h-screen transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 shadow-lg`}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <h1 className="text-xl font-bold text-emerald-600 flex items-center gap-2">
              <span className="material-symbols-outlined text-2xl">apartment</span>
              SmartSyndic
            </h1>
          </div>
          
          {/* Nav Groups */}
          <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
            {navGroups.map((group, idx) => (
              <div key={idx}>
                <p className="px-4 pb-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{group.title}</p>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) => `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                        isActive 
                          ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-l-4 border-emerald-600 dark:border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xl">{item.icon}</span>
                      <span className="font-medium text-sm">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          
          {/* Version */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-400 dark:text-slate-500 text-center">v1.0.0</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="lg:ml-64">
        {/* Navbar */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between shadow-sm">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">
            <span className="material-symbols-outlined">menu</span>
          </button>
          
          <div className="hidden lg:block flex-1"></div>
          
          {/* RIGHT SIDE - All items aligned to the right */}
          <div className="flex items-center gap-1 md:gap-2 ml-auto">
            {/* Language Switch */}
            <div className="relative" ref={langRef}>
              <button onClick={() => setLangMenuOpen(!langMenuOpen)} className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                <span className="material-symbols-outlined">language</span>
              </button>
              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-50">
                  <button onClick={() => changeLanguage('fr')} className={`flex items-center gap-2 px-4 py-2 w-full text-left ${currentLang === 'fr' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                    <span>🇫🇷</span> Français
                  </button>
                  <button onClick={() => changeLanguage('en')} className={`flex items-center gap-2 px-4 py-2 w-full text-left ${currentLang === 'en' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                    <span>🇬🇧</span> English
                  </button>
                </div>
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button onClick={toggleDarkMode} className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
              <span className="material-symbols-outlined">{isDark ? 'light_mode' : 'dark_mode'}</span>
            </button>
            
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button onClick={() => setNotifMenuOpen(!notifMenuOpen)} className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors relative">
                <span className="material-symbols-outlined">notifications</span>
                {notifCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{notifCount}</span>
                )}
              </button>
              {notifMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50">
                  <p className="px-4 py-2 font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-100 dark:border-slate-700">Notifications</p>
                  <div className="max-h-64 overflow-y-auto">
                    <div className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Nouvelle charge mensuelle</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">La charge de Janvier 2026 a été générée</p>
                      <p className="text-xs text-slate-400 mt-1">Il y a 5 min</p>
                    </div>
                    <div className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Réclamation reçue</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Nouvelle réclamation de l'appartement A101</p>
                      <p className="text-xs text-slate-400 mt-1">Il y a 2 heures</p>
                    </div>
                    <div className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Paiement reçu</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Ahmed Bensaid a payé 4,500 MAD</p>
                      <p className="text-xs text-slate-400 mt-1">Il y a 5 heures</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* User Menu */}
            <div className="relative">
              <button 
                onClick={() => setUserMenuOpen(!userMenuOpen)} 
                className="flex items-center gap-2 p-1.5 pr-3 rounded-full border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
                  {userInitial}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-tight">{userName}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${roleBadge.color}`}>{roleBadge.label}</span>
                </div>
                <span className="material-symbols-outlined text-slate-400">expand_more</span>
              </button>
              
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{userName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{userEmail}</p>
                  </div>
                  <div className="py-1">
                    <NavLink to="/profil" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                      <span className="material-symbols-outlined">person</span>
                      <span>Mon Profil</span>
                    </NavLink>
                    <NavLink to="/parametres" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                      <span className="material-symbols-outlined">settings</span>
                      <span>Paramètres</span>
                    </NavLink>
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 w-full text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                      <span className="material-symbols-outlined">logout</span>
                      <span>Déconnexion</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        
        {/* Content */}
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;
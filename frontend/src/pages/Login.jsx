import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import Swal from 'sweetalert2';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const demoAccounts = [
    { role: 'Admin', email: 'admin.syndic@gmail.com', password: 'Admin123', label: 'Administrateur', icon: 'admin_panel_settings', color: 'from-purple-500 to-purple-700' },
    { role: 'Tresorier', email: 'tresorier.syndic@gmail.com', password: 'Tresorier123', label: 'Trésorier', icon: 'account_balance', color: 'from-cyan-500 to-cyan-700' },
    { role: 'Proprietaire', email: 'ahmed.bensaid@gmail.com', password: 'Proprio123', label: 'Propriétaire', icon: 'home', color: 'from-emerald-500 to-emerald-700' },
  ];

  const handleDemoLogin = (demo) => {
    setFormData({ email: demo.email, password: demo.password });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authService.login(formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('userRole', data.user.role);
      localStorage.setItem('userName', data.user.nom || data.user.name || 'Utilisateur');
      localStorage.setItem('userEmail', data.user.email || '');
      navigate('/dashboard');
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur de connexion',
        text: err.response?.data?.message || 'Email ou mot de passe incorrect',
        confirmButtonColor: '#059669'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 via-emerald-700 to-cyan-700 p-8 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl text-white">apartment</span>
            </div>
            <h1 className="text-3xl font-bold text-white">SmartSyndic</h1>
          </div>
        </div>
        
        <div className="space-y-8">
          <h2 className="text-4xl font-bold text-white leading-tight">Gestion simplifiée<br/>de votre copropriété</h2>
          
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-white/90">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined">payments</span>
              </div>
              <div>
                <p className="font-semibold">Paiements en ligne</p>
                <p className="text-sm text-white/70">Suivez et gérez les charges</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-white/90">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined">warning</span>
              </div>
              <div>
                <p className="font-semibold">Réclamations</p>
                <p className="text-sm text-white/70">Signalement rapide des problèmes</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-white/90">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined">campaign</span>
              </div>
              <div>
                <p className="font-semibold">Annonces</p>
                <p className="text-sm text-white/70">Communication instantanée</p>
              </div>
            </div>
          </div>
        </div>
        
        <p className="text-white/60 text-sm">© 2026 SmartSyndic - Tous droits réservés</p>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-900">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl shadow-lg mb-4">
              <span className="material-symbols-outlined text-3xl text-white">apartment</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">SmartSyndic</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Connexion à votre compte</p>
          </div>

          {/* Desktop Title */}
          <div className="hidden lg:block text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Connexion</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Accédez à votre espace</p>
          </div>

          {/* Demo Accounts */}
          <div className="mb-6">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Comptes de démonstration:</p>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map((demo) => (
                <button
                  key={demo.role}
                  onClick={() => handleDemoLogin(demo)}
                  className={`p-3 bg-gradient-to-r ${demo.color} rounded-lg text-white text-center hover:opacity-90 transition-opacity`}
                >
                  <span className="material-symbols-outlined block mx-auto mb-1">{demo.icon}</span>
                  <span className="text-xs font-medium">{demo.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">mail</span>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                    placeholder="votre@email.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Mot de passe</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">lock</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full pl-10 pr-12 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
                  <span className="text-slate-600 dark:text-slate-400">Se souvenir de moi</span>
                </label>
                <Link to="/forgot-password" className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300">
                  Mot de passe oublié?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-semibold rounded-lg hover:from-emerald-700 hover:to-cyan-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full"></span>
                    Connexion...
                  </span>
                ) : (
                  'Se connecter'
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <p className="text-center text-slate-500 dark:text-slate-400">
                Pas de compte?{' '}
                <Link to="/request-access" className="font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300">
                  Demander un accès
                </Link>
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-6">
            © 2026 SmartSyndic - Gestion de immeuble
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
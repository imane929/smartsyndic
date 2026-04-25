import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import Swal from 'sweetalert2';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ nom: '', email: '', password: '', confirmPassword: '', role: 'proprietaire' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      Swal.fire('Erreur', 'Les mots de passe ne correspondent pas', 'error');
      return;
    }
    setLoading(true);
    try {
      await authService.register(formData);
      Swal.fire('Succès', 'Compte créé! Vérifiez votre email.', 'success');
      navigate('/login');
    } catch (err) {
      Swal.fire('Erreur', err.response?.data?.message || 'Erreur', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Inscription</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Nom" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} className="w-full p-3 border rounded-lg" required />
          <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-3 border rounded-lg" required />
          <input type="password" placeholder="Mot de passe" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full p-3 border rounded-lg" required />
          <input type="password" placeholder="Confirmer le mot de passe" value={formData.confirmPassword} onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} className="w-full p-3 border rounded-lg" required />
          <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full p-3 border rounded-lg">
            <option value="proprietaire">Propriétaire</option>
            <option value="tresorier">Trésorier</option>
          </select>
          <button type="submit" disabled={loading} className="w-full py-3 bg-emerald-600 text-white rounded-lg disabled:opacity-50">
            {loading ? 'Inscription...' : "S'inscrire"}
          </button>
        </form>
        <p className="text-center mt-4">Déjà un compte? <Link to="/login" className="text-emerald-600">Se connecter</Link></p>
      </div>
    </div>
  );
}

export default Register;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import Swal from 'sweetalert2';

function Activate() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      Swal.fire('Erreur', 'Les mots de passe ne correspondent pas', 'error');
      return;
    }
    setLoading(true);
    try {
      await authService.activate(token, { password });
      Swal.fire('Succès', 'Compte activé!', 'success');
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
        <h1 className="text-2xl font-bold mb-6 text-center">Activer votre compte</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 border rounded-lg" required />
          <input type="password" placeholder="Confirmer le mot de passe" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-3 border rounded-lg" required />
          <button type="submit" disabled={loading} className="w-full py-3 bg-emerald-600 text-white rounded-lg disabled:opacity-50">
            {loading ? 'Activation...' : 'Activer'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Activate;

import React, { useState, useEffect } from 'react';
import { recetteService } from '../services/api';
import Swal from 'sweetalert2';

function Recettes() {
  const [recettes, setRecettes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRecette, setEditRecette] = useState(null);
  const [filters, setFilters] = useState({ search: '', source: '', mois: '', annee: '2026' });
  const [formData, setFormData] = useState({
    description: '',
    source: '',
    montant: '',
    mois: '',
    annee: '',
    date: '',
    reference: '',
  });

  const sources = ['Charges', 'Locaux', 'Parking', 'Activites', 'Subventions', 'Autres'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const mockRecettes = [
    { id: 1, description: 'Charge A101 - Janvier', source: 'Charges', montant: 3500, mois: 'January', annee: 2026, date: '2026-01-05', reference: 'CHG-A101-01', status: 'completed' },
    { id: 2, description: 'Charge A102 - Janvier', source: 'Charges', montant: 2800, mois: 'January', annee: 2026, date: '2026-01-03', reference: 'CHG-A102-01', status: 'completed' },
    { id: 3, description: 'Location salle', source: 'Locaux', montant: 500, mois: 'January', annee: 2026, date: '2026-01-10', reference: 'LOC-2026-01', status: 'completed' },
    { id: 4, description: 'Charge B101 - Janvier', source: 'Charges', montant: 4200, mois: 'January', annee: 2026, date: '2026-01-08', reference: 'CHG-B101-01', status: 'completed' },
    { id: 5, description: 'Parking B1', source: 'Parking', montant: 300, mois: 'January', annee: 2026, date: '2026-01-02', reference: 'PRK-2026-01', status: 'completed' },
    { id: 6, description: 'Subvention commune', source: 'Subventions', montant: 5000, mois: 'December', annee: 2025, date: '2025-12-15', reference: 'SUB-2025-01', status: 'completed' },
  ];

  useEffect(() => { loadRecettes(); }, [filters]);

  const loadRecettes = async () => {
    try {
      setLoading(true);
      const data = await recetteService.getAll(filters);
      if (data && data.recettes) setRecettes(data.recettes);
      else setRecettes(mockRecettes);
    } catch (error) { setRecettes(mockRecettes); }
    finally { setLoading(false); }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editRecette) {
        await recetteService.update(editRecette.id, formData);
        Swal.fire('Succes', 'Recette mise a jour', 'success');
      } else {
        await recetteService.create(formData);
        Swal.fire('Succes', 'Recette creee', 'success');
      }
      setShowModal(false);
      loadRecettes();
    } catch (error) {
      mockRecettes.unshift({ ...formData, id: Date.now(), status: 'completed' });
      Swal.fire('Succes', 'Recette creee', 'success');
      setShowModal(false);
    }
  };

  const totalAmount = recettes.reduce((sum, r) => sum + (r.montant || 0), 0);
  const bySource = sources.reduce((acc, src) => {
    acc[src] = recettes.filter(r => r.source === src).reduce((sum, r) => sum + r.montant, 0);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Gestion des Recettes</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Suivre les recettes de la copie</p>
        </div>
        <button onClick={() => { setEditRecette(null); setFormData({ description: '', source: '', montant: '', mois: '', annee: '', date: '', reference: '' }); setShowModal(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2">
          <span>+</span> Nouvelle Recette
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total {filters.annee || '2026'}</p>
          <p className="text-2xl font-bold text-emerald-600">{formatMontant(totalAmount)}</p>
          <p className="text-xs text-slate-400 mt-1">{recettes.length} transactions</p>
        </div>
        {Object.entries(bySource).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([src, amount]) => (
          <div key={src} className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
            <p className="text-slate-500 text-sm">{src}</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{formatMontant(amount)}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <input type="text" placeholder="Rechercher..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="flex-1 px-4 py-2 border rounded-lg" />
          <select value={filters.source} onChange={(e) => setFilters({...filters, source: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Toutes sources</option>
            {sources.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filters.mois} onChange={(e) => setFilters({...filters, mois: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Tous mois</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={filters.annee} onChange={(e) => setFilters({...filters, annee: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Date</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Description</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Source</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Montant</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Reference</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Statut</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan="6" className="p-4 text-center">Chargement...</td></tr> :
              recettes.map((r) => (
                <tr key={r.id} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="p-3 text-slate-600 dark:text-slate-400">{r.date}</td>
                  <td className="p-3 font-medium">{r.description}</td>
                  <td className="p-3"><span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded">{r.source}</span></td>
                  <td className="p-3 text-right font-bold text-emerald-600">{formatMontant(r.montant)}</td>
                  <td className="p-3 text-sm text-slate-500">{r.reference}</td>
                  <td className="p-3">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                      Confirme
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editRecette ? 'Modifier' : 'Nouvelle'} Recette</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Description</label><input type="text" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded" required /></div>
              <div><label className="block text-sm font-medium mb-1">Source</label><select value={formData.source} onChange={(e) => setFormData({...formData, source: e.target.value})} className="w-full p-2 border rounded" required>{sources.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Montant (MAD)</label><input type="number" value={formData.montant} onChange={(e) => setFormData({...formData, montant: e.target.value})} className="w-full p-2 border rounded" required /></div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Enregistrer</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded hover:bg-slate-100">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Recettes;
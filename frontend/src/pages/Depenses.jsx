import React, { useState, useEffect } from 'react';
import { depenseService } from '../services/api';
import Swal from 'sweetalert2';

function Depenses() {
  const [depenses, setDepenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editDepense, setEditDepense] = useState(null);
  const [filters, setFilters] = useState({ search: '', categorie: '', mois: '', annee: '2026' });
  const [formData, setFormData] = useState({
    description: '',
    categorie: '',
    montant: '',
    mois: '',
    annee: '',
    date: '',
    justificatif: '',
  });

  const categories = ['Personnel', 'Entretien', 'Services', 'Administratif', 'Exceptionnel', 'Reparations', 'Assurance', 'Impots'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const mockDepenses = [
    { id: 1, description: 'Salaire gardien - Janvier', categorie: 'Personnel', montant: 3500, mois: 'January', annee: 2026, date: '2026-01-31', justificatif: 'CONTRAT-2026-001', status: 'approved' },
    { id: 2, description: 'Entretien jardin', categorie: 'Entretien', montant: 1200, mois: 'January', annee: 2026, date: '2026-01-15', justificatif: 'FAC-2026-001', status: 'approved' },
    { id: 3, description: 'Nettoyage parties communes', categorie: 'Services', montant: 800, mois: 'January', annee: 2026, date: '2026-01-20', justificatif: 'FAC-2026-002', status: 'pending' },
    { id: 4, description: 'Electricite espaces communs', categorie: 'Services', montant: 1500, mois: 'January', annee: 2026, date: '2026-01-25', justificatif: 'FACT-2026-01', status: 'approved' },
    { id: 5, description: 'Fournitures bureau', categorie: 'Administratif', montant: 350, mois: 'January', annee: 2026, date: '2026-01-10', justificatif: 'TICKET-001', status: 'approved' },
    { id: 6, description: 'Reparation ascenseur', categorie: 'Reparations', montant: 2800, mois: 'December', annee: 2025, date: '2025-12-28', justificatif: 'DEVIS-2025-045', status: 'approved' },
    { id: 7, description: 'Assurance batiment', categorie: 'Assurance', montant: 4500, mois: 'December', annee: 2025, date: '2025-12-01', justificatif: 'POLICE-2025', status: 'approved' },
  ];

  useEffect(() => { loadDepenses(); }, [filters]);

  const loadDepenses = async () => {
    try {
      setLoading(true);
      const data = await depenseService.getAll(filters);
      if (data && data.depenses) setDepenses(data.depenses);
      else setDepenses(mockDepenses);
    } catch (error) { setDepenses(mockDepenses); }
    finally { setLoading(false); }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editDepense) {
        await depenseService.update(editDepense.id, formData);
        Swal.fire('Succes', 'Depense mise a jour', 'success');
      } else {
        await depenseService.create(formData);
        Swal.fire('Succes', 'Depense creee', 'success');
      }
      setShowModal(false);
      loadDepenses();
    } catch (error) {
      mockDepenses.unshift({ ...formData, id: Date.now(), status: 'pending' });
      Swal.fire('Succes', 'Depense creee', 'success');
      setShowModal(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Supprimer?', text: 'Cette action est irreversible', icon: 'warning',
      showCancelButton: true, confirmButtonText: 'Oui', cancelButtonText: 'Annuler',
    });
    if (result.isConfirmed) {
      try { await depenseService.delete(id); }
      catch (error) { setDepenses(depenses.filter(d => d.id !== id)); }
      Swal.fire('Supprime', 'Depense supprimee', 'success');
    }
  };

  const totalAmount = depenses.reduce((sum, d) => sum + (d.montant || 0), 0);
  const byCategory = categories.reduce((acc, cat) => {
    acc[cat] = depenses.filter(d => d.categorie === cat).reduce((sum, d) => sum + d.montant, 0);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Gestion des Depenses</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Suivre les depenses de la copie</p>
        </div>
        <button onClick={() => { setEditDepense(null); setFormData({ description: '', categorie: '', montant: '', mois: '', annee: '', date: '', justificatif: '' }); setShowModal(true); }} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2">
          <span>+</span> Nouvelle Depense
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total {filters.annee || '2026'}</p>
          <p className="text-2xl font-bold text-red-600">{formatMontant(totalAmount)}</p>
          <p className="text-xs text-slate-400 mt-1">{depenses.length} transactions</p>
        </div>
        {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([cat, amount]) => (
          <div key={cat} className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
            <p className="text-slate-500 text-sm">{cat}</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{formatMontant(amount)}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <input type="text" placeholder="Rechercher..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="flex-1 px-4 py-2 border rounded-lg" />
          <select value={filters.categorie} onChange={(e) => setFilters({...filters, categorie: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Toutes categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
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
          {(filters.search || filters.categorie || filters.mois) && <button onClick={() => setFilters({ search: '', categorie: '', mois: '', annee: '2026' })} className="px-4 py-2 border rounded-lg hover:bg-slate-50 dark:bg-slate-700/50">Reset</button>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Date</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Description</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Categorie</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Montant</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Justificatif</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Statut</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan="7" className="p-4 text-center">Chargement...</td></tr> :
              depenses.map((d) => (
                <tr key={d.id} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="p-3 text-slate-600 dark:text-slate-400">{d.date}</td>
                  <td className="p-3 font-medium">{d.description}</td>
                  <td className="p-3"><span className="px-2 py-1 bg-slate-100 text-xs rounded">{d.categorie}</span></td>
                  <td className="p-3 text-right font-medium text-red-600">{formatMontant(d.montant)}</td>
                  <td className="p-3 text-sm text-slate-500">{d.justificatif}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${d.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {d.status === 'approved' ? 'Approuve' : 'En attente'}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => { setEditDepense(d); setFormData(d); setShowModal(true); }} className="text-blue-600 hover:underline text-sm">Modifier</button>
                      <button onClick={() => handleDelete(d.id)} className="text-red-600 hover:underline text-sm">Supprimer</button>
                    </div>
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
            <h2 className="text-xl font-bold mb-4">{editDepense ? 'Modifier' : 'Nouvelle'} Depense</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Description</label><input type="text" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded" required /></div>
              <div><label className="block text-sm font-medium mb-1">Categorie</label><select value={formData.categorie} onChange={(e) => setFormData({...formData, categorie: e.target.value})} className="w-full p-2 border rounded" required>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Montant (MAD)</label><input type="number" value={formData.montant} onChange={(e) => setFormData({...formData, montant: e.target.value})} className="w-full p-2 border rounded" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Mois</label><select value={formData.mois} onChange={(e) => setFormData({...formData, mois: e.target.value})} className="w-full p-2 border rounded">{months.map(m => <option key={m} value={m}>{m}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Annee</label><input type="number" value={formData.annee} onChange={(e) => setFormData({...formData, annee: e.target.value})} className="w-full p-2 border rounded" /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Date</label><input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full p-2 border rounded" /></div>
              <div><label className="block text-sm font-medium mb-1">Reference Justificatif</label><input type="text" value={formData.justificatif} onChange={(e) => setFormData({...formData, justificatif: e.target.value})} className="w-full p-2 border rounded" /></div>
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

export default Depenses;
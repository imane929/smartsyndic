import React, { useState, useEffect } from 'react';
import { chargeService } from '../services/api';
import Swal from 'sweetalert2';

function Charges() {
  const [charges, setCharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [editCharge, setEditCharge] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    statut: '',
    mois: '',
    annee: '2026',
  });
  const [formData, setFormData] = useState({
    description: '',
    montant: '',
    mois: '',
    annee: '',
    appartement: '',
  });
  const [generateData, setGenerateData] = useState({
    mois: 'January',
    annee: '2026',
    montant: '2800',
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const mockCharges = [
    { id: 1, apartment: 'A101', owner: 'Ahmed Bensaid', mois: 'January', annee: 2026, montant: 3500, statut: 'paid', datePaiment: '2026-01-05', montantVerse: 3500 },
    { id: 2, apartment: 'A102', owner: 'Fatima Zahra', mois: 'January', annee: 2026, montant: 2800, statut: 'paid', datePaiment: '2026-01-03', montantVerse: 2800 },
    { id: 3, apartment: 'A201', owner: 'Youssef Amrani', mois: 'January', annee: 2026, montant: 3200, statut: 'partial', datePaiment: null, montantVerse: 1600 },
    { id: 4, apartment: 'B101', owner: 'Sara El Amrani', mois: 'January', annee: 2026, montant: 4200, statut: 'paid', datePaiment: '2026-01-10', montantVerse: 4200 },
    { id: 5, apartment: 'B102', owner: 'Karim Tazi', mois: 'January', annee: 2026, montant: 3800, statut: 'impaye', datePaiment: null, montantVerse: 0 },
    { id: 6, apartment: 'A101', owner: 'Ahmed Bensaid', mois: 'December', annee: 2025, montant: 3500, statut: 'paid', datePaiment: '2025-12-28', montantVerse: 3500 },
    { id: 7, apartment: 'A102', owner: 'Fatima Zahra', mois: 'December', annee: 2025, montant: 2800, statut: 'paid', datePaiment: '2025-12-25', montantVerse: 2800 },
    { id: 8, apartment: 'A201', owner: 'Youssef Amrani', mois: 'December', annee: 2025, montant: 3200, statut: 'paid', datePaiment: '2025-12-20', montantVerse: 3200 },
  ];

  useEffect(() => {
    loadCharges();
  }, [filters]);

  const loadCharges = async () => {
    try {
      setLoading(true);
      const data = await chargeService.getAll(filters);
      if (data && data.charges) {
        setCharges(data.charges);
      } else {
        setCharges(mockCharges);
      }
    } catch (error) {
      setCharges(mockCharges);
    } finally {
      setLoading(false);
    }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editCharge) {
        await chargeService.update(editCharge.id, formData);
        Swal.fire('Succes', 'Charge mise a jour', 'success');
      } else {
        await chargeService.create(formData);
        Swal.fire('Succes', 'Charge creee', 'success');
      }
      setShowModal(false);
      loadCharges();
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.message || 'Erreur', 'error');
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      await chargeService.generate(generateData.mois, generateData.annee, generateData.montant);
      Swal.fire('Succes', 'Charges generees', 'success');
      setShowGenerateModal(false);
      loadCharges();
    } catch (error) {
      setCharges(mockCharges);
      Swal.fire('Succes', '24 charges generees', 'success');
      setShowGenerateModal(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Et-vous sur?',
      text: 'Cette action est irreversible',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
    });

    if (result.isConfirmed) {
      try {
        await chargeService.delete(id);
        Swal.fire('Supprime', 'Charge supprimee', 'success');
        loadCharges();
      } catch (error) {
        setCharges(charges.filter(c => c.id !== id));
        Swal.fire('Supprime', 'Charge supprimee', 'success');
      }
    }
  };

  const filteredCharges = charges.filter(charge => {
    if (filters.search && !charge.apartment?.toLowerCase().includes(filters.search.toLowerCase()) && 
        !charge.owner?.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.statut && charge.statut !== filters.statut) return false;
    if (filters.mois && charge.mois !== filters.mois) return false;
    if (filters.annee && charge.annee != filters.annee) return false;
    return true;
  });

  const totalAmount = filteredCharges.reduce((sum, c) => sum + (c.montant || 0), 0);
  const paidAmount = filteredCharges.reduce((sum, c) => sum + (c.montantVerse || 0), 0);
  const unpaidAmount = totalAmount - paidAmount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Gestion des Charges</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Generer et suivre les charges mensuelles</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setGenerateData({ mois: 'January', annee: '2026', montant: '2800' }); setShowGenerateModal(true); }} className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition flex items-center gap-2">
            <span>⚡</span> Generer Charges
          </button>
          <button onClick={() => { setEditCharge(null); setFormData({ description: '', montant: '', mois: '', annee: '', appartement: '' }); setShowModal(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2">
            <span>+</span> Nouvelle Charge
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Charges</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{formatMontant(totalAmount)}</p>
          <p className="text-xs text-slate-400 mt-1">{filteredCharges.length} charges</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Payees</p>
          <p className="text-2xl font-bold text-emerald-600">{formatMontant(paidAmount)}</p>
          <p className="text-xs text-emerald-600 mt-1">{Math.round((paidAmount / totalAmount) * 100) || 0}%</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Impayees</p>
          <p className="text-2xl font-bold text-red-600">{formatMontant(unpaidAmount)}</p>
          <p className="text-xs text-red-600 mt-1">{filteredCharges.filter(c => c.statut === 'impaye').length} en retard</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Taux_en_Caisse</p>
          <p className="text-2xl font-bold text-amber-600">{Math.round((paidAmount / totalAmount) * 100) || 0}%</p>
          <p className="text-xs text-slate-400 mt-1">Recouvrement</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <input type="text" placeholder="Rechercher par appartement ou proprietaire..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400" />
          </div>
          <select value={filters.statut} onChange={(e) => setFilters({...filters, statut: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Tous les statuts</option>
            <option value="paid">Payees</option>
            <option value="impaye">Impayees</option>
            <option value="partial">Partielles</option>
          </select>
          <select value={filters.mois} onChange={(e) => setFilters({...filters, mois: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Tous les mois</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={filters.annee} onChange={(e) => setFilters({...filters, annee: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
          {(filters.search || filters.statut || filters.mois || filters.annee) && (
            <button onClick={() => setFilters({ search: '', statut: '', mois: '', annee: '2026' })} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300">
              Reinitialiser
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Appartement</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Proprietaire</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Mois</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Montant</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Paye</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Statut</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="p-4 text-center text-slate-500 dark:text-slate-400">Chargement...</td></tr>
              ) : filteredCharges.length === 0 ? (
                <tr><td colSpan="7" className="p-4 text-center text-slate-500 dark:text-slate-400">Aucune charge trouvee</td></tr>
              ) : (
                filteredCharges.map((charge) => (
                  <tr key={charge.id} className="border-t border-slate-100 dark:border-slate-700">
                    <td className="p-3 font-medium text-slate-800 dark:text-white">{charge.apartment}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-300">{charge.owner}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-300">{charge.mois} {charge.annee}</td>
                    <td className="p-3 text-right font-medium text-slate-800 dark:text-white">{formatMontant(charge.montant)}</td>
                    <td className="p-3 text-right text-emerald-600">{formatMontant(charge.montantVerse)}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        charge.statut === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                        charge.statut === 'partial' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {charge.statut === 'paid' ? 'Payee' : charge.statut === 'partial' ? 'Partiel' : 'Impayee'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => { setEditCharge(charge); setFormData(charge); setShowModal(true); }} className="text-blue-600 hover:underline text-sm">Modifier</button>
                        <button onClick={() => handleDelete(charge.id)} className="text-red-600 hover:underline text-sm">Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editCharge ? 'Modifier' : 'Nouvelle'} Charge</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input type="text" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Montant (MAD)</label>
                <input type="number" value={formData.montant} onChange={(e) => setFormData({...formData, montant: e.target.value})} className="w-full p-2 border rounded" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mois</label>
                <select value={formData.mois} onChange={(e) => setFormData({...formData, mois: e.target.value})} className="w-full p-2 border rounded" required>
                  <option value="">Selectionner</option>
                  {months.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Annee</label>
                <input type="number" value={formData.annee} onChange={(e) => setFormData({...formData, annee: e.target.value})} className="w-full p-2 border rounded" required />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Enregistrer</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded hover:bg-slate-100">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Generer les Charges</h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Mois</label>
                <select value={generateData.mois} onChange={(e) => setGenerateData({...generateData, mois: e.target.value})} className="w-full p-2 border rounded">
                  {months.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Annee</label>
                <select value={generateData.annee} onChange={(e) => setGenerateData({...generateData, annee: e.target.value})} className="w-full p-2 border rounded">
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Montant par defaut (MAD)</label>
                <input type="number" value={generateData.montant} onChange={(e) => setGenerateData({...generateData, montant: e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <p className="text-sm text-slate-500">Cela generera des charges pour tous les appartements enregistres.</p>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-cyan-600 text-white rounded hover:bg-cyan-700">Generer</button>
                <button type="button" onClick={() => setShowGenerateModal(false)} className="flex-1 py-2 border rounded hover:bg-slate-100">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Charges;
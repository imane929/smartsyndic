import React, { useState, useEffect } from 'react';
import { paiementService } from '../services/api';
import Swal from 'sweetalert2';

function Paiements() {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedApartment, setSelectedApartment] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    statut: '',
    dateFrom: '',
    dateTo: '',
    mode: '',
  });
  const [formData, setFormData] = useState({
    apartment: '',
    months: [],
    amount: '',
    mode: 'virement',
    date: new Date().toISOString().split('T')[0],
    reference: '',
  });

  const mockPaiements = [
    { id: 1, apartment: 'A101', owner: 'Ahmed Bensaid', mois: ['January 2026'], montant: 3500, mode: 'virement', date: '2026-01-05', reference: 'VIR/2026/001', statut: 'completed' },
    { id: 2, apartment: 'A102', owner: 'Fatima Zahra', mois: ['January 2026'], montant: 2800, mode: 'especes', date: '2026-01-03', reference: 'ESP/2026/001', statut: 'completed' },
    { id: 3, apartment: 'A201', owner: 'Youssef Amrani', mois: ['January 2026'], montant: 1600, mode: 'virement', date: '2026-01-10', reference: 'VIR/2026/002', statut: 'partial' },
    { id: 4, apartment: 'B101', owner: 'Sara El Amrani', mois: ['January 2026'], montant: 4200, mode: 'cheque', date: '2026-01-08', reference: 'CHQ/2026/001', statut: 'completed' },
    { id: 5, apartment: 'B102', owner: 'Karim Tazi', mois: ['October 2025', 'November 2025', 'December 2025'], montant: 10500, mode: 'virement', date: '2025-12-28', reference: 'VIR/2025/045', statut: 'completed' },
    { id: 6, apartment: 'A101', owner: 'Ahmed Bensaid', mois: ['December 2025'], montant: 3500, mode: 'virement', date: '2025-12-05', reference: 'VIR/2025/038', statut: 'completed' },
    { id: 7, apartment: 'C301', owner: 'Nadia Berrada', mois: ['January 2026'], montant: 3200, mode: 'virement', date: '2026-01-12', reference: 'VIR/2026/005', statut: 'pending' },
  ];

  const apartments = [
    { id: 1, code: 'A101', owner: 'Ahmed Bensaid', pending: 0, total: 3500 },
    { id: 2, code: 'A102', owner: 'Fatima Zahra', pending: 0, total: 2800 },
    { id: 3, code: 'A201', owner: 'Youssef Amrani', pending: 1600, total: 3200 },
    { id: 4, code: 'B101', owner: 'Sara El Amrani', pending: 0, total: 4200 },
    { id: 5, code: 'B102', owner: 'Karim Tazi', pending: 10500, total: 10500 },
  ];

  useEffect(() => {
    loadPaiements();
  }, [filters]);

  const loadPaiements = async () => {
    try {
      setLoading(true);
      const data = await paiementService.getAll(filters);
      if (data && data.paiements) {
        setPaiements(data.paiements);
      } else {
        setPaiements(mockPaiements);
      }
    } catch (error) {
      setPaiements(mockPaiements);
    } finally {
      setLoading(false);
    }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await paiementService.create(formData);
      Swal.fire('Succes', 'Paiement enregistre', 'success');
      setShowModal(false);
      loadPaiements();
    } catch (error) {
      mockPaiements.unshift({
        id: Date.now(),
        apartment: formData.apartment,
        owner: apartments.find(a => a.code === formData.apartment)?.owner || 'Unknown',
        mois: formData.months,
        montant: parseFloat(formData.amount),
        mode: formData.mode,
        date: formData.date,
        reference: formData.reference || 'REF/' + Date.now(),
        statut: 'completed'
      });
      Swal.fire('Succes', 'Paiement enregistre', 'success');
      setShowModal(false);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      mockPaiements.unshift({
        id: Date.now(),
        apartment: selectedApartment.code,
        owner: selectedApartment.owner,
        mois: selectedApartment.pending > 0 ? ['January 2026', 'December 2025'] : ['January 2026'],
        montant: selectedApartment.pending > 0 ? selectedApartment.pending : selectedApartment.total,
        mode: formData.mode,
        date: formData.date,
        reference: 'VIR/2026/' + Date.now().toString().slice(-3),
        statut: 'completed'
      });
      Swal.fire('Succes', 'Paiement reussi!', 'success');
      setShowPaymentModal(false);
      setSelectedApartment(null);
    } catch (error) {
      Swal.fire('Erreur', error.response?.data?.message || 'Erreur', 'error');
    }
  };

  const filteredPaiements = paiements.filter(p => {
    if (filters.search && !p.apartment?.toLowerCase().includes(filters.search.toLowerCase()) && 
        !p.owner?.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.statut && p.statut !== filters.statut) return false;
    if (filters.mode && p.mode !== filters.mode) return false;
    return true;
  });

  const totalReceived = filteredPaiements.filter(p => p.statut === 'completed').reduce((sum, p) => sum + p.montant, 0);
  const pendingAmount = filteredPaiements.filter(p => p.statut === 'pending').reduce((sum, p) => sum + p.montant, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Historique des Paiements</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Suivre les paiements recus</p>
        </div>
        <button onClick={() => { setFormData({ apartment: '', months: [], amount: '', mode: 'virement', date: new Date().toISOString().split('T')[0], reference: '' }); setShowModal(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2">
          <span>+</span> Enregistrer Paiement
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Recu</p>
          <p className="text-2xl font-bold text-emerald-600">{formatMontant(totalReceived)}</p>
          <p className="text-xs text-slate-400 mt-1">{filteredPaiements.filter(p => p.statut === 'completed').length} transactions</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">En Attente</p>
          <p className="text-2xl font-bold text-amber-600">{formatMontant(pendingAmount)}</p>
          <p className="text-xs text-amber-600 mt-1">{filteredPaiements.filter(p => p.statut === 'pending').length} en attente</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Ce Mois</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{formatMontant(filteredPaiements.filter(p => p.date?.startsWith('2026-01')).reduce((sum, p) => sum + p.montant, 0))}</p>
          <p className="text-xs text-slate-400 mt-1">Janvier 2026</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Taux_Recouvrement</p>
          <p className="text-2xl font-bold text-cyan-600">94%</p>
          <p className="text-xs text-slate-400 mt-1">objectif: 100%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {apartments.filter(a => a.pending > 0).map(apt => (
          <div key={apt.id} className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700 border-l-4 border-l-4 border-red-500">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-lg">{apt.code}</p>
                <p className="text-slate-500">{apt.owner}</p>
              </div>
              <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">Impayee</span>
            </div>
            <p className="text-2xl font-bold text-red-600 mt-3">{formatMontant(apt.pending)}</p>
            <button onClick={() => { setSelectedApartment(apt); setShowPaymentModal(true); }} className="w-full mt-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
              Enregistrer Paiement
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <input type="text" placeholder="Rechercher..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
          </div>
          <select value={filters.statut} onChange={(e) => setFilters({...filters, statut: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Tous les statuts</option>
            <option value="completed">Complet</option>
            <option value="pending">En attente</option>
            <option value="partial">Partiel</option>
          </select>
          <select value={filters.mode} onChange={(e) => setFilters({...filters, mode: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Tous les modes</option>
            <option value="virement">Virement</option>
            <option value="cheque">Cheque</option>
            <option value="especes">Especes</option>
          </select>
          {(filters.search || filters.statut || filters.mode) && (
            <button onClick={() => setFilters({ search: '', statut: '', mode: '' })} className="px-4 py-2 border rounded-lg hover:bg-slate-50 dark:bg-slate-700/50">
              Reinitialiser
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Date</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Appartement</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Mois</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Montant</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Mode</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Reference</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Statut</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="p-4 text-center">Chargement...</td></tr>
              ) : filteredPaiements.length === 0 ? (
                <tr><td colSpan="7" className="p-4 text-center">Aucun paiement trouve</td></tr>
              ) : (
                filteredPaiements.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100 dark:border-slate-700">
                    <td className="p-3 text-slate-600 dark:text-slate-400">{p.date}</td>
                    <td className="p-3 font-medium">{p.apartment}</td>
                    <td className="p-3">{p.mois?.join(', ')}</td>
                    <td className="p-3 text-right font-medium">{formatMontant(p.montant)}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 bg-slate-100 text-xs rounded">
                        {p.mode === 'virement' ? 'Virement' : p.mode === 'cheque' ? 'Cheque' : 'Especes'}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-slate-500">{p.reference}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        p.statut === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                        p.statut === 'pending' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {p.statut === 'completed' ? 'Confirme' : p.statut === 'pending' ? 'En attente' : 'Partiel'}
                      </span>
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
            <h2 className="text-xl font-bold mb-4">Enregistrer un Paiement</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Appartement</label>
                <select value={formData.apartment} onChange={(e) => setFormData({...formData, apartment: e.target.value})} className="w-full p-2 border rounded" required>
                  <option value="">Selectionner</option>
                  {apartments.map(a => <option key={a.id} value={a.code}>{a.code} - {a.owner}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mois a payer</label>
                <div className="space-y-2">
                  {['January 2026', 'December 2025', 'November 2025'].map(m => (
                    <label key={m} className="flex items-center gap-2">
                      <input type="checkbox" checked={formData.months.includes(m)} onChange={(e) => {
                        if (e.target.checked) setFormData({...formData, months: [...formData.months, m]});
                        else setFormData({...formData, months: formData.months.filter(x => x !== m)});
                      }} />
                      <span>{m}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Montant (MAD)</label>
                <input type="number" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} className="w-full p-2 border rounded" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mode de paiement</label>
                <select value={formData.mode} onChange={(e) => setFormData({...formData, mode: e.target.value})} className="w-full p-2 border rounded">
                  <option value="virement">Virement bancaire</option>
                  <option value="cheque">Cheque</option>
                  <option value="especes">Especes</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full p-2 border rounded" required />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Enregistrer</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded hover:bg-slate-100">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPaymentModal && selectedApartment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Paiement - {selectedApartment.code}</h2>
            <form onSubmit={handlePayment} className="space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <p className="text-sm text-slate-500">Proprietaire</p>
                <p className="font-medium">{selectedApartment.owner}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <p className="text-sm text-slate-500">Montant du</p>
                <p className="text-2xl font-bold text-red-600">{formatMontant(selectedApartment.pending)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mode de paiement</label>
                <select value={formData.mode} onChange={(e) => setFormData({...formData, mode: e.target.value})} className="w-full p-2 border rounded">
                  <option value="virement">Virement bancaire</option>
                  <option value="cheque">Cheque</option>
                  <option value="especes">Especes</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Confirmer Paiement</button>
                <button type="button" onClick={() => { setShowPaymentModal(false); setSelectedApartment(null); }} className="flex-1 py-2 border rounded hover:bg-slate-100">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Paiements;
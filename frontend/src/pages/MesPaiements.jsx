import React, { useState, useEffect } from 'react';
import { paiementService } from '../services/api';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

function MesPaiements() {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('2026');

  const mockMyPaiements = [
    { id: 1, description: 'Charge January 2026', montant: 2800, date: '2026-01-05', mode: 'virement', reference: 'VIR/2026/001', statut: 'completed' },
    { id: 2, description: 'Charge December 2025', montant: 2800, date: '2025-12-28', mode: 'virement', reference: 'VIR/2025/045', statut: 'completed' },
    { id: 3, description: 'Charge November 2025', montant: 2800, date: '2025-11-25', mode: 'virement', reference: 'VIR/2025/038', statut: 'completed' },
    { id: 4, description: 'Charge October 2025', montant: 2800, date: '2025-10-26', mode: 'virement', reference: 'VIR/2025/032', statut: 'completed' },
    { id: 5, description: 'Charge September 2025', montant: 2800, date: '2025-09-24', mode: 'virement', reference: 'VIR/2025/028', statut: 'completed' },
    { id: 6, description: 'Charge August 2025', montant: 2800, date: '2025-08-25', mode: 'virement', reference: 'VIR/2025/022', statut: 'completed' },
  ];

  useEffect(() => {
    loadMyPaiements();
  }, [selectedYear]);

  const loadMyPaiements = async () => {
    try {
      setLoading(true);
      const data = await paiementService.getMy();
      if (data && data.paiements) {
        setPaiements(data.paiements);
      } else {
        setPaiements(mockMyPaiements);
      }
    } catch (error) {
      setPaiements(mockMyPaiements);
    } finally {
      setLoading(false);
    }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const yearlyPaiements = paiements.filter(p => p.date?.startsWith(selectedYear));
  const totalYear = yearlyPaiements.reduce((sum, p) => sum + (p.montant || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Mes Paiements</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Historique de mes paiements</p>
        </div>
        <div className="flex gap-2">
          <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="px-4 py-2 border rounded-lg bg-white">
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
        </div>
      </div>

      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-xl p-6 text-white">
        <p className="text-emerald-100">Total Paye en {selectedYear}</p>
        <p className="text-4xl font-bold mt-2">{formatMontant(totalYear)}</p>
        <div className="flex gap-4 mt-4">
          <div className="bg-white/20 px-4 py-2 rounded-lg">
            <p className="text-sm text-emerald-100">Transactions</p>
            <p className="font-bold">{yearlyPaiements.length}</p>
          </div>
          <div className="bg-white/20 px-4 py-2 rounded-lg">
            <p className="text-sm text-emerald-100">Dernier</p>
            <p className="font-bold">{paiements[0]?.date || '-'}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Historique des Paiements</h2>
          <Link to="/mes-charges" className="text-emerald-600 text-sm hover:underline">Voir mes charges</Link>
        </div>
        {loading ? (
          <p className="text-center py-4">Chargement...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Description</th>
                  <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Date</th>
                  <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Mode</th>
                  <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Reference</th>
                  <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Montant</th>
                  <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Statut</th>
                </tr>
              </thead>
              <tbody>
                {paiements.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100 dark:border-slate-700">
                    <td className="p-3 font-medium">{p.description}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{p.date}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 bg-slate-100 text-xs rounded">
                        {p.mode === 'virement' ? 'Virement' : p.mode === 'cheque' ? 'Cheque' : 'Especes'}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-slate-500">{p.reference}</td>
                    <td className="p-3 text-right font-medium">{formatMontant(p.montant)}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        p.statut === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {p.statut === 'completed' ? 'Confirme' : 'En attente'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Comment Payer</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            <h3 className="font-medium mb-2">1. Virement Bancaire</h3>
            <p className="text-sm text-slate-500">IBAN: MA12 1234 5678 9012 3456 7890 123</p>
            <p className="text-sm text-slate-500">BIC: ABCDMRKX</p>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            <h3 className="font-medium mb-2">2. Cheque</h3>
            <p className="text-sm text-slate-500">A l'ordre du Syndic</p>
            <p className="text-sm text-slate-500">Deposerez en main propre</p>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            <h3 className="font-medium mb-2">3. Especes</h3>
            <p className="text-sm text-slate-500">Aux heures de bureau</p>
            <p className="text-sm text-slate-500">09h-17h, Lun-Ven</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MesPaiements;
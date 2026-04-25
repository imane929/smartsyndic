import React, { useState, useEffect } from 'react';
import { chargeService } from '../services/api';

function MesCharges() {
  const [charges, setCharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('2026');

  const mockMyCharges = [
    { id: 1, mois: 'January', annee: 2026, montant: 2800, statut: 'paid', datePaiement: '2026-01-05', montantVerse: 2800 },
    { id: 2, mois: 'December', annee: 2025, montant: 2800, statut: 'paid', datePaiement: '2025-12-28', montantVerse: 2800 },
    { id: 3, mois: 'November', annee: 2025, montant: 2800, statut: 'paid', datePaiement: '2025-11-25', montantVerse: 2800 },
    { id: 4, mois: 'October', annee: 2025, montant: 2800, statut: 'paid', datePaiement: '2025-10-26', montantVerse: 2800 },
    { id: 5, mois: 'September', annee: 2025, montant: 2800, statut: 'paid', datePaiement: '2025-09-24', montantVerse: 2800 },
    { id: 6, mois: 'August', annee: 2025, montant: 2800, statut: 'paid', datePaiement: '2025-08-25', montantVerse: 2800 },
    { id: 7, mois: 'July', annee: 2025, montant: 2800, statut: 'paid', datePaiement: '2025-07-22', montantVerse: 2800 },
    { id: 8, mois: 'June', annee: 2025, montant: 2800, statut: 'paid', datePaiement: '2025-06-20', montantVerse: 2800 },
  ];

  useEffect(() => {
    loadMyCharges();
  }, [selectedYear]);

  const loadMyCharges = async () => {
    try {
      setLoading(true);
      const data = await chargeService.getMy();
      if (data && data.charges) {
        setCharges(data.charges);
      } else {
        setCharges(mockMyCharges);
      }
    } catch (error) {
      setCharges(mockMyCharges);
    } finally {
      setLoading(false);
    }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const yearlyCharges = charges.filter(c => c.annee == selectedYear);
  const totalYear = yearlyCharges.reduce((sum, c) => sum + (c.montant || 0), 0);
  const paidYear = yearlyCharges.reduce((sum, c) => sum + (c.montantVerse || 0), 0);
  const remainingYear = totalYear - paidYear;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Mes Charges</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Historique de mes charges</p>
        </div>
        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="px-4 py-2 border rounded-lg bg-white">
          <option value="2024">2024</option>
          <option value="2025">2025</option>
          <option value="2026">2026</option>
        </select>
      </div>

      <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 rounded-xl p-6 text-white">
        <p className="text-cyan-100">Total {selectedYear}</p>
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-2">
          <div><p className="text-3xl font-bold">{formatMontant(totalYear)}</p></div>
          <div className="h-10 w-px bg-white/30 hidden md:block"></div>
          <div><p className="text-2xl">{formatMontant(paidYear)} paye</p></div>
          <div className="h-10 w-px bg-white/30 hidden md:block"></div>
          <div className={`text-2xl font-bold ${remainingYear > 0 ? 'text-red-200' : 'text-green-200'}`}>{formatMontant(remainingYear)} reste</div>
        </div>
        <div className="mt-4 bg-white/20 rounded-full h-3">
          <div className="bg-white h-3 rounded-full" style={{ width: `${(paidYear / totalYear) * 100}%` }}></div>
        </div>
        <p className="text-center mt-2 text-sm">{Math.round((paidYear / totalYear) * 100)}% acquitte</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Historique des Charges</h2>
        {loading ? (
          <p className="text-center py-4">Chargement...</p>
        ) : (
          <div className="space-y-2">
            {charges.map((charge) => (
              <div key={charge.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <div>
                  <p className="font-medium">{charge.mois} {charge.annee}</p>
                  <p className="text-sm text-slate-500">{charge.datePaiement ? 'Paye le ' + charge.datePaiement : 'En attente'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">{formatMontant(charge.montant)}</p>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    charge.statut === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {charge.statut === 'paid' ? 'Paye' : 'Impayee'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MesCharges;
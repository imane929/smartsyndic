import React, { useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

function EtatFinancier() {
  const [annee, setAnnee] = useState('2026');

  const monthlyData = {
    '2026': [
      { mois: 'Janvier', recettes: 12500, depenses: 8200,solde: 4300 },
      { mois: 'Fevrier', recettes: 14200, depenses: 7100, solde: 7100 },
      { mois: 'Mars', recettes: 11800, depenses: 9500,solde: 2300 },
      { mois: 'Avril', recettes: 15500, depenses: 6800,solde: 8700 },
      { mois: 'Mai', recettes: 13200, depenses: 8200, solitaire: 5000 },
      { mois: 'Juin', recettes: 14800, depenses: 7500, solitaire: 7300 },
      { mois: 'Jullet', recettes: 16500, depenses: 9100, solitaire: 7400 },
      { mois: 'Aout', recettes: 14200, depenses: 7800, solitaire: 6400 },
      { mois: 'Septembre', recettes: 15800, depenses: 8400, solitaire: 7400 },
      { mois: 'Octobre', recettes: 13500, depenses: 7200, solitaire: 6300 },
      { mois: 'Novembre', recettes: 16200, depenses: 8800, solitaire: 7400 },
      { mois: 'Decembre', recettes: 17500, depenses: 9200, solitaire: 8300 },
    ]
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const data = monthlyData[annee] || monthlyData['2026'];
  const totalRecettes = data.reduce((s, m) => s + m.recettes, 0);
  const totalDepenses = data.reduce((s, m) => s + m.depenses, 0);
  const totalSolde = totalRecettes - totalDepenses;

  const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } };

  const barData = {
    labels: data.map(m => m.mois),
    datasets: [
      { label: 'Recettes', data: data.map(m => m.recettes), backgroundColor: '#059669' },
      { label: 'Depenses', data: data.map(m => m.depenses), backgroundColor: '#ef4444' },
    ],
  };

  const lineData = {
    labels: data.map(m => m.mois),
    datasets: [{ label: 'Solde', data: data.map(m => m.solde), borderColor: '#0891b2', backgroundColor: 'rgba(8, 145, 178, 0.1)', fill: true, tension: 0.4 }],
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Etat Financier</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Vue densemble financiere - {annee}</p>
        </div>
        <div className="flex gap-2">
          <select value={annee} onChange={(e) => setAnnee(e.target.value)} className="px-4 py-2 border rounded-lg bg-white">
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
          <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
            Exporter PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Recettes</p>
          <p className="text-2xl font-bold text-emerald-600">{formatMontant(totalRecettes)}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Depenses</p>
          <p className="text-2xl font-bold text-red-600">{formatMontant(totalDepenses)}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Solde Net</p>
          <p className={`text-2xl font-bold ${totalSolde >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatMontant(totalSolde)}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Taux Recouvrement</p>
          <p className="text-2xl font-bold text-cyan-600">94%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Recettes vs Depenses</h2>
          <div className="h-64"><Bar data={barData} options={chartOptions} /></div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Evolution du Solde</h2>
          <div className="h-64"><Line data={lineData} options={chartOptions} /></div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Detail Mensuel - {annee}</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Mois</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Recettes</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Depenses</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Solde</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-medium">{row.mois}</td>
                  <td className="p-3 text-right text-emerald-600">{formatMontant(row.recettes)}</td>
                  <td className="p-3 text-right text-red-600">{formatMontant(row.depenses)}</td>
                  <td className={`p-3 text-right font-medium ${row.solde >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatMontant(row.solde)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default EtatFinancier;
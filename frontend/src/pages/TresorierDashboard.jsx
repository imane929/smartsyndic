import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { dashboardService } from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom' },
  },
};

function TresorierDashboard() {
  const [stats, setStats] = useState({
    totalRecettes: 156800,
    totalDepenses: 89450,
    chargesImpayees: 8,
    solde: 67350,
  });
  const [period, setPeriod] = useState('2026');

  useEffect(() => {
    loadDashboard();
  }, [period]);

  const loadDashboard = async () => {
    try {
      const data = await dashboardService.getTresorier();
      if (data) setStats({ ...stats, ...data });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const pendingPayments = [
    { id: 1, apartment: 'A201', owner: 'Youssef Amrani', amount: 2100, months: ['Nov', 'Déc'] },
    { id: 2, apartment: 'B102', owner: 'Karim Tazi', amount: 3500, months: ['Oct', 'Nov', 'Déc'] },
    { id: 3, apartment: 'C301', owner: 'Nadia Berrada', amount: 1800, months: ['Déc'] },
  ];

  const monthlyTrend = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
    datasets: [
      {
        label: 'Solde',
        data: [45000, 52000, 48000, 55000, 60000, 58000, 62000, 65000, 70000, 68000, 72000, 67350],
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const expensesByCategory = {
    labels: ['Personnel', 'Entretien', 'Services', 'Administratif', 'Exceptionnel'],
    datasets: [
      {
        data: [35000, 22000, 18500, 8500, 5450],
        backgroundColor: ['#059669', '#0891b2', '#f59e0b', '#ef4444', '#8b5cf6'],
      },
    ],
  };

  const recentTransactions = [
    { id: 1, type: 'income', description: 'Charge A101 - Janvier', amount: 3500, date: '2026-01-05', status: 'completed' },
    { id: 2, type: 'expense', description: 'Entretien jardin', amount: -2500, date: '2026-01-04', status: 'completed' },
    { id: 3, type: 'income', description: 'Charge A102 - Janvier', amount: 2800, date: '2026-01-03', status: 'completed' },
    { id: 4, type: 'expense', description: 'Salaire gardien', amount: -3500, date: '2026-01-02', status: 'completed' },
    { id: 5, type: 'income', description: 'Charge B101 - Janvier', amount: 4200, date: '2026-01-01', status: 'completed' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Tableau de Bord Tresorier</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gestion financiere de la copie</p>
        </div>
        <div className="flex gap-2">
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="px-4 py-2 border rounded-lg bg-white">
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
          <button onClick={() => loadDashboard()} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
            Actualiser
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Total Recettes</p>
              <p className="text-2xl font-bold text-emerald-600">{formatMontant(stats.totalRecettes)}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center text-2xl">💰</div>
          </div>
          <p className="text-xs text-emerald-600 mt-2">↑ 12% vs 2025</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Total Depenses</p>
              <p className="text-2xl font-bold text-red-600">{formatMontant(stats.totalDepenses)}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center text-2xl">💸</div>
          </div>
          <p className="text-xs text-red-600 mt-2">↓ 5% vs 2025</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Solde Actuel</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{formatMontant(stats.solde)}</p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center text-2xl">🏦</div>
          </div>
          <p className="text-xs text-amber-600 mt-2">Caisse</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Charges Impayees</p>
              <p className="text-2xl font-bold text-red-600">{stats.chargesImpayees}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center text-2xl">⚠️</div>
          </div>
          <p className="text-xs text-red-600 mt-2">8 appartement</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Evolution du Solde</h2>
          <div className="h-64">
            <Line data={monthlyTrend} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Depenses par Categorie</h2>
          <div className="h-64">
            <Doughnut data={expensesByCategory} options={chartOptions} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Paiements en Retard</h2>
            <Link to="/paiements" className="text-emerald-600 text-sm hover:underline">Voir tout</Link>
          </div>
          <div className="space-y-3">
            {pendingPayments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <p className="font-medium">{payment.apartment} - {payment.owner}</p>
                  <p className="text-sm text-slate-500">{payment.months.join(', ')}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-red-600">{formatMontant(payment.amount)}</p>
                  <button className="text-xs text-emerald-600 hover:underline">Relancer</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Transactions Recentes</h2>
            <Link to="/historique-paiements" className="text-emerald-600 text-sm hover:underline">Voir tout</Link>
          </div>
          <div className="space-y-2">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                <div>
                  <p className="text-sm">{tx.description}</p>
                  <p className="text-xs text-slate-400">{tx.date}</p>
                </div>
                <p className={`font-medium ${tx.amount > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {tx.amount > 0 ? '+' : ''}{formatMontant(tx.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Actions Financieres</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/recettes" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">💰</span>
            <span className="text-sm font-medium">Enregistrer Recette</span>
          </Link>
          <Link to="/depenses" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">💸</span>
            <span className="text-sm font-medium">Ajouter Depense</span>
          </Link>
          <Link to="/etat-financier" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">📊</span>
            <span className="text-sm font-medium">Etat Financier</span>
          </Link>
          <Link to="/historique-paiements" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">📋</span>
            <span className="text-sm font-medium">Historique</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default TresorierDashboard;
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { dashboardService } from '../services/api';
import Swal from 'sweetalert2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom' },
  },
};

const chartColors = {
  primary: '#059669',
  secondary: '#0891b2',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#8b5cf6',
};

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProprietaires: 24,
    totalAppartements: 32,
    totalRecettes: 156800,
    totalDepenses: 89450,
    chargesImpayees: 8,
    reclamationsEnAttente: 5,
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('2026');

  useEffect(() => {
    loadDashboard();
  }, [period]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await dashboardService.getAdmin();
      if (data) setStats({ ...stats, ...data });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const recentActivity = [
    { id: 1, type: 'payment', message: 'Ahmed Bensaid a payé 4,500 MAD', time: 'Il y a 5 min', icon: '💳' },
    { id: 2, type: 'charge', message: 'Nouvelle charge Janvier 2026 générée', time: 'Il y a 1h', icon: '📄' },
    { id: 3, type: 'reclamation', message: 'Nouvelle réclamation - Copro Palmier', time: 'Il y a 2h', icon: '⚠️' },
    { id: 4, type: 'proprietaire', message: 'Nouveau propietario enregistré', time: 'Il y a 3h', icon: '👤' },
    { id: 5, type: 'annonce', message: 'Annonce " AGM " publiée', time: 'Il y a 5h', icon: '📢' },
  ];

  const monthlyData = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
    datasets: [
      {
        label: 'Recettes',
        data: [12500, 14200, 11800, 15500, 13200, 14800, 16500, 14200, 15800, 13500, 16200, 17500],
        backgroundColor: chartColors.primary,
      },
      {
        label: 'Dépenses',
        data: [8200, 7100, 9500, 6800, 8200, 7500, 9100, 7800, 8400, 7200, 8800, 9200],
        backgroundColor: chartColors.danger,
      },
    ],
  };

  const expensesByCategory = {
    labels: ['Personnel', 'Entretien', 'Services', 'Administratif', 'Exceptionnel'],
    datasets: [
      {
        data: [35000, 22000, 18500, 8500, 5450],
        backgroundColor: [chartColors.primary, chartColors.secondary, chartColors.warning, chartColors.danger, chartColors.info],
      },
    ],
  };

  const chargesStatus = {
    labels: ['Payées', 'Impayées', 'Partielles'],
    datasets: [
      {
        data: [18, 8, 6],
        backgroundColor: [chartColors.primary, chartColors.danger, chartColors.warning],
      },
    ],
  };

  const apartments = [
    { id: 1, code: 'A101', proprietaire: 'Ahmed Bensaid', status: 'critical', total: 4500, paid: 4500 },
    { id: 2, code: 'A102', proprietaire: 'Fatima Zahra', status: 'good', total: 3800, paid: 3800 },
    { id: 3, code: 'A201', proprietaire: 'Youssef Amrani', status: 'warning', total: 4200, paid: 2100 },
    { id: 4, code: 'B101', proprietaire: 'Sara El Amrani', status: 'good', total: 5500, paid: 5500 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white dark:text-white">Tableau de Bord Administrateur</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Vue d'ensemble de la copropriété</p>
        </div>
        <div className="flex gap-2">
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="px-4 py-2 border rounded-lg bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white">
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
              <p className="text-slate-500 dark:text-slate-400 text-sm">Total Proprietaires</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white dark:text-white">{stats.totalProprietaires}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg flex items-center justify-center text-2xl">👥</div>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">+3 ce mois</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Total Appartements</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white dark:text-white">{stats.totalAppartements}</p>
            </div>
            <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/40 rounded-lg flex items-center justify-center text-2xl">🏠</div>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">32 actifs</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Recettes</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatMontant(stats.totalRecettes)}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg flex items-center justify-center text-2xl">📈</div>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2">↑ 12% vs 2025</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Depenses</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{formatMontant(stats.totalDepenses)}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-lg flex items-center justify-center text-2xl">📉</div>
          </div>
          <p className="text-xs text-red-600 dark:text-red-400 mt-2">↓ 5% vs 2025</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white dark:text-white">Evolution Financiere</h2>
          <div className="h-64">
            <Bar data={monthlyData} options={chartOptions} />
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
            <h2 className="text-lg font-semibold">Statut des Charges</h2>
            <Link to="/charges" className="text-emerald-600 text-sm hover:underline">Voir tout</Link>
          </div>
          <div className="h-48">
            <Doughnut data={chargesStatus} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Activite Recente</h2>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 pb-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
                <span className="text-xl">{activity.icon}</span>
                <div className="flex-1">
                  <p className="text-sm text-slate-700">{activity.message}</p>
                  <p className="text-xs text-slate-400">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Appartements en Priorite</h2>
          <Link to="/appartements" className="text-emerald-600 text-sm hover:underline">Voir tout</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Appartement</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Proprietaire</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Statut</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Total</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Paye</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Restant</th>
              </tr>
            </thead>
            <tbody>
              {apartments.map((apt) => (
                <tr key={apt.id} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-medium">{apt.code}</td>
                  <td className="p-3">{apt.proprietaire}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      apt.status === 'critical' ? 'bg-red-100 text-red-700' :
                      apt.status === 'warning' ? 'bg-amber-100 text-amber-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {apt.status === 'critical' ? 'Critique' : apt.status === 'warning' ? 'Partiel' : 'OK'}
                    </span>
                  </td>
                  <td className="p-3 text-right">{formatMontant(apt.total)}</td>
                  <td className="p-3 text-right text-emerald-600">{formatMontant(apt.paid)}</td>
                  <td className="p-3 text-right font-medium text-red-600">{formatMontant(apt.total - apt.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Actions Rapides</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/charges" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">📄</span>
            <span className="text-sm font-medium">Generer Charges</span>
          </Link>
          <Link to="/depenses" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">💸</span>
            <span className="text-sm font-medium">Ajouter Depense</span>
          </Link>
          <Link to="/recettes" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">💰</span>
            <span className="text-sm font-medium">Enregistrer Recette</span>
          </Link>
          <Link to="/annonces" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">📢</span>
            <span className="text-sm font-medium">Publier Annonce</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
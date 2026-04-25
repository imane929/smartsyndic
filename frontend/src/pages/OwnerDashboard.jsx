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

function OwnerDashboard() {
  const [userInfo, setUserInfo] = useState({
    nom: 'Proprietaire',
    apartment: 'A102',
    totalAPayer: 8400,
    totalPaye: 6300,
    chargesImpayees: 2,
  });
  const [period, setPeriod] = useState('2026');

  useEffect(() => {
    loadDashboard();
  }, [period]);

  const loadDashboard = async () => {
    try {
      const data = await dashboardService.getProprietaire();
      if (data) setUserInfo({ ...userInfo, ...data });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const myPayments = [
    { id: 1, mois: 'Decembre 2025', montant: 2800, date: '2025-12-28', status: 'paid' },
    { id: 2, mois: 'Novembre 2025', montant: 2800, date: '2025-11-25', status: 'paid' },
    { id: 3, mois: 'Octobre 2025', montant: 2800, date: '2025-10-26', status: 'paid' },
    { id: 4, mois: 'Septembre 2025', montant: 2800, date: '2025-09-24', status: 'paid' },
    { id: 5, mois: 'Aout 2025', montant: 2800, date: '2025-08-25', status: 'paid' },
  ];

  const pendingCharges = [
    { id: 1, mois: 'Janvier 2026', montant: 2800, echeance: '2026-01-31', statut: 'impaye' },
    { id: 2, mois: 'Fevrier 2026', montant: 2800, echeance: '2026-02-28', statut: 'impaye' },
  ];

  const paymentHistory = {
    labels: ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aout', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Mes Paiements',
        data: [2800, 2800, 2800, 2800, 2800, 2800, 2800, 2800, 2800, 2800, 2800, 2800],
        backgroundColor: '#059669',
      },
    ],
  };

  const news = [
    { id: 1, title: 'AGM - Assemblee Generale', date: '2026-03-15', type: 'important' },
    { id: 2, title: 'Entretien Jardin - 20 Janvier', date: '2026-01-20', type: 'info' },
    { id: 3, title: 'Releves 2025 Disponibles', date: '2026-01-10', type: 'info' },
  ];

  const announcements = [
    { id: 1, title: 'Nouveau sistema de paiement en ligne', date: '2026-01-20', contenu: 'Vous pouvez desormais payer vos charges via le portail en ligne...', important: true },
    { id: 2, title: 'Travaux de peinture escalier B', date: '2026-01-15', contenu: 'Les travaux de peinture commencerront...', important: false },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Bienvenue, {userInfo.nom}</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Appartement {userInfo.apartment}</p>
        </div>
        <div className="flex gap-2">
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="px-4 py-2 border rounded-lg bg-white">
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
        </div>
      </div>

      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-xl p-6 text-white">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <p className="text-emerald-100">Total a Payer (Annee)</p>
            <p className="text-3xl font-bold">{formatMontant(userInfo.totalAPayer)}</p>
          </div>
          <div className="h-12 w-px bg-white/30 hidden md:block"></div>
          <div className="text-center">
            <p className="text-emerald-100">Total Paye</p>
            <p className="text-3xl font-bold">{formatMontant(userInfo.totalPaye)}</p>
          </div>
          <div className="h-12 w-px bg-white/30 hidden md:block"></div>
          <div className="text-center">
            <p className="text-emerald-100">Restant</p>
            <p className="text-3xl font-bold">{formatMontant(userInfo.totalAPayer - userInfo.totalPaye)}</p>
          </div>
          <Link to="/mes-paiements" className="px-6 py-3 bg-white text-emerald-700 rounded-lg font-medium hover:bg-emerald-50 transition">
            Payer Maintenant
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Mes Charges</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{formatMontant(userInfo.totalAPayer)}</p>
            </div>
            <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center text-2xl">📄</div>
          </div>
          <p className="text-xs text-slate-400 mt-2">Annee {period}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Paye</p>
              <p className="text-2xl font-bold text-emerald-600">{formatMontant(userInfo.totalPaye)}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center text-2xl">✅</div>
          </div>
          <p className="text-xs text-emerald-600 mt-2">75% acquitte</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Impayes</p>
              <p className="text-2xl font-bold text-red-600">{userInfo.chargesImpayees}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center text-2xl">⚠️</div>
          </div>
          <p className="text-xs text-red-600 mt-2">{formatMontant((userInfo.totalAPayer - userInfo.totalPaye))} du</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Prochaines</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">Fev 2026</p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center text-2xl">📅</div>
          </div>
          <p className="text-xs text-amber-600 mt-2">Echeance: 28 Fev</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Charges en Retard</h2>
            {pendingCharges.length > 0 && (
              <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">{pendingCharges.length}</span>
            )}
          </div>
          <div className="space-y-3">
            {pendingCharges.length === 0 ? (
              <p className="text-slate-500 text-center py-4">Aucune charge en retard</p>
            ) : (
              pendingCharges.map((charge) => (
                <div key={charge.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-medium">{charge.mois}</p>
                    <p className="text-sm text-slate-500">Echeance: {charge.echeance}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-red-600">{formatMontant(charge.montant)}</p>
                    <Link to="/mes-paiements" className="text-xs text-emerald-600 hover:underline">Payer</Link>
                  </div>
                </div>
              ))
            )}
          </div>
          <Link to="/mes-charges" className="block text-center mt-4 text-emerald-600 hover:underline">
            Voir l'historique complet
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Mon Appartement</h2>
          <div className="space-y-3">
            <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <span className="text-slate-500">Numero</span>
              <span className="font-medium">{userInfo.apartment}</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <span className="text-slate-500">Type</span>
              <span className="font-medium">F3</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <span className="text-slate-500">Surface</span>
              <span className="font-medium">85 m²</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <span className="text-slate-500">Etage</span>
              <span className="font-medium">1er</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Historique des Paiements</h2>
          <Link to="/mes-paiements" className="text-emerald-600 text-sm hover:underline">Voir tout</Link>
        </div>
        <div className="h-48">
          <Bar data={paymentHistory} options={chartOptions} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Annonces Recentes</h2>
          <div className="space-y-3">
            {announcements.map((annonce) => (
              <div key={annonce.id} className={`p-3 rounded-lg ${annonce.important ? 'bg-amber-50 border-l-4 border-amber-500' : 'bg-slate-50 dark:bg-slate-700/50'}`}>
                <p className="font-medium">{annonce.title}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{annonce.contenu}</p>
                <p className="text-xs text-slate-400 mt-2">{annonce.date}</p>
              </div>
            ))}
          </div>
          <Link to="/annonces" className="block text-center mt-4 text-emerald-600 hover:underline">
            Voir toutes les annonces
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Evenements a Venir</h2>
          <div className="space-y-3">
            {news.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-slate-500">{item.date}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  item.type === 'important' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {item.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Mes Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/mes-paiements" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">💳</span>
            <span className="text-sm font-medium">Payer Charges</span>
          </Link>
          <Link to="/mes-charges" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">📄</span>
            <span className="text-sm font-medium">Mes Charges</span>
          </Link>
          <Link to="/reclamations" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">⚠️</span>
            <span className="text-sm font-medium">Reclamation</span>
          </Link>
          <Link to="/messages" className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition text-center">
            <span className="text-2xl block mb-2">💬</span>
            <span className="text-sm font-medium">Messages</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OwnerDashboard;
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Swal } from 'sweetalert2';

function Appartements() {
  const [appartements, setAppartements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewApt, setViewApt] = useState(null);
  const [filters, setFilters] = useState({ search: '', etage: '', statut: '' });
  const [formData, setFormData] = useState({ code: '', etage: '', surface: '', type: 'F3', nbPieces: 3 });

  const mockAppartements = [
    { id: 1, code: 'A101', etage: 1, surface: 85, type: 'F3', proprietaire: 'Ahmed Bensaid', email: 'ahmed@email.com', telephone: '0661234567', situation: 'occupy', charges: 3500, paid: 3500, statut: 'ok' },
    { id: 2, code: 'A102', etage: 1, surface: 75, type: 'F2', proprietaire: 'Fatima Zahra', email: 'fatima@email.com', telephone: '0662345678', situation: 'occupy', charges: 2800, paid: 2800, statut: 'ok' },
    { id: 3, code: 'A201', etage: 2, surface: 90, type: 'F4', proprietaire: 'Youssef Amrani', email: 'youssef@email.com', telephone: '0663456789', situation: 'locataire', charges: 3200, paid: 1600, statut: 'partial' },
    { id: 4, code: 'B101', etage: 1, surface: 120, type: 'F5', proprietaire: 'Sara El Amrani', email: 'sara@email.com', telephone: '0664567890', situation: 'occupy', charges: 4200, paid: 4200, statut: 'ok' },
    { id: 5, code: 'B102', etage: 1, surface: 95, type: 'F3', proprietaire: 'Karim Tazi', email: 'karim@email.com', telephone: '0665678901', situation: 'vacant', charges: 3800, paid: 0, statut: 'critical' },
    { id: 6, code: 'B201', etage: 2, surface: 85, type: 'F3', proprietaire: 'Nadia Berrada', email: 'nadia@email.com', telephone: '0666789012', situation: 'occupy', charges: 3500, paid: 3500, statut: 'ok' },
    { id: 7, code: 'C301', etage: 3, surface: 150, type: 'Penthouse', proprietaire: 'Omar Lazizi', email: 'omar@email.com', telephone: '0667890123', situation: 'occupy', charges: 5500, paid: 5500, statut: 'ok' },
    { id: 8, code: 'C302', etage: 3, surface: 70, type: 'F2', proprietaire: 'Hicham Ray', email: 'hicham@email.com', telephone: '0668901234', situation: 'locataire', charges: 2600, paid: 2600, statut: 'ok' },
  ];

  useEffect(() => { setLoading(false); }, []);

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const totalExpected = mockAppartements.reduce((s, a) => s + a.charges, 0);
  const totalPaid = mockAppartements.reduce((s, a) => s + a.paid, 0);
  const activeCount = mockAppartements.filter(a => a.situation !== 'vacant').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Gestion des Appartements</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Inventaire du patrimoine immobilier</p>
        </div>
        <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          + Ajouter
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Appartements</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{mockAppartements.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Taux Occupation</p>
          <p className="text-2xl font-bold text-emerald-600">{Math.round((activeCount / mockAppartements.length) * 100)}%</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Recette Attendue</p>
          <p className="text-2xl font-bold text-amber-600">{formatMontant(totalExpected)}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Recette Encaïssee</p>
          <p className="text-2xl font-bold text-emerald-600">{formatMontant(totalPaid)}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <input type="text" placeholder="Rechercher..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="flex-1 px-4 py-2 border rounded-lg" />
          <select value={filters.etage} onChange={(e) => setFilters({...filters, etage: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Tous etages</option>
            <option value="1">Etage 1</option>
            <option value="2">Etage 2</option>
            <option value="3">Etage 3</option>
          </select>
          <select value={filters.statut} onChange={(e) => setFilters({...filters, statut: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Tous statuts</option>
            <option value="ok">A jour</option>
            <option value="partial">Partiel</option>
            <option value="critical">Critique</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? <div className="col-span-full text-center py-8">Chargement...</div> : mockAppartements.map((apt) => (
            <div key={apt.id} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 transition cursor-pointer" onClick={() => setViewApt(apt)}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-bold text-lg">{apt.code}</p>
                  <p className="text-sm text-slate-500">{apt.surface} m2 - {apt.type}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  apt.statut === 'ok' ? 'bg-emerald-100 text-emerald-700' :
                  apt.statut === 'partial' ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {apt.statut === 'ok' ? 'A jour' : apt.statut === 'partial' ? 'Partiel' : 'Critique'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Proprietaire</span>
                <span className="font-medium">{apt.proprietaire}</span>
              </div>
              <div className="flex justify-between text-sm mt-2 pt-2 border-t border-slate-200">
                <span className="text-slate-500">Charge: {formatMontant(apt.charges)}</span>
                <span className="text-emerald-600 font-medium">{formatMontant(apt.paid)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {viewApt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold">{viewApt.code}</h2>
                <p className="text-slate-500">{viewApt.surface} m2 - {viewApt.type}</p>
              </div>
              <button onClick={() => setViewApt(null)} className="text-slate-400 hover:text-slate-600 dark:text-slate-400 text-2xl">&times;</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Proprietaire</p><p className="font-medium">{viewApt.proprietaire}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Email</p><p className="font-medium">{viewApt.email}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Telephone</p><p className="font-medium">{viewApt.telephone}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Situation</p><p className="font-medium">{viewApt.situation}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Charge Mensuelle</p><p className="font-medium text-emerald-600">{formatMontant(viewApt.charges)}</p></div>
            </div>
            <button onClick={() => setViewApt(null)} className="w-full mt-4 py-2 border rounded hover:bg-slate-100">Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Appartements;
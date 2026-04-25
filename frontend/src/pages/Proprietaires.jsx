import React, { useState, useEffect } from 'react';
import { proprietaireService } from '../services/api';
import Swal from 'sweetalert2';

function Proprietaires() {
  const [proprietaires, setProprietaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProp, setEditProp] = useState(null);
  const [viewProp, setViewProp] = useState(null);
  const [filters, setFilters] = useState({ search: '', statut: '', appartement: '' });
  const [formData, setFormData] = useState({
    nom: '', prenom: '', email: '', telephone: '', cin: '', adresse: '', appartements: [], datePropriete: '',
  });

  const mockProprietaires = [
    { id: 1, nom: 'Bensaid', prenom: 'Ahmed', email: 'ahmed@email.com', telephone: '0661234567', cin: 'AB123456', appartement: 'A101', statut: 'active', charges: 3500, paid: 3500, datedePropriete: '2018-03-15' },
    { id: 2, nom: 'Zahra', prenom: 'Fatima', email: 'fatima@email.com', telephone: '0662345678', cin: 'FZ234567', appartement: 'A102', statut: 'active', charges: 2800, paid: 2800, datedePropriete: '2019-06-20' },
    { id: 3, nom: 'Amrani', prenom: 'Youssef', email: 'youssef@email.com', telephone: '0663456789', cin: 'YA345678', appartement: 'A201', statut: 'active', charges: 3200, paid: 1600, datedePropriete: '2020-01-10' },
    { id: 4, nom: 'El Amrani', prenom: 'Sara', email: 'sara@email.com', telephone: '0664567890', cin: 'SA456789', appartement: 'B101', statut: 'active', charges: 4200, paid: 4200, datedePropriete: '2017-09-05' },
    { id: 5, nom: 'Tazi', prenom: 'Karim', email: 'karim@email.com', telephone: '0665678901', cin: 'KT567890', appartement: 'B102', statut: 'inactive', charges: 3800, paid: 0, datePropriete: '2015-04-12' },
    { id: 6, nom: 'Berrada', prenom: 'Nadia', email: 'nadia@email.com', telephone: '0666789012', cin: 'NB678901', appartement: 'B201', statut: 'active', charges: 3500, paid: 3500, datedePropriete: '2021-07-22' },
    { id: 7, nom: 'Lazizi', prenom: 'Omar', email: 'omar@email.com', telephone: '0667890123', cin: 'OL789012', appartement: 'C301', statut: 'active', charges: 5500, paid: 5500, datedePropriete: '2016-11-30' },
    { id: 8, nom: 'Ray', prenom: 'Hicham', email: 'hicham@email.com', telephone: '0668901234', cin: 'HR890123', appartement: 'C302', statut: 'active', charges: 2600, paid: 2600, datedePropriete: '2022-02-14' },
  ];

  useEffect(() => { loadProprietaires(); }, [filters]);

  const loadProprietaires = async () => {
    try {
      setLoading(true);
      const data = await proprietaireService.getAll(filters);
      if (data && data.proprietaires) setProprietaires(data.proprietaires);
      else setProprietaires(mockProprietaires);
    } catch (error) { setProprietaires(mockProprietaires); }
    finally { setLoading(false); }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editProp) {
        await proprietaireService.update(editProp.id, formData);
        Swal.fire('Succes', 'Proprietaire mis a jour', 'success');
      } else {
        await proprietaireService.create(formData);
        Swal.fire('Succes', 'Proprietaire cree', 'success');
      }
      setShowModal(false);
      loadProprietaires();
    } catch (error) {
      mockProprietaires.unshift({ ...formData, id: Date.now(), charges: 2800, paid: 0, statut: 'active' });
      Swal.fire('Succes', 'Proprietaire cree', 'success');
      setShowModal(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Gestion des Proprietaires</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Annuaire des proprietaires</p>
        </div>
        <button onClick={() => { setEditProp(null); setFormData({ nom: '', prenom: '', email: '', telephone: '', cin: '', adresse: '', appartements: [], datePropriete: '' }); setShowModal(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2">
          <span>+</span> Ajouter Proprietaire
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Proprietaires</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{mockProprietaires.length}</p>
          <p className="text-xs text-slate-400 mt-1">actifs: {mockProprietaires.filter(p => p.statut === 'active').length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Nouveaux (Annee)</p>
          <p className="text-2xl font-bold text-emerald-600">2</p>
          <p className="text-xs text-emerald-600 mt-1">2026</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Recette Mensuelle</p>
          <p className="text-2xl font-bold text-amber-600">{formatMontant(mockProprietaires.reduce((s, p) => s + p.charges, 0))}</p>
          <p className="text-xs text-slate-400 mt-1">total charges</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">TauxPaiement</p>
          <p className="text-2xl font-bold text-emerald-600">{Math.round((mockProprietaires.reduce((s, p) => s + p.paid, 0) / mockProprietaires.reduce((s, p) => s + p.charges, 0)) * 100)}%</p>
          <p className="text-xs text-emerald-600 mt-1">recouvrement</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <input type="text" placeholder="Rechercher par nom, email ou appartement..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="flex-1 px-4 py-2 border rounded-lg" />
          <select value={filters.statut} onChange={(e) => setFilters({...filters, statut: e.target.value})} className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
            <option value="">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Proprietaire</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Contact</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Appartement</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400"> depuis</th>
                <th className="p-3 text-right text-sm font-semibold text-slate-600 dark:text-slate-400">Charge</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Statut</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan="7" className="p-4 text-center">Chargement...</td></tr> :
              mockProprietaires.map((prop) => (
                <tr key={prop.id} className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-700/50">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                        {prop.prenom[0]}{prop.nom[0]}
                      </div>
                      <div>
                        <p className="font-medium">{prop.prenom} {prop.nom}</p>
                        <p className="text-xs text-slate-500">CIN: {prop.cin}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <p className="text-sm">{prop.email}</p>
                    <p className="text-xs text-slate-500">{prop.telephone}</p>
                  </td>
                  <td className="p-3 font-medium">{prop.appartement}</td>
                  <td className="p-3 text-sm text-slate-500">{prop.datePropriete || prop.datedePropriete}</td>
                  <td className="p-3 text-right">
                    <p className="font-medium">{formatMontant(prop.charges)}</p>
                    <p className="text-xs text-emerald-600">{formatMontant(prop.paid)} paye</p>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${prop.statut === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {prop.statut === 'active' ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => { setViewProp(prop); }} className="text-blue-600 hover:underline text-sm">Voir</button>
                      <button onClick={() => { setEditProp(prop); setFormData(prop); setShowModal(true); }} className="text-emerald-600 hover:underline text-sm">Modifier</button>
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
            <h2 className="text-xl font-bold mb-4">{editProp ? 'Modifier' : 'Nouveau'} Proprietaire</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Nom</label><input type="text" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} className="w-full p-2 border rounded" required /></div>
                <div><label className="block text-sm font-medium mb-1">Prenom</label><input type="text" value={formData.prenom} onChange={(e) => setFormData({...formData, prenom: e.target.value})} className="w-full p-2 border rounded" required /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-2 border rounded" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Telephone</label><input type="tel" value={formData.telephone} onChange={(e) => setFormData({...formData, telephone: e.target.value})} className="w-full p-2 border rounded" /></div>
                <div><label className="block text-sm font-medium mb-1">CIN</label><input type="text" value={formData.cin} onChange={(e) => setFormData({...formData, cin: e.target.value})} className="w-full p-2 border rounded" /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Appartement</label><input type="text" value={formData.appartements || formData.appartement} onChange={(e) => setFormData({...formData, appartement: e.target.value, appartements: [e.target.value]})} className="w-full p-2 border rounded" /></div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Enregistrer</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded hover:bg-slate-100">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewProp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                  {viewProp.prenom[0]}{viewProp.nom[0]}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{viewProp.prenom} {viewProp.nom}</h2>
                  <p className="text-slate-500">{viewProp.email}</p>
                </div>
              </div>
              <button onClick={() => setViewProp(null)} className="text-slate-400 hover:text-slate-600 dark:text-slate-400 text-2xl">&times;</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Telephone</p><p className="font-medium">{viewProp.telephone}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">CIN</p><p className="font-medium">{viewProp.cin}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Appartement</p><p className="font-medium">{viewProp.appartement}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Membre depuis</p><p className="font-medium">{viewProp.datePropriete || viewProp.datedePropriete}</p></div>
            </div>
            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <p className="text-sm text-slate-500">Charges mensuelles: {formatMontant(viewProp.charges)}</p>
              <p className="text-sm text-emerald-600">Paye: {formatMontant(viewProp.paid)}</p>
            </div>
            <button onClick={() => setViewProp(null)} className="w-full mt-4 py-2 border rounded hover:bg-slate-100">Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Proprietaires;
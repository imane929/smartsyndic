import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { annonceService } from '../services/api';
import Swal from 'sweetalert2';

function Annonces() {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editAnnonce, setEditAnnonce] = useState(null);
  const [viewAnnonce, setViewAnnonce] = useState(null);
  const [filters, setFilters] = useState({ search: '', statut: '', type: '' });
  const [formData, setFormData] = useState({
    titre: '', contenu: '', type: 'information', priorite: 'normal', dateDebut: '', dateFin: '', piecesJointes: [],
  });

  const types = ['information', 'evenement', 'travaux', 'assemblee', 'secours', 'autre'];
  const mockAnnonces = [
    { id: 1, titre: 'Assemblee Generale - Mars 2026', contenu: 'Nous vous informons que l\'assemblee generale annuelle aura lieu le 15 Mars 2026 a 10h00 a la salle commune.', type: 'assemblee', priorite: 'high', statut: 'active', date: '2026-01-20', auteur: 'Syndic', vues: 45 },
    { id: 2, titre: 'Entretien Jardin - 25 Janvier', contenu: 'Les travaux d\'entretien du jardin commun auront lieu samedi 25 Janvier.Merci de liberer le passage.', type: 'travaux', priorite: 'normal', statut: 'active', date: '2026-01-18', auteur: 'Syndic', vues: 32 },
    { id: 3, titre: 'Relevet Comptable 2025', contenu: 'Les releves comptable de l\'annee 2025 sont disponibles au bureau du syndic.', type: 'information', priorite: 'normal', statut: 'active', date: '2026-01-10', auteur: 'Tresorier', vues: 58 },
    { id: 4, titre: 'Interruption Eau - Batiment B', contenu: 'Une interruption d\'eau est prevue demain de 9h a 12h pour travaux de maintenance.', type: 'travaux', priorite: 'high', statut: 'active', date: '2026-01-22', auteur: 'Syndic', vues: 28 },
    { id: 5, titre: 'Fete de Noel', contenu: 'La fete de Noel des residents aura lieu le 20 Decembre a la salle commune.', type: 'evenement', priorite: 'normal', statut: 'expired', date: '2025-12-01', auteur: 'Comite', vues: 72 },
    { id: 6, titre: 'Nouveau Systeme de Paiement', contenu: 'Vous pouvez desormais payer vos charges directement en ligne via le portail.', type: 'information', priorite: 'normal', statut: 'active', date: '2026-01-15', auteur: 'Syndic', vues: 89 },
  ];

  useEffect(() => { loadAnnonces(); }, [filters]);

  const loadAnnonces = async () => {
    try {
      setLoading(true);
      const data = await annonceService.getAll(filters);
      if (data && data.annonces) setAnnonces(data.annonces);
      else setAnnonces(mockAnnonces);
    } catch (error) { setAnnonces(mockAnnonces); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editAnnonce) {
        await annonceService.update(editAnnonce.id, formData);
        Swal.fire('Succes', 'Annonce mise a jour', 'success');
      } else {
        await annonceService.create(formData);
        Swal.fire('Succes', 'Annonce publiee', 'success');
      }
      setShowModal(false);
      loadAnnonces();
    } catch (error) {
      mockAnnonces.unshift({ ...formData, id: Date.now(), statut: 'active', date: new Date().toISOString().split('T')[0], auteur: 'Syndic', vues: 0 });
      Swal.fire('Succes', 'Annonce publiee', 'success');
      setShowModal(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({ title: 'Supprimer?', text: 'Cette action est irreversible', icon: 'warning', showCancelButton: true, confirmButtonText: 'Oui', cancelButtonText: 'Annuler' });
    if (result.isConfirmed) {
      try { await annonceService.delete(id); }
      catch (error) { setAnnonces(annonces.filter(a => a.id !== id)); }
      Swal.fire('Supprime', 'Annonce supprimee', 'success');
    }
  };

  const getTypeIcon = (type) => {
    const icons = { information: 'ℹ️', evenement: '🎉', travaux: '🔧', assemblee: '👥', secours: '🚨', autre: '📌' };
    return icons[type] || '📌';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Annonces</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Informations et communiques</p>
        </div>
        <button onClick={() => { setEditAnnonce(null); setFormData({ titre: '', contenu: '', type: 'information', priorite: 'normal', dateDebut: '', dateFin: '', piecesJointes: [] }); setShowModal(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2">
          <span>+</span> Nouvelle Annonce
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Annonces</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{mockAnnonces.length}</p>
          <p className="text-xs text-slate-400 mt-1">{mockAnnonces.filter(a => a.statut === 'active').length} actives</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Actives</p>
          <p className="text-2xl font-bold text-emerald-600">{mockAnnonces.filter(a => a.statut === 'active').length}</p>
          <p className="text-xs text-emerald-600 mt-1">{mockAnnonces.reduce((s, a) => s + a.vues, 0)} vues total</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Assemblees</p>
          <p className="text-2xl font-bold text-amber-600">{mockAnnonces.filter(a => a.type === 'assemblee').length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Prioritaires</p>
          <p className="text-2xl font-bold text-red-600">{mockAnnonces.filter(a => a.priorite === 'high').length}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <input type="text" placeholder="Rechercher..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="flex-1 px-4 py-2 border rounded-lg" />
          <select value={filters.type} onChange={(e) => setFilters({...filters, type: e.target.value})} className="px-4 py-2 border rounded-lg">
            <option value="">Tous types</option>
            {types.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={filters.statut} onChange={(e) => setFilters({...filters, statut: e.target.value})} className="px-4 py-2 border rounded-lg">
            <option value="">Tous statuts</option>
            <option value="active">Active</option>
            <option value="expired">Expiree</option>
          </select>
        </div>

        <div className="space-y-4">
          {loading ? <div className="text-center py-8">Chargement...</div> : mockAnnonces.map((annonce) => (
            <div key={annonce.id} className={`p-4 rounded-lg border ${annonce.priorite === 'high' ? 'border-l-4 border-l-4 border-red-500 bg-red-50' : 'border border-slate-200'}`}>
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{getTypeIcon(annonce.type)}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg">{annonce.titre}</h3>
                      {annonce.priorite === 'high' && <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">Urgent</span>}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{annonce.contenu}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span>{annonce.date}</span>
                      <span>Par {annonce.auteur}</span>
                      <span>{annonce.vues} vues</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${annonce.statut === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {annonce.statut === 'active' ? 'Active' : 'Expiree'}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => { setViewAnnonce(annonce); }} className="text-blue-600 hover:underline text-sm">Voir</button>
                    <button onClick={() => { setEditAnnonce(annonce); setFormData(annonce); setShowModal(true); }} className="text-emerald-600 hover:underline text-sm">Modifier</button>
                    <button onClick={() => handleDelete(annonce.id)} className="text-red-600 hover:underline text-sm">Supprimer</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{editAnnonce ? 'Modifier' : 'Nouvelle'} Annonce</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Titre</label><input type="text" value={formData.titre} onChange={(e) => setFormData({...formData, titre: e.target.value})} className="w-full p-2 border rounded" required /></div>
              <div><label className="block text-sm font-medium mb-1">Contenu</label><textarea value={formData.contenu} onChange={(e) => setFormData({...formData, contenu: e.target.value})} className="w-full p-2 border rounded h-24" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Type</label><select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full p-2 border rounded">{types.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Priorite</label><select value={formData.priorite} onChange={(e) => setFormData({...formData, priorite: e.target.value})} className="w-full p-2 border rounded"><option value="normal">Normale</option><option value="high">Haute</option></select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Date de debut</label><input type="date" value={formData.dateDebut} onChange={(e) => setFormData({...formData, dateDebut: e.target.value})} className="w-full p-2 border rounded" /></div>
                <div><label className="block text-sm font-medium mb-1">Date de fin</label><input type="date" value={formData.dateFin} onChange={(e) => setFormData({...formData, dateFin: e.target.value})} className="w-full p-2 border rounded" /></div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Publier</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded hover:bg-slate-100">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewAnnonce && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{getTypeIcon(viewAnnonce.type)}</span>
                <div>
                  <h2 className="text-xl font-bold">{viewAnnonce.titre}</h2>
                  <p className="text-sm text-slate-500">{viewAnnonce.date} - Par {viewAnnonce.auteur}</p>
                </div>
              </div>
              <button onClick={() => setViewAnnonce(null)} className="text-slate-400 hover:text-slate-600 dark:text-slate-400 text-2xl">&times;</button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg mt-4">
              <p className="whitespace-pre-wrap">{viewAnnonce.contenu}</p>
            </div>
            <div className="flex justify-between items-center mt-4">
              <p className="text-sm text-slate-500">{viewAnnonce.vues} vues</p>
              <div className="flex gap-2">
                <button onClick={() => { setViewAnnonce(null); setEditAnnonce(viewAnnonce); setFormData(viewAnnonce); setShowModal(true); }} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Modifier</button>
                <button onClick={() => setViewAnnonce(null)} className="px-4 py-2 border rounded hover:bg-slate-100">Fermer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Annonces;
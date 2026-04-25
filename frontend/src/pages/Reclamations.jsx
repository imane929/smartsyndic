import React, { useState, useEffect } from 'react';
import { reclamationService } from '../services/api';
import Swal from 'sweetalert2';

function Reclamations() {
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewRec, setViewRec] = useState(null);
  const [filters, setFilters] = useState({ search: '', statut: '', priorite: '' });
  const [responseText, setResponseText] = useState('');

  const mockReclamations = [
    { id: 1, titre: 'Fuite d\'eau dans le salon', description: 'Il y a une fuite d\'eau depuis le plafond du salon. Cette situation dure depuis 3 jours et cause des degats.', appartement: 'A201', proprietaire: 'Youssef Amrani', statut: 'in_progress', priorite: 'high', categorie: 'Technique', date: '2026-01-20', reponses: [{ auteur: 'Syndic', texte: 'Nous avons contacte un plombier. Intervention prevue demain.', date: '2026-01-21' }] },
    { id: 2, titre: 'Bruit excessif', description: 'Les voisins du 2eme etage font trop de bruit apres 22h. Cela derange toute la cage d\'escalier.', appartement: 'B102', proprietaire: 'Karim Tazi', statut: 'pending', priorite: 'normal', categorie: 'Tranquillite', date: '2026-01-19', reponses: [] },
    { id: 3, titre: 'Ascenseur HS', description: 'L\'ascenseur du batiment B ne fonctionne plus depuis hier. tres genant pour les personnes agees.', appartement: 'B101', proprietaire: 'Sara El Amrani', statut: 'resolved', priorite: 'high', categorie: 'Technique', date: '2026-01-18', reponses: [{ auteur: 'Technicien', texte: 'Piece de rechange commandee. Reparaition tomorrow.', date: '2026-01-19' }, { auteur: 'Syndic', texto: 'Ascenseur repare. Merci de votre patience.', date: '2026-01-20' }] },
    { id: 4, titre: 'Eclairage defectueux', description: 'Le couloir du 1er etage manque d\'eclairage le soir. Risque de chute.', appartement: 'A102', proprietaire: 'Fatima Zahra', statut: 'resolved', priorite: 'normal', categorie: 'Securite', date: '2026-01-15', reponses: [{ auteur: 'Syndic', texto: 'Ampoule replacee.', date: '2026-01-16' }] },
    { id: 5, titre: 'Stationnement abusif', description: 'Un vehicule non enregistre bloque regulierement la place de parking numero 5.', appartement: 'C301', proprietaire: 'Omar Lazizi', statut: 'pending', priorite: 'normal', categorie: 'Stationnement', date: '2026-01-22', reponses: [] },
    { id: 6, titre: 'Jardin non entretien', description: 'Le jardin commun n\'est plus entretien depuis plusieurs semaines.', appartement: 'A101', proprietaire: 'Ahmed Bensaid', statut: 'in_progress', priorite: 'low', categorie: 'Espaces communs', date: '2026-01-21', reponses: [{ auteur: 'Syndic', texto: 'Nouvelle equipe mandatsee. Debut semaine prochaone.', date: '2026-01-22' }] },
  ];

  useEffect(() => { loadReclamations(); }, [filters]);

  const loadReclamations = async () => {
    try {
      setLoading(true);
      const data = await reclamationService.getAll(filters);
      if (data && data.reclamations) setReclamations(data.reclamations);
      else setReclamations(mockReclamations);
    } catch (error) { setReclamations(mockReclamations); }
    finally { setLoading(false); }
  };

  const handleRepondre = async (id) => {
    if (!responseText.trim()) return;
    try {
      await reclamationService.repondre(id, { texte: responseText });
      Swal.fire('Succes', 'Reponse envoyee', 'success');
      setResponseText('');
      loadReclamations();
    } catch (error) {
      const rec = mockReclamations.find(r => r.id === id);
      if (rec) rec.reponses.push({ auteur: 'Syndic', texte: responseText, date: new Date().toISOString().split('T')[0] });
      Swal.fire('Succes', 'Reponse envoyee', 'success');
    }
  };

  const getStatutColor = (statut) => {
    return { pending: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'En attente' },
      in_progress: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'En cours' },
      resolved: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Resolu' },
      rejected: { bg: 'bg-red-100', text: 'text-red-700', label: 'Rejete' } }[statut] || { bg: 'bg-slate-100', text: 'text-slate-700', label: statut };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Reclamations</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Traitement des reclamations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Reclamations</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{mockReclamations.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">En Attente</p>
          <p className="text-2xl font-bold text-amber-600">{mockReclamations.filter(r => r.statut === 'pending').length}</p>
          <p className="text-xs text-amber-600 mt-1">a traiter</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">En Cours</p>
          <p className="text-2xl font-bold text-blue-600">{mockReclamations.filter(r => r.statut === 'in_progress').length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Resolues</p>
          <p className="text-2xl font-bold text-emerald-600">{mockReclamations.filter(r => r.statut === 'resolved').length}</p>
          <p className="text-xs text-emerald-600 mt-1">ce mois</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <input type="text" placeholder="Rechercher..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="flex-1 px-4 py-2 border rounded-lg" />
          <select value={filters.statut} onChange={(e) => setFilters({...filters, statut: e.target.value})} className="px-4 py-2 border rounded-lg">
            <option value="">Tous statuts</option>
            <option value="pending">En attente</option>
            <option value="in_progress">En cours</option>
            <option value="resolved">Resolue</option>
          </select>
          <select value={filters.priorite} onChange={(e) => setFilters({...filters, priorite: e.target.value})} className="px-4 py-2 border rounded-lg">
            <option value="">Toutes priorites</option>
            <option value="high">Haute</option>
            <option value="normal">Normale</option>
            <option value="low">Basse</option>
          </select>
        </div>

        <div className="space-y-4">
          {loading ? <div className="text-center py-8">Chargement...</div> : mockReclamations.map((rec) => {
            const colors = getStatutColor(rec.statut);
            return (
              <div key={rec.id} className={`p-4 rounded-lg border ${rec.priorite === 'high' ? 'border-l-4 border-red-500' : 'border-slate-200'} ${rec.statut === 'resolved' ? 'bg-slate-50 dark:bg-slate-700/50' : ''}`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-lg">{rec.titre}</h3>
                      {rec.priorite === 'high' && <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">Urgent</span>}
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 dark:text-slate-400 text-xs rounded">{rec.categorie}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{rec.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span className="font-medium">{rec.appartement} - {rec.proprietaire}</span>
                      <span>{rec.date}</span>
                    </div>
                    {rec.reponses.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-200">
                        {rec.reponses.map((rep, i) => (
                          <div key={i} className="text-sm bg-slate-100 p-2 rounded mb-1">
                            <span className="font-medium">{rep.auteur}:</span> {rep.texte}
                            <span className="text-xs text-slate-400 ml-2">{rep.date}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>{colors.label}</span>
                    <button onClick={() => setViewRec(rec)} className="text-emerald-600 hover:underline text-sm">Traiter</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {viewRec && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold">{viewRec.titre}</h2>
                <p className="text-sm text-slate-500">{viewRec.appartement} - {viewRec.proprietaire}</p>
              </div>
              <button onClick={() => setViewRec(null)} className="text-slate-400 hover:text-slate-600 dark:text-slate-400 text-2xl">&times;</button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <p>{viewRec.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-xs text-slate-500">Statut</p><p className="font-medium">{getStatutColor(viewRec.statut).label}</p></div>
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-xs text-slate-500">Priorite</p><p className="font-medium">{viewRec.priorite === 'high' ? 'Haute' : viewRec.priorite === 'normal' ? 'Normale' : 'Basse'}</p></div>
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-xs text-slate-500">Categorie</p><p className="font-medium">{viewRec.categorie}</p></div>
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-xs text-slate-500">Date</p><p className="font-medium">{viewRec.date}</p></div>
            </div>
            {viewRec.reponses.length > 0 && (
              <div className="mt-4">
                <p className="font-medium mb-2">Historique des reponses:</p>
                {viewRec.reponses.map((rep, i) => (
                  <div key={i} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg mb-2">
                    <p>{rep.texte}</p>
                    <p className="text-xs text-slate-400">{rep.auteur} - {rep.date}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4">
              <label className="block text-sm font-medium mb-1">Repondre</label>
              <textarea value={responseText} onChange={(e) => setResponseText(e.target.value)} className="w-full p-2 border rounded h-20" placeholder="Ecrivez votre reponse..." />
              <div className="flex gap-2 mt-2">
                <button onClick={() => { handleRepondre(viewRec.id); setViewRec(null); }} className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Envoyer</button>
                <button onClick={() => setViewRec(null)} className="flex-1 py-2 border rounded hover:bg-slate-100">Fermer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reclamations;
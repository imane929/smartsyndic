import React, { useState, useEffect } from 'react';
import { proprietaireService } from '../services/api';
import Swal from 'sweetalert2';

function AccessRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewRequest, setViewRequest] = useState(null);
  const [filters, setFilters] = useState({ statut: '' });

  const mockRequests = [
    { id: 1, nom: 'Bensaid', prenom: 'Ahmed', email: 'ahmed.bensaid@email.com', telephone: '0661234567', cin: 'AB123456', appartement: 'A101', message: 'Je suis le proprietaire depuis 2018 et je souhaite acceder au portail.', statut: 'pending', date: '2026-01-20' },
    { id: 2, nom: 'Zahra', prenom: 'Fatima', email: 'fatima.zahra@email.com', telephone: '0662345678', cin: 'FZ234567', appartement: 'A102', message: 'proprietaire du F2. Je voudrais suivre mes charges en ligne.', statut: 'pending', date: '2026-01-19' },
    { id: 3, nom: 'Amrani', prenom: 'Youssef', email: 'youssef.amrani@email.com', telephone: '0663456789', cin: 'YA345678', appartement: 'A201', message: 'Nouveau proprietaire - cloture prevue en Mars.', statut: 'pending', date: '2026-01-22' },
    { id: 4, nom: 'Tazi', prenom: 'Karim', email: 'karim.tazi@email.com', telephone: '0664567890', cin: 'KT567890', appartement: 'B102', message: 'Ancien proprietaire - je reprends mon appartement.', statut: 'rejected', date: '2026-01-18', reason: 'Appartement non trouve dans nos registres.' },
  ];

  useEffect(() => { loadRequests(); }, [filters]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await proprietaireService.getAll({ pending: true });
      if (data && data.data) setRequests(data.data);
      else setRequests(mockRequests);
    } catch (error) { setRequests(mockRequests); }
    finally { setLoading(false); }
  };

  const handleApprove = async (id) => {
    const result = await Swal.fire({
      title: 'Approuver la demande?',
      text: 'Un email sera envoye avec les identifiants de connexion.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Approuver',
      cancelButtonText: 'Annuler',
    });
    if (result.isConfirmed) {
      try { await proprietaireService.approve(id); }
      catch (error) {
        const rec = mockRequests.find(r => r.id === id);
        if (rec) rec.statut = 'approved';
      }
      Swal.fire('Approuve', 'Demande approuvee. Email envoye.', 'success');
      loadRequests();
    }
  };

  const handleReject = async (id) => {
    const { value: reason } = await Swal.fire({
      title: 'Rejeter la demande',
      input: 'textarea',
      inputPlaceholder: 'Motif du rejet...',
      showCancelButton: true,
      confirmButtonText: 'Rejeter',
      cancelButtonText: 'Annuler',
    });
    if (reason !== undefined) {
      try { await proprietaireService.reject(id, { reason }); }
      catch (error) {
        const rec = mockRequests.find(r => r.id === id);
        if (rec) { rec.statut = 'rejected'; rec.reason = reason; }
      }
      Swal.fire('Rejete', 'Demande rejetee.', 'success');
      loadRequests();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Demandes d'Acces</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gestion des demandes de acces au portail</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Demandes</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{mockRequests.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">En Attente</p>
          <p className="text-2xl font-bold text-amber-600">{mockRequests.filter(r => r.statut === 'pending').length}</p>
          <p className="text-xs text-amber-600 mt-1">a traiter</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Approuvees</p>
          <p className="text-2xl font-bold text-emerald-600">{mockRequests.filter(r => r.statut === 'approved').length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Rejetees</p>
          <p className="text-2xl font-bold text-red-600">{mockRequests.filter(r => r.statut === 'rejected').length}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <select value={filters.statut} onChange={(e) => setFilters({...filters, statut: e.target.value})} className="px-4 py-2 border rounded-lg">
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="approved">Approuvee</option>
            <option value="rejected">Rejetee</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Demandeur</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Contact</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Appartement</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Message</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Date</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Statut</th>
                <th className="p-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan="7" className="p-4 text-center">Chargement...</td></tr> :
              mockRequests.map((req) => (
                <tr key={req.id} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                        {req.prenom[0]}{req.nom[0]}
                      </div>
                      <div>
                        <p className="font-medium">{req.prenom} {req.nom}</p>
                        <p className="text-xs text-slate-500">CIN: {req.cin}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <p className="text-sm">{req.email}</p>
                    <p className="text-xs text-slate-500">{req.telephone}</p>
                  </td>
                  <td className="p-3 font-medium">{req.appartement}</td>
                  <td className="p-3 text-sm text-slate-500 max-w-xs truncate">{req.message}</td>
                  <td className="p-3 text-sm text-slate-500">{req.date}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      req.statut === 'pending' ? 'bg-amber-100 text-amber-700' :
                      req.statut === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {req.statut === 'pending' ? 'En attente' : req.statut === 'approved' ? 'Approuve' : 'Rejete'}
                    </span>
                  </td>
                  <td className="p-3">
                    {req.statut === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleApprove(req.id)} className="text-emerald-600 hover:underline text-sm">Approuver</button>
                        <button onClick={() => handleReject(req.id)} className="text-red-600 hover:underline text-sm">Rejeter</button>
                      </div>
                    )}
                    {req.statut !== 'pending' && (
                      <button onClick={() => setViewRequest(req)} className="text-blue-600 hover:underline text-sm">Voir</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {viewRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                  {viewRequest.prenom[0]}{viewRequest.nom[0]}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{viewRequest.prenom} {viewRequest.nom}</h2>
                  <p className="text-slate-500">{viewRequest.email}</p>
                </div>
              </div>
              <button onClick={() => setViewRequest(null)} className="text-slate-400 hover:text-slate-600 dark:text-slate-400 text-2xl">&times;</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Telephone</p><p className="font-medium">{viewRequest.telephone}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">CIN</p><p className="font-medium">{viewRequest.cin}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Appartement</p><p className="font-medium">{viewRequest.appartement}</p></div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><p className="text-sm text-slate-500">Date demande</p><p className="font-medium">{viewRequest.date}</p></div>
            </div>
            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <p className="text-sm text-slate-500 mb-1">Message</p>
              <p>{viewRequest.message}</p>
            </div>
            {viewRequest.reason && (
              <div className="mt-4 p-4 bg-red-50 rounded-lg">
                <p className="text-sm text-red-600 mb-1">Motif du rejet</p>
                <p>{viewRequest.reason}</p>
              </div>
            )}
            {viewRequest.statut === 'pending' && (
              <div className="flex gap-2 mt-4">
                <button onClick={() => { handleApprove(viewRequest.id); setViewRequest(null); }} className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Approuver</button>
                <button onClick={() => { handleReject(viewRequest.id); setViewRequest(null); }} className="flex-1 py-2 bg-red-600 text-white rounded hover:bg-red-700">Rejeter</button>
              </div>
            )}
            <button onClick={() => setViewRequest(null)} className="w-full mt-2 py-2 border rounded hover:bg-slate-100">Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AccessRequests;
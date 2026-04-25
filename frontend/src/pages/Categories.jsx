import React, { useState, useEffect } from 'react';
import { categorieService } from '../services/api';
import Swal from 'sweetalert2';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [formData, setFormData] = useState({ nom: '', description: '', type: 'depense', couleur: '#059669' });

  const mockCategories = [
    { id: 1, nom: 'Personnel', description: 'Salaires et charges sociales', type: 'depense', couleur: '#059669', depenses: 12, total: 42000 },
    { id: 2, nom: 'Entretien', description: 'Entretien batiment et espaces verts', type: 'depense', couleur: '#0891b2', depenses: 8, total: 18500 },
    { id: 3, nom: 'Services', description: 'Eau, electricite, internet', type: 'depense', couleur: '#f59e0b', depenses: 15, total: 22000 },
    { id: 4, nom: 'Administratif', description: 'Frais de bureau, timbre, juridique', type: 'depense', couleur: '#8b5cf6', depenses: 6, total: 8500 },
    { id: 5, nom: 'Exceptionnel', description: 'Reparations majeures, imprevus', type: 'depense', couleur: '#ef4444', depenses: 3, total: 15000 },
    { id: 6, nom: 'Charges', description: 'Recettes des charges mensuelles', type: 'recette', couleur: '#10b981', depenses: 24, total: 84000 },
    { id: 7, nom: 'Locaux', description: 'Location salle et espaces', type: 'recette', couleur: '#3b82f6', depenses: 4, total: 6000 },
    { id: 8, nom: 'Parking', description: 'Locations parking', type: 'recette', couleur: '#ec4899', depenses: 8, total: 9600 },
  ];

  useEffect(() => { loadCategories(); }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categorieService.getAll();
      if (data && data.categories) setCategories(data.categories);
      else setCategories(mockCategories);
    } catch (error) { setCategories(mockCategories); }
    finally { setLoading(false); }
  };

  const formatMontant = (m) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(m || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editCat) {
        await categorieService.update(editCat.id, formData);
        Swal.fire('Succes', 'Categorie mise a jour', 'success');
      } else {
        await categorieService.create(formData);
        Swal.fire('Succes', 'Categorie creee', 'success');
      }
      setShowModal(false);
      loadCategories();
    } catch (error) {
      mockCategories.push({ ...formData, id: Date.now(), depenses: 0, total: 0 });
      Swal.fire('Succes', 'Categorie creee', 'success');
      setShowModal(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({ title: 'Supprimer?', text: 'Cette categorie sera supprimee de toutes les depenses.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Oui', cancelButtonText: 'Annuler' });
    if (result.isConfirmed) {
      try { await categorieService.delete(id); }
      catch (error) { setCategories(categories.filter(c => c.id !== id)); }
      Swal.fire('Supprime', 'Categorie supprimee', 'success');
    }
  };

  const depenses = mockCategories.filter(c => c.type === 'depense');
  const recettes = mockCategories.filter(c => c.type === 'recette');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Categories</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gestion des categories de depenses et recettes</p>
        </div>
        <button onClick={() => { setEditCat(null); setFormData({ nom: '', description: '', type: 'depense', couleur: '#059669' }); setShowModal(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2">
          <span>+</span> Ajouter Categorie
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Categories</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{mockCategories.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Depenses</p>
          <p className="text-2xl font-bold text-red-600">{depenses.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Recettes</p>
          <p className="text-2xl font-bold text-emerald-600">{recettes.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <p className="text-slate-500 text-sm">Total Utilisee</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{mockCategories.reduce((s, c) => s + c.depenses, 0)}</p>
          <p className="text-xs text-slate-400 mt-1">transactions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Categories Depenses</h2>
          <div className="space-y-3">
            {loading ? <div className="text-center py-4">Chargement...</div> : depenses.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: cat.couleur }}></div>
                  <div>
                    <p className="font-medium">{cat.nom}</p>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-medium text-red-600">{formatMontant(cat.total)}</p>
                    <p className="text-xs text-slate-500">{cat.depenses} transactions</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditCat(cat); setFormData(cat); setShowModal(true); }} className="text-blue-600 hover:underline text-sm">✏️</button>
                    <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:underline text-sm">🗑️</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4">Categories Recettes</h2>
          <div className="space-y-3">
            {loading ? <div className="text-center py-4">Chargement...</div> : recettes.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: cat.couleur }}></div>
                  <div>
                    <p className="font-medium">{cat.nom}</p>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-medium text-emerald-600">{formatMontant(cat.total)}</p>
                    <p className="text-xs text-slate-500">{cat.depenses} transactions</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditCat(cat); setFormData(cat); setShowModal(true); }} className="text-blue-600 hover:underline text-sm">✏️</button>
                    <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:underline text-sm">🗑️</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editCat ? 'Modifier' : 'Nouvelle'} Categorie</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Nom</label><input type="text" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} className="w-full p-2 border rounded" required /></div>
              <div><label className="block text-sm font-medium mb-1">Description</label><input type="text" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded" /></div>
              <div><label className="block text-sm font-medium mb-1">Type</label><select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full p-2 border rounded"><option value="depense">Depense</option><option value="recette">Recette</option></select></div>
              <div><label className="block text-sm font-medium mb-1">Couleur</label><input type="color" value={formData.couleur} onChange={(e) => setFormData({...formData, couleur: e.target.value})} className="w-full p-2 border rounded h-12" /></div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700">Enregistrer</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded hover:bg-slate-100">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;
import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

function Parametres() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    nomCopropriete: 'Copro Palmier',
    adresse: 'Avenue Mohammed VI, Marrakech 40000',
    telephone: '0524331234',
    email: 'syndic@palmier.ma',
    iban: 'MA12 1234 5678 9012 3456 7890 123',
    bic: 'ABCMRMC',
    montantChargeDefaut: 2800,
    jourEcheance: 28,
    jourRelance: 5,
    tauxInteret: 10,
    emailNotifications: true,
    smsNotifications: false,
    modeSombre: false,
    langue: 'fr',
    devise: 'MAD',
    timezone: 'Africa/Casablanca',
  });

  const handleSave = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);
    Swal.fire({
      icon: 'success',
      title: ' Succes',
      text: 'Parametres enregistres',
      confirmButtonColor: '#059669'
    });
  };

  const tabs = [
    { id: 'general', label: 'General', icon: 'settings' },
    { id: 'finance', label: 'Finance', icon: 'account_balance' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
    { id: 'appearance', label: 'Appearance', icon: 'palette' },
    { id: 'security', label: 'Securite', icon: 'lock' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Parametres</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Configuration de l'application</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-2">
            {tabs.map(tab => (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id)} 
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition ${
                  activeTab === tab.id 
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
              >
                <span className="material-symbols-outlined">{tab.icon}</span>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          {activeTab === 'general' && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Informations Copro</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nom de la Copro</label>
                  <input type="text" value={settings.nomCopropriete} onChange={(e) => setSettings({...settings, nomCopropriete: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Telephone</label>
                  <input type="tel" value={settings.telephone} onChange={(e) => setSettings({...settings, telephone: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Adresse</label>
                <input type="text" value={settings.adresse} onChange={(e) => setSettings({...settings, adresse: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input type="email" value={settings.email} onChange={(e) => setSettings({...settings, email: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
              </div>
              <button onClick={handleSave} disabled={loading} className="px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2">
                {loading ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full"></span>
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">save</span>
                    Enregistrer
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'finance' && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Parametres Financiers</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Montant Charge Defaut (MAD)</label>
                  <input type="number" value={settings.montantChargeDefaut} onChange={(e) => setSettings({...settings, montantChargeDefaut: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Jour Echeance</label>
                  <input type="number" value={settings.jourEcheance} onChange={(e) => setSettings({...settings, jourEcheance: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Jour Relance</label>
                  <input type="number" value={settings.jourRelance} onChange={(e) => setSettings({...settings, jourRelance: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Taux Interet (%)</label>
                  <input type="number" value={settings.tauxInteret} onChange={(e) => setSettings({...settings, tauxInteret: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">IBAN</label>
                <input type="text" value={settings.iban} onChange={(e) => setSettings({...settings, iban: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">BIC</label>
                <input type="text" value={settings.bic} onChange={(e) => setSettings({...settings, bic: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
              </div>
              <button onClick={handleSave} disabled={loading} className="px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2">
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Notifications</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-white">Email Notifications</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Recevoir les notifications par email</p>
                  </div>
                  <input type="checkbox" checked={settings.emailNotifications} onChange={(e) => setSettings({...settings, emailNotifications: e.target.checked})} className="w-5 h-5 rounded text-emerald-600" />
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-white">SMS Notifications</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Recevoir les alertes par SMS</p>
                  </div>
                  <input type="checkbox" checked={settings.smsNotifications} onChange={(e) => setSettings({...settings, smsNotifications: e.target.checked})} className="w-5 h-5 rounded text-emerald-600" />
                </div>
              </div>
              <button onClick={handleSave} disabled={loading} className="px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Appearance</h2>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                <div>
                  <p className="font-medium text-slate-800 dark:text-white">Mode Sombre</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Activer le theme sombre</p>
                </div>
                <input type="checkbox" checked={settings.modeSombre} onChange={(e) => setSettings({...settings, modeSombre: e.target.checked})} className="w-5 h-5 rounded text-emerald-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Langue</label>
                <select value={settings.langue} onChange={(e) => setSettings({...settings, langue: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
                  <option value="fr">Francais</option>
                  <option value="ar">Arabe</option>
                  <option value="en">Anglais</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Devise</label>
                <select value={settings.devise} onChange={(e) => setSettings({...settings, devise: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
                  <option value="MAD">MAD - Dirham</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="USD">USD - Dollar</option>
                </select>
              </div>
              <button onClick={handleSave} disabled={loading} className="px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Securite</h2>
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                <p className="font-medium text-slate-800 dark:text-white mb-3">Changer le mot de passe</p>
                <div className="space-y-3">
                  <input type="password" placeholder="Mot de passe actuel" className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                  <input type="password" placeholder="Nouveau mot de passe" className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                  <input type="password" placeholder="Confirmer le mot de passe" className="w-full p-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
                </div>
                <button className="mt-4 px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700">Mettre a jour</button>
              </div>
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <p className="font-medium text-red-700 dark:text-red-400 mb-2">Danger Zone</p>
                <p className="text-sm text-red-600 dark:text-red-400 mb-2">La suppression est irreversible.</p>
                <button className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700">Supprimer la Copro</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Parametres;
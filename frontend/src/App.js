import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import RequestAccess from './pages/RequestAccess';
import Activate from './pages/Activate';
import AdminDashboard from './pages/AdminDashboard';
import TresorierDashboard from './pages/TresorierDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import Charges from './pages/Charges';
import MesCharges from './pages/MesCharges';
import Depenses from './pages/Depenses';
import Recettes from './pages/Recettes';
import Paiements from './pages/Paiements';
import MesPaiements from './pages/MesPaiements';
import Annonces from './pages/Annonces';
import Reclamations from './pages/Reclamations';
import MesReclamations from './pages/MesReclamations';
import Messages from './pages/Messages';
import Appartements from './pages/Appartements';
import Proprietaires from './pages/Proprietaires';
import Categories from './pages/Categories';
import Parametres from './pages/Parametres';
import Profil from './pages/Profil';
import AccessRequests from './pages/AccessRequests';
import EcoleFinancier from './pages/EtatFinancier';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const DashboardRouter = () => {
  const userRole = localStorage.getItem('userRole');
  
  switch (userRole) {
    case 'admin':
      return <AdminDashboard />;
    case 'tresorier':
      return <TresorierDashboard />;
    case 'proprietaire':
      return <OwnerDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/request-access" element={<RequestAccess />} />
        <Route path="/activate/:token" element={<Activate />} />
        
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          
          <Route path="dashboard" element={<DashboardRouter />} />
          
          <Route path="charges" element={
            <ProtectedRoute allowedRoles={['admin', 'tresorier']}>
              <Charges />
            </ProtectedRoute>
          } />
          
          <Route path="mes-charges" element={
            <ProtectedRoute allowedRoles={['proprietaire']}>
              <MesCharges />
            </ProtectedRoute>
          } />
          
          <Route path="depenses" element={
            <ProtectedRoute allowedRoles={['admin', 'tresorier']}>
              <Depenses />
            </ProtectedRoute>
          } />
          
          <Route path="recettes" element={
            <ProtectedRoute allowedRoles={['admin', 'tresorier']}>
              <Recettes />
            </ProtectedRoute>
          } />
          
          <Route path="historique-paiements" element={
            <ProtectedRoute allowedRoles={['admin', 'tresorier']}>
              <Paiements />
            </ProtectedRoute>
          } />
          
          <Route path="mes-paiements" element={
            <ProtectedRoute allowedRoles={['proprietaire']}>
              <MesPaiements />
            </ProtectedRoute>
          } />
          
          <Route path="annonces" element={<Annonces />} />
          
          <Route path="reclamations" element={
            <ProtectedRoute allowedRoles={['admin', 'tresorier']}>
              <Reclamations />
            </ProtectedRoute>
          } />
          
          <Route path="mes-reclamations" element={
            <ProtectedRoute allowedRoles={['proprietaire']}>
              <MesReclamations />
            </ProtectedRoute>
          } />
          
          <Route path="messages" element={<Messages />} />
          
          <Route path="appartements" element={
            <ProtectedRoute allowedRoles={['admin', 'tresorier']}>
              <Appartements />
            </ProtectedRoute>
          } />
          
          <Route path="proprietaires" element={
            <ProtectedRoute allowedRoles={['admin', 'tresorier']}>
              <Proprietaires />
            </ProtectedRoute>
          } />
          
          <Route path="categories" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Categories />
            </ProtectedRoute>
          } />
          
          <Route path="parametres" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Parametres />
            </ProtectedRoute>
          } />
          
          <Route path="access-requests" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AccessRequests />
            </ProtectedRoute>
          } />
          
          <Route path="etat-financier" element={
            <ProtectedRoute allowedRoles={['admin', 'tresorier']}>
              <EcoleFinancier />
            </ProtectedRoute>
          } />
          
          <Route path="profil" element={<Profil />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
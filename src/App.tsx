import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { VIPProvider } from './contexts/VIPContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Search } from './pages/Search';
import { VehicleDetails } from './pages/VehicleDetails';
import { CompanyDetails } from './pages/CompanyDetails';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { Favorites } from './pages/Favorites';
import { Contacts } from './pages/Contacts';
import { AdminPanel } from './pages/AdminPanel';
import { CreateVehicle } from './pages/CreateVehicle';
import { EditVehicle } from './pages/EditVehicle';
import VehicleManagement from './pages/VehicleManagement';
import UserVehicleManagement from './pages/UserVehicleManagement';
import SponsorManagement from './pages/SponsorManagement';
import ReportDetailsPage from './pages/ReportDetailsPage';
import { Lands } from './pages/Lands';
import { LandDetail } from './pages/LandDetail';
import { CreateLand } from './pages/CreateLand';
import LandManagement from './pages/LandManagement';
import { EditLand } from './pages/EditLand';
import { RealEstates } from './pages/RealEstates';
import { RealEstateDetail } from './pages/RealEstateDetail';
import { CreateRealEstate } from './pages/CreateRealEstate';
import { EditRealEstate } from './pages/EditRealEstate';
import PropertyManagement from './pages/PropertyManagement';
import { AdminModeration } from './pages/AdminModeration';
import { VIPManagement } from './pages/VIPManagement';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <VIPProvider>
        <Layout>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/vehicles/:id" element={<VehicleDetails />} />
          <Route path="/company/:id" element={<CompanyDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Rotas protegidas */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/favorites" element={
            <ProtectedRoute>
              <Favorites />
            </ProtectedRoute>
          } />
          <Route path="/contacts" element={
            <ProtectedRoute>
              <Contacts />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminPanel />
            </ProtectedRoute>
          } />
          <Route path="/vehicles/create" element={
            <ProtectedRoute>
              <CreateVehicle />
            </ProtectedRoute>
          } />
          <Route path="/vehicles/:id/edit" element={
            <ProtectedRoute>
              <EditVehicle />
            </ProtectedRoute>
          } />
          <Route path="/vehicles" element={
            <ProtectedRoute>
              <VehicleManagement />
            </ProtectedRoute>
          } />
          <Route path="/user-vehicles" element={
            <ProtectedRoute>
              <UserVehicleManagement />
            </ProtectedRoute>
          } />
          <Route path="/sponsors" element={
            <ProtectedRoute>
              <SponsorManagement />
            </ProtectedRoute>
          } />
          <Route path="/reports/:id" element={
            <ProtectedRoute>
              <ReportDetailsPage />
            </ProtectedRoute>
          } />
          
          {/* Rotas para Terrenos */}
          <Route path="/lands" element={<Lands />} />
          <Route path="/lands/:id" element={<LandDetail />} />
          <Route path="/lands/create" element={
            <ProtectedRoute>
              <CreateLand />
            </ProtectedRoute>
          } />
          <Route path="/lands/management" element={
            <ProtectedRoute>
              <LandManagement />
            </ProtectedRoute>
          } />
          <Route path="/lands/:id/edit" element={
            <ProtectedRoute>
              <EditLand />
            </ProtectedRoute>
          } />
          
          {/* Rotas para Imóveis */}
          <Route path="/real-estates" element={<RealEstates />} />
          <Route path="/real-estates/:id" element={<RealEstateDetail />} />
          <Route path="/real-estates/create" element={
            <ProtectedRoute>
              <CreateRealEstate />
            </ProtectedRoute>
          } />
          <Route path="/properties/management" element={
            <ProtectedRoute>
              <PropertyManagement />
            </ProtectedRoute>
          } />
          <Route path="/properties/:id/edit" element={
            <ProtectedRoute>
              <EditRealEstate />
            </ProtectedRoute>
          } />
          
          {/* Rota de Moderação Admin */}
          <Route path="/admin/moderation" element={
            <ProtectedRoute>
              <AdminModeration />
            </ProtectedRoute>
          } />
          
          {/* Rota de Gestão VIP */}
          <Route path="/vip-management" element={
            <ProtectedRoute>
              <VIPManagement />
            </ProtectedRoute>
          } />
        </Routes>
      </Layout>
      </VIPProvider>
    </AuthProvider>
  );
}

export default App;

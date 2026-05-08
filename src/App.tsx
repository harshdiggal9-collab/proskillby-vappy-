/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Work from './pages/Work';
import ClientsPage from './pages/ClientsPage';
import GlobalEffects from './components/GlobalEffects';

export default function App() {
  return (
    <BrowserRouter>
      <GlobalEffects />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/login" element={<Login />} />
        <Route path="/work" element={<Work />} />
        <Route path="/clients" element={<ClientsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

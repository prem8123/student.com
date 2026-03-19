/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { AddStudent } from './pages/AddStudent';
import { AddMarks } from './pages/AddMarks';
import { ViewResult } from './pages/ViewResult';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/add-student" element={<AddStudent />} />
          <Route path="/add-marks" element={<AddMarks />} />
          <Route path="/view-result" element={<ViewResult />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

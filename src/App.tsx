import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { RequireAccount } from './components/RequireAccount';
import { Campaign } from './screens/Campaign';
import { Dashboards } from './screens/Dashboards';
import { DictateWork } from './screens/DictateWork';
import { Documents } from './screens/Documents';
import { FamilyShare } from './screens/FamilyShare';
import { Farm } from './screens/Farm';
import { FarmForm } from './screens/FarmForm';
import { FarmWorks } from './screens/FarmWorks';
import { ForgotPassword } from './screens/ForgotPassword';
import { Login } from './screens/Login';
import { MapLayers } from './screens/MapLayers';
import { Members } from './screens/Members';
import { MyFarms } from './screens/MyFarms';
import { NewPassword } from './screens/NewPassword';
import { ParcelForm } from './screens/ParcelForm';
import { Profitability } from './screens/Profitability';
import { RegisterWork } from './screens/RegisterWork';
import { ScaleTicket } from './screens/ScaleTicket';
import { Settings } from './screens/Settings';
import { SignUp } from './screens/SignUp';
import { Supplies } from './screens/Supplies';
import { Tree } from './screens/Tree';
import { Trees } from './screens/Trees';
import { Welcome } from './screens/Welcome';
import { WorkReports } from './screens/WorkReports';

export function App() {
  return (
    <Routes>
      {/* Account, outside the app */}
      <Route element={<RequireAccount guest />}>
        <Route index element={<Login />} />
        <Route path="registro" element={<SignUp />} />
        <Route path="unirse" element={<SignUp />} />
        <Route path="recuperar" element={<ForgotPassword />} />
      </Route>
      <Route path="nueva-contrasena" element={<NewPassword />} />
      <Route path="bienvenida" element={<Welcome />} />
      <Route element={<RequireAccount />}>
        <Route element={<AppLayout />}>
          {/* Mapa */}
          <Route path="fincas" element={<MyFarms />} />
          <Route path="fincas/nueva" element={<FarmForm />} />
          <Route path="fincas/:farmId" element={<Farm />} />
          <Route path="fincas/:farmId/editar" element={<FarmForm />} />
          <Route path="fincas/:farmId/parcelas/nueva" element={<ParcelForm />} />
          <Route path="fincas/:farmId/parcelas/:parcelId" element={<ParcelForm />} />
          <Route path="fincas/:farmId/mapa" element={<MapLayers />} />
          <Route path="fincas/:farmId/olivos" element={<Trees />} />
          <Route path="fincas/:farmId/olivos/:treeId" element={<Tree />} />
          <Route path="fincas/:farmId/labores" element={<FarmWorks />} />
          {/* Campaña */}
          <Route path="campana" element={<Campaign />} />
          <Route path="campana/labor" element={<RegisterWork />} />
          <Route path="campana/dictar" element={<DictateWork />} />
          <Route path="campana/vale" element={<ScaleTicket />} />
          <Route path="campana/partes" element={<WorkReports />} />
          <Route path="campana/insumos" element={<Supplies />} />
          {/* Dashboards */}
          <Route path="dashboards" element={<Dashboards />} />
          <Route path="dashboards/rentabilidad" element={<Profitability />} />
          <Route path="dashboards/reparto" element={<FamilyShare />} />
          {/* Ajustes */}
          <Route path="ajustes" element={<Settings />} />
          <Route path="ajustes/documentos" element={<Documents />} />
          <Route path="ajustes/miembros" element={<Members />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import SkillPage from './pages/SkillPage';
import CounterPage from './pages/CounterPage';
import CustomerPage from './pages/CustomerPage';
import AgentPage from './pages/AgentPage';
import AgentDetailPage from './pages/AgentDetailPage';
import ServiceRequestPage from './pages/ServiceRequestPage';
import ServiceRequestFormPage from './pages/ServiceRequestFormPage';
import ServiceRequestDetailPage from './pages/ServiceRequestDetailPage';
import CustomerHistoryPage from './pages/CustomerHistoryPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/customers" element={<CustomerPage />} />
          <Route path="/customers/:customerCode/service-notes" element={<CustomerHistoryPage />} />
          <Route path="/agents" element={<AgentPage />} />
          <Route path="/agents/:id" element={<AgentDetailPage />} />
          <Route path="/skills" element={<SkillPage />} />
          <Route path="/counters" element={<CounterPage />} />
          <Route path="/service-requests" element={<ServiceRequestPage />} />
          <Route path="/service-requests/new" element={<ServiceRequestFormPage />} />
          <Route path="/service-requests/:id" element={<ServiceRequestDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

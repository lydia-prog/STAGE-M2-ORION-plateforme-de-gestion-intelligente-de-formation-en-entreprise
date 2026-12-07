import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

// Layouts et Authentification
import Home from "./pages/Home";
import Login from "./pages/Login";
import VerifyOtp from "./pages/VerifyOtp";
import ForgotPassword from "./pages/ForgotPassword";
import MainLayout from "./components/layout/MainLayout";
import HrLayout from "./pages/RH/HrLayout"; // Import du Layout RH avec la Navbar horizontale

// Espace Apprenant (Pages)
import DashboardApprenant from "./pages/apprenant/DashboardApprenant";
import CourseCatalog from "./pages/apprenant/CourseCatalog";
import CourseDetail from "./pages/apprenant/CourseDetail";
import DemandesInscription from "./pages/apprenant/DemandesInscription";
import Evaluations from "./pages/apprenant/Evaluations";
import PasserEvaluation from "./pages/apprenant/PasserEvaluation";
import Certifications from "./pages/apprenant/Certifications";
import ProfileCompetences from "./pages/apprenant/ProfileCompetences";
import BoiteMail from "./pages/apprenant/BoiteMail";

// Espace Admin (Pages)
import DashboardAdmin from "./pages/admin/AdminDashboard";
import UsersPage from "./pages/admin/UserListPage";
import FormationListPage from "./pages/admin/FormationListPage";
import FormationFormPage from "./pages/admin/FormationFormPage";
import EvaluationsAdminPage from "./pages/admin/EvaluationListPage";
import EvaluationFormPage from "./pages/admin/EvaluationFormPage";
import EvaluationEditPage from "./pages/admin/EvaluationEditPage";
import CertificationsAdminPage from "./pages/admin/CertificationListPage";
import AssignmentListPage from "./pages/admin/AssignmentListPage";

// Espace RH (Pages)
import { HrDashboardPage } from "./pages/RH/HrDashboardPage";
import { EmployeesPage } from "./pages/RH/EmployeesPage";
import { AssignmentsPage } from "./pages/RH/AssignmentsPage";
import { EvaluationsPage as HrEvaluationsPage } from "./pages/RH/EvaluationsPage";
import { CertificationsPage as HrCertificationsPage } from "./pages/RH/CertificationsPage";
import { ReportsPage } from "./pages/RH/ReportsPage";

function App() {
  return (
    <BrowserRouter>
      {/* 🔔 Toaster global — persiste entre les navigations */}
      <Toaster
        position="top-right"
        richColors
        closeButton
        expand
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '12px',
            fontSize: '14px',
          },
        }}
      />

      <Routes>
        {/* Page d'accueil, Connexion, Vérification par e-mail et Mot de passe oublié */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verification" element={<VerifyOtp />} />
        <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />

        {/* Espace Apprenant (protégé par le MainLayout) */}
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardApprenant />} />
          <Route path="/catalog" element={<CourseCatalog />} />
          <Route path="/course/:id" element={<CourseDetail />} />
          <Route path="/demandes-inscription" element={<DemandesInscription />} />
          <Route path="/evaluations" element={<Evaluations />} />
          <Route path="/evaluations/:id/passer" element={<PasserEvaluation />} />
          <Route path="/certifications" element={<Certifications />} />
          <Route path="/boite-mail" element={<BoiteMail />} />
          <Route path="/profile" element={<ProfileCompetences />} />
        </Route>

        {/* Espace Admin */}
        <Route path="/admin" element={<DashboardAdmin />} />
        <Route path="/admin/users" element={<UsersPage />} />
        <Route path="/admin/formations" element={<FormationListPage />} />
        <Route path="/admin/formations/nouvelle" element={<FormationFormPage />} />
        <Route path="/admin/formations/:id" element={<FormationFormPage />} />
        <Route path="/admin/affectations" element={<AssignmentListPage />} />
        <Route path="/admin/evaluations" element={<EvaluationsAdminPage />} />
        <Route path="/admin/evaluations/nouvelle" element={<EvaluationFormPage />} />
        <Route path="/admin/evaluations/:id" element={<EvaluationEditPage />} />
        <Route path="/admin/certifications" element={<CertificationsAdminPage />} />

        {/* Espace RH (Protégé par le HrLayout incluant la Navbar horizontale) */}
        <Route path="/hr" element={<HrLayout />}>
          <Route index element={<HrDashboardPage />} />
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="assignments" element={<AssignmentsPage />} />
          <Route path="evaluations" element={<HrEvaluationsPage />} />
          <Route path="certifications" element={<HrCertificationsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="mail" element={<BoiteMail espace="rh" />} />
        </Route>
        <Route path="/RH/dashboard" element={<Navigate to="/hr" replace />} />

        {/* Route par défaut (Catch-all) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
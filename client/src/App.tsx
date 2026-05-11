import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AccessibilityProvider } from "./contexts/AccessibilityContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NewRequest from "./pages/NewRequest";
import MyRequests from "./pages/MyRequests";
import RequestDetail from "./pages/RequestDetail";
import TeamRequests from "./pages/TeamRequests";
import TeamRequestDetail from "./pages/TeamRequestDetail";
import Reports from "./pages/Reports";
import EmailConfig from "./pages/EmailConfig";
import Templates from "./pages/Templates";
import ManageUsers from "./pages/ManageUsers";
import ManageDepartments from "./pages/ManageDepartments";
import Profile from "./pages/Profile";
import MassMessages from "./pages/MassMessages";
import Calendar from "./pages/Calendar";
import Kanban from "./pages/Kanban";
import ManageQuestions from "./pages/ManageQuestions";
import Accessibility from "./pages/Accessibility";
import Search from "./pages/Search";
import DepartmentDashboard from "./pages/DepartmentDashboard";
import CompleteProfile from "./pages/CompleteProfile";
import { trpc } from "./lib/trpc";
import { useEffect } from "react";

// Rotas que não exigem perfil completo (públicas ou de autenticação)
const PUBLIC_ROUTES = [
  "/login",
  "/cadastro",
  "/verificar-email",
  "/completar-perfil",
  "/esqueci-senha",
  "/redefinir-senha",
];

/**
 * Guard global: redireciona usuários com role="user" e profileCompleted=0
 * para /completar-perfil antes de qualquer outra rota protegida.
 */
function ProfileCompletionGuard() {
  const [location, navigate] = useLocation();
  const { data: meData, isLoading } = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (isLoading) return;
    if (!meData) return; // não logado — outras guards tratam isso
    const u = meData as any;
    // Apenas solicitantes (role=user) precisam completar o perfil
    if (u.role !== "user") return;

    // Se já completou o perfil, não redirecionar
    // Verificação robusta para aceitar 1 (número), "1" (string) ou true (boolean)
    const isComplete = Number(u.profileCompleted) === 1 || u.profileCompleted === true;
    if (isComplete) return;

    // Se já está em rota pública/auth, não redirecionar
    if (PUBLIC_ROUTES.some((r) => location.startsWith(r))) return;
    // Redirecionar para completar perfil
    navigate("/completar-perfil");
  }, [meData, isLoading, location, navigate]);

  return null;
}

function Router() {
  return (
    <>
      <ProfileCompletionGuard />
      <Switch>
        {/* Rotas públicas de autenticação */}
        <Route path="/login" component={Login} />
        <Route path="/cadastro" component={Register} />
        <Route path="/verificar-email" component={VerifyEmail} />
        <Route path="/completar-perfil" component={CompleteProfile} />
        <Route path="/esqueci-senha" component={ForgotPassword} />
        <Route path="/redefinir-senha" component={ResetPassword} />

        <Route path="/" component={Home} />

        {/* Rotas para usuários */}
        <Route path="/perfil" component={Profile} />
        <Route path="/preferencias" component={Accessibility} />
        <Route path="/busca" component={Search} />
        <Route path="/nova-solicitacao" component={NewRequest} />
        <Route path="/minhas-solicitacoes" component={MyRequests} />
        <Route path="/solicitacao/:id" component={RequestDetail} />

        {/* Rotas para equipe */}
        <Route path="/equipe/solicitacoes" component={TeamRequests} />
        <Route path="/equipe/solicitacao/:id" component={TeamRequestDetail} />
        <Route path="/equipe/calendario" component={Calendar} />
        <Route path="/equipe/kanban" component={Kanban} />
        <Route path="/equipe/perguntas" component={ManageQuestions} />
        <Route path="/equipe/relatorios" component={Reports} />
        <Route path="/equipe/departamentos" component={DepartmentDashboard} />
        <Route path="/equipe/configuracoes" component={EmailConfig} />
        <Route path="/equipe/templates" component={Templates} />

        {/* Rotas para admin */}
        <Route path="/admin/usuarios" component={ManageUsers} />
        <Route path="/admin/departamentos" component={ManageDepartments} />
        <Route path="/admin/mensagens" component={MassMessages} />

        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <AccessibilityProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AccessibilityProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

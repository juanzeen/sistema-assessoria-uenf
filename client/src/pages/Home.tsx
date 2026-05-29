import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { FileText, BarChart3, Mail, Users, Clock, CheckCircle, UserCircle, Calendar as CalendarIcon, LayoutGrid, HelpCircle, BookOpen, Hotel, Settings } from "lucide-react";
import { useLocation } from "wouter";
import { NotificationBell } from "@/components/NotificationBell";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const isTeamMember = user && (user.role === 'team' || user.role === 'admin');
  const isAdmin = user && user.role === 'admin'

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-green-600">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center text-white mb-12">
            <h1 className="text-5xl font-bold mb-4">
              Sistema de Solicitações
            </h1>
            <h2 className="text-2xl mb-6">
              Assessoria de Comunicação - UENF
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Gerencie solicitações de serviços de comunicação de forma eficiente e organizada
            </p>
            <Button
              size="lg"
              className="bg-white text-blue-700 hover:bg-blue-50 text-lg px-8 py-6"
              onClick={() => window.location.href = "/login"}
            >
              Entrar no Sistema
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <FileText className="h-12 w-12 mb-4 text-blue-200" />
                <CardTitle>Solicitações Online</CardTitle>
                <CardDescription className="text-blue-100">
                  Crie e acompanhe solicitações de serviços de comunicação de qualquer lugar
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <Mail className="h-12 w-12 mb-4 text-blue-200" />
                <CardTitle>Notificações por E-mail</CardTitle>
                <CardDescription className="text-blue-100">
                  Receba atualizações automáticas sobre o andamento das suas solicitações
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <BarChart3 className="h-12 w-12 mb-4 text-blue-200" />
                <CardTitle>Relatórios e Estatísticas</CardTitle>
                <CardDescription className="text-blue-100">
                  Acompanhe métricas e indicadores de desempenho da assessoria
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="max-w-4xl mx-auto mt-16 bg-white/10 backdrop-blur-sm border-white/20 rounded-lg p-8 text-white">
            <h3 className="text-2xl font-bold mb-6">Serviços Disponíveis</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Cobertura Jornalística</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Cobertura Fotográfica</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Gravação Audiovisual</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Planejamento Estratégico</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Criação de Identidade Visual</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Divulgação em Redes Sociais</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Produção de Vídeos</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Publicação no Site</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Divulgação de Serviços</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-300 mt-1 flex-shrink-0" />
                <span>Divulgação de Eventos</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Usuário autenticado
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Bem-vindo, {user?.name || user?.email}!
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              {isTeamMember
                ? "Gerencie as solicitações da Assessoria de Comunicação"
                : "Solicite serviços da Assessoria de Comunicação da UENF"}
            </p>
          </div>

          {/* Link para perfil do usuário e notificações */}
          <div className="mb-6 flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setLocation("/perfil")}
              className="flex items-center gap-2"
            >
              <UserCircle className="h-5 w-5" />
              Meu Perfil
            </Button>
            <NotificationBell />
          </div>

          {isTeamMember ? (
            // Dashboard para equipe
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/equipe/solicitacoes")}
              >
                <CardHeader>
                  <FileText className="h-12 w-12 text-blue-500 mb-4" />
                  <CardTitle>Solicitações</CardTitle>
                  <CardDescription>
                    Visualize e gerencie todas as solicitações recebidas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">Acessar</Button>
                </CardContent>
              </Card>

              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/equipe/calendario")}
              >
                <CardHeader>
                  <CalendarIcon className="h-12 w-12 text-indigo-500 mb-4" />
                  <CardTitle>Calendário</CardTitle>
                  <CardDescription>
                    Visualize prazos e deadlines de forma gráfica
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">Acessar</Button>
                </CardContent>
              </Card>

              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/equipe/kanban")}
              >
                <CardHeader>
                  <LayoutGrid className="h-12 w-12 text-purple-500 mb-4" />
                  <CardTitle>Quadro Kanban</CardTitle>
                  <CardDescription>
                    Gerencie solicitações com drag-and-drop por status
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">Acessar</Button>
                </CardContent>
              </Card>

              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/equipe/relatorios")}
              >
                <CardHeader>
                  <BarChart3 className="h-12 w-12 text-green-500 mb-4" />
                  <CardTitle>Relatórios</CardTitle>
                  <CardDescription>
                    Visualize estatísticas e indicadores de desempenho
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">Acessar</Button>
                </CardContent>
              </Card>

              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/equipe/templates")}
              >
                <CardHeader>
                  <Mail className="h-12 w-12 text-purple-500 mb-4" />
                  <CardTitle>Templates</CardTitle>
                  <CardDescription>
                    Gerencie templates de e-mail para comunicação rápida
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">Acessar</Button>
                </CardContent>
              </Card>

              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/equipe/configuracoes")}
              >
                <CardHeader>
                  <Settings className="h-12 w-12 text-orange-500 mb-4" />
                  <CardTitle>Configurações</CardTitle>
                  <CardDescription>
                    Configure e-mails por especialidade de serviço
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">Acessar</Button>
                </CardContent>
              </Card>

              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/equipe/perguntas")}
              >
                <CardHeader>
                  <HelpCircle className="h-12 w-12 text-pink-500 mb-4" />
                  <CardTitle>Perguntas Customizadas</CardTitle>
                  <CardDescription>
                    Configure perguntas específicas para cada tipo de serviço
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">Acessar</Button>
                </CardContent>
              </Card>
              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/equipe/departamentos")}
              >
                <CardHeader>
                  <Hotel className="h-12 w-12 text-blue-500 mb-4" />
                  <CardTitle>Dashboard Departamentos</CardTitle>
                  <CardDescription>
                    Dashboard específico por departamento
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">Acessar</Button>
                </CardContent>
              </Card>

              {/* Cards exclusivos para Admin */}
              {user.role === "admin" && (
                <>
                  <Card
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setLocation("/admin/usuarios")}
                  >
                    <CardHeader>
                      <Users className="h-12 w-12 text-red-500 mb-4" />
                      <CardTitle>Gestão de Usuários</CardTitle>
                      <CardDescription>
                        Gerencie permissões e promova membros de equipe
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full">Acessar</Button>
                    </CardContent>
                  </Card>

                  <Card
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setLocation("/admin/mensagens")}
                  >
                    <CardHeader>
                      <Mail className="h-12 w-12 text-purple-500 mb-4" />
                      <CardTitle>Mensagens em Massa</CardTitle>
                      <CardDescription>
                        Envie comunicações para diferentes grupos de usuários
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full">Acessar</Button>
                    </CardContent>
                  </Card>
                  <Card
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setLocation("/admin/departamentos")}
                  >
                    <CardHeader>
                      <Hotel className="h-12 w-12 text-green-500 mb-4" />
                      <CardTitle>Gestão de Departamentos</CardTitle>
                      <CardDescription>
                        Gerencie e crie novos departamentos
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full">Acessar</Button>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          ) : (
            // Dashboard para usuários
            <div className="grid md:grid-cols-2 gap-6">
              {/* Botão de Regras e Prazos em destaque */}
              <div className="md:col-span-2">
                <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-5 pb-5">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <BookOpen className="h-10 w-10 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-amber-900 dark:text-amber-200 text-base">
                            Antes de solicitar, leia as regras e prazos!
                          </p>
                          <p className="text-sm text-amber-700 dark:text-amber-300">
                            Conheça os prazos mínimos e as regras para cada tipo de serviço da ASCOM.
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="bg-amber-600 hover:bg-amber-700 text-white border-amber-600 hover:border-amber-700 flex-shrink-0 gap-2"
                        onClick={() => window.open('https://d2xsxph8kpxj0f.cloudfront.net/310519663150628663/GcBRsyUAmQAnd4Y93qK9Fn/regras-prazos-ascom-uenf_b4fff0a6.pdf', '_blank')}
                      >
                        <BookOpen className="h-4 w-4" />
                        Regras e Prazos para Solicitar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/nova-solicitacao")}
              >
                <CardHeader>
                  <FileText className="h-16 w-16 text-blue-500 mb-4" />
                  <CardTitle className="text-2xl flex items-center justify-between">
                    Nova Solicitação
                    <kbd className="inline-flex h-6 select-none items-center gap-1 rounded border bg-muted px-2 font-mono text-xs font-medium text-muted-foreground">
                      Alt+N
                    </kbd>
                  </CardTitle>
                  <CardDescription className="text-base">
                    Crie uma nova solicitação de serviço da Assessoria de Comunicação
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button size="lg" className="w-full">Criar Solicitação</Button>
                </CardContent>
              </Card>

              <Card
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation("/minhas-solicitacoes")}
              >
                <CardHeader>
                  <Clock className="h-16 w-16 text-green-500 mb-4" />
                  <CardTitle className="text-2xl">Minhas Solicitações</CardTitle>
                  <CardDescription className="text-base">
                    Acompanhe o status e histórico das suas solicitações
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button size="lg" variant="outline" className="w-full">Visualizar</Button>
                </CardContent>
              </Card>
            </div>
          )}

          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6" />
                Sobre o Sistema
              </CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none">
              <p>
                Este sistema foi desenvolvido para facilitar a comunicação entre os servidores,
                funcionários e colaboradores da UENF e a Assessoria de Comunicação. Através dele,
                você pode solicitar diversos serviços de comunicação e acompanhar o andamento de
                cada solicitação em tempo real.
              </p>
              <p>
                Todas as solicitações são registradas e encaminhadas automaticamente por e-mail
                para os especialistas responsáveis. Você receberá notificações sobre cada etapa
                do atendimento, garantindo total transparência no processo.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

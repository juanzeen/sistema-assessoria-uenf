import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { SERVICE_TYPES } from "@shared/serviceTypes";
import { Loader2, Mail, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function EmailConfig() {
  const { user } = useAuth();
  const { data: configs, isLoading, refetch } = trpc.emailConfig.list.useQuery();
  const [emailData, setEmailData] = useState<Record<string, string>>({});

  const upsertMutation = trpc.emailConfig.upsert.useMutation({
    onSuccess: () => {
      toast.success("Configuração salva com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao salvar configuração");
    },
  });

  useEffect(() => {
    if (configs) {
      const data: Record<string, string> = {};
      configs.forEach(config => {
        data[config.serviceType] = config.email;
      });
      setEmailData(data);
    }
  }, [configs]);

  const handleSave = (serviceType: string) => {
    const email = emailData[serviceType];
    if (!email || !email.includes('@')) {
      toast.error("Por favor, insira um e-mail válido");
      return;
    }

    upsertMutation.mutate({
      serviceType: serviceType as any,
      email,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
      <Header />
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }
  if (!user || (user.role !== 'team' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
      <Header />
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>
              Esta área é restrita aos membros da equipe da Assessoria de Comunicação.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Configurações de E-mail
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Configure os e-mails que receberão notificações para cada tipo de serviço
            </p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Informações Importantes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <p>• Quando uma nova solicitação é criada, um e-mail é enviado automaticamente para o endereço configurado</p>
              <p>• Todas as solicitações também são enviadas para: <strong>assessoria@uenf.br</strong></p>
              <p>• Configure um e-mail para cada especialidade para distribuir melhor as solicitações</p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {SERVICE_TYPES.map((service) => (
              <Card key={service.value}>
                <CardHeader>
                  <CardTitle className="text-lg">{service.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Label htmlFor={`email-${service.value}`}>E-mail do Especialista</Label>
                      <Input
                        id={`email-${service.value}`}
                        type="email"
                        placeholder="exemplo@uenf.br"
                        value={emailData[service.value] || ''}
                        onChange={(e) => setEmailData({
                          ...emailData,
                          [service.value]: e.target.value
                        })}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        onClick={() => handleSave(service.value)}
                        disabled={upsertMutation.isPending}
                      >
                        {upsertMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            Salvar
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

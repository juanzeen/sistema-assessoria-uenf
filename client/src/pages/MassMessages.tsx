import { useState } from "react";
import { Header } from "@/components/Header";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {Send, Users, Clock, Loader2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

type RecipientType = "all" | "team" | "user" | "specific";

export default function MassMessages() {
  const {user} = useAuth()
  const [, setLocation] = useLocation();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipientType, setRecipientType] = useState<RecipientType>("all");
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const { data: users = [] } = trpc.users.list.useQuery();
  const { data: messages = [], refetch, isLoading } = trpc.massMessages.list.useQuery({ limit: 20 });
  const sendMutation = trpc.massMessages.send.useMutation({
    onSuccess: (data) => {
      toast.success(`Mensagem enviada para ${data.recipientCount} destinatário(s)!`);
      setSubject("");
      setBody("");
      setRecipientType("all");
      setSelectedUserIds([]);
      setShowPreview(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao enviar mensagem: ${error.message}`);
    },
  });

  const handleSend = () => {
    if (!subject.trim()) {
      toast.error("Assunto é obrigatório");
      return;
    }
    if (!body.trim()) {
      toast.error("Mensagem é obrigatória");
      return;
    }
    if (recipientType === "specific" && selectedUserIds.length === 0) {
      toast.error("Selecione pelo menos um destinatário");
      return;
    }

    sendMutation.mutate({
      subject,
      body,
      recipientType,
      recipientIds: recipientType === "specific" ? selectedUserIds : undefined,
    });
  };

  const getRecipientCount = () => {
    if (recipientType === "all") return users.length;
    if (recipientType === "team") return users.filter(u => u.role === "team" || u.role === "admin").length;
    if (recipientType === "user") return users.filter(u => u.role === "user").length;
    if (recipientType === "specific") return selectedUserIds.length;
    return 0;
  };

  const toggleUserSelection = (userId: number) => {
    setSelectedUserIds(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRecipientTypeLabel = (type: string) => {
    const labels = {
      all: "Todos os usuários",
      team: "Apenas equipe",
      user: "Apenas solicitantes",
      specific: "Usuários específicos",
    };
    return labels[type as RecipientType] || type;
  };


      if (isLoading) {
        return (
          <div className="min-h-screen flex items-center justify-center">
          <Header />
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        );
      }

    if (!user || user.role !== 'admin') {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center">
          <Header />
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Acesso Restrito</CardTitle>
              <CardDescription>
                Esta área é restrita aos administradores do sistema.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      );
    }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
       <div className="container py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            Mensagens em Massa
          </h1>
          <p className="text-gray-600 mt-2">
            Envie comunicações para diferentes grupos de usuários do sistema
          </p>
        </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Formulário de Envio */}
          <Card>
            <CardHeader>
              <CardTitle>Nova Mensagem</CardTitle>
              <CardDescription>
                Preencha os campos abaixo para enviar uma mensagem
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Assunto */}
              <div className="space-y-2">
                <Label htmlFor="subject">Assunto *</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Digite o assunto da mensagem"
                  maxLength={255}
                />
                <p className="text-xs text-gray-500">{subject.length}/255 caracteres</p>
              </div>

              {/* Mensagem */}
              <div className="space-y-2">
                <Label htmlFor="body">Mensagem *</Label>
                <Textarea
                  id="body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Digite a mensagem que será enviada por e-mail"
                  rows={8}
                  maxLength={5000}
                />
                <p className="text-xs text-gray-500">{body.length}/5000 caracteres</p>
              </div>

              {/* Destinatários */}
              <div className="space-y-3">
                <Label>Destinatários *</Label>
                <RadioGroup value={recipientType} onValueChange={(v) => setRecipientType(v as RecipientType)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="all" />
                    <Label htmlFor="all" className="font-normal cursor-pointer">
                      Todos os usuários ({users.length})
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="team" id="team" />
                    <Label htmlFor="team" className="font-normal cursor-pointer">
                      Apenas equipe ({users.filter(u => u.role === "team" || u.role === "admin").length})
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="user" id="user" />
                    <Label htmlFor="user" className="font-normal cursor-pointer">
                      Apenas solicitantes ({users.filter(u => u.role === "user").length})
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="specific" id="specific" />
                    <Label htmlFor="specific" className="font-normal cursor-pointer">
                      Usuários específicos
                    </Label>
                  </div>
                </RadioGroup>

                {/* Seleção de usuários específicos */}
                {recipientType === "specific" && (
                  <div className="mt-3 p-4 border rounded-lg bg-gray-50 max-h-64 overflow-y-auto space-y-2">
                    {users.map(user => (
                      <div key={user.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`user-${user.id}`}
                          checked={selectedUserIds.includes(user.id)}
                          onCheckedChange={() => toggleUserSelection(user.id)}
                        />
                        <Label
                          htmlFor={`user-${user.id}`}
                          className="font-normal cursor-pointer flex-1"
                        >
                          {user.name || user.email} ({user.role === "admin" ? "Admin" : user.role === "team" ? "Equipe" : "Solicitante"})
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Contador de destinatários */}
              <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">
                  {getRecipientCount()} destinatário(s) selecionado(s)
                </span>
              </div>

              {/* Botões */}
              <div className="flex gap-3">
                <Button
                  onClick={() => setShowPreview(!showPreview)}
                  variant="outline"
                  className="flex-1"
                  disabled={!subject || !body}
                >
                  {showPreview ? "Ocultar" : "Visualizar"} Prévia
                </Button>
                <Button
                  onClick={handleSend}
                  disabled={sendMutation.isPending || !subject || !body || getRecipientCount() === 0}
                  className="flex-1 gap-2"
                >
                  <Send className="h-4 w-4" />
                  {sendMutation.isPending ? "Enviando..." : "Enviar Mensagem"}
                </Button>
              </div>

              {/* Prévia */}
              {showPreview && subject && body && (
                <div className="p-4 border rounded-lg bg-white">
                  <h3 className="font-semibold text-lg mb-2">{subject}</h3>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">{body}</div>
                  <hr className="my-3" />
                  <p className="text-xs text-gray-500">
                    Esta é uma mensagem da Assessoria de Comunicação da UENF.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Histórico */}
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Mensagens</CardTitle>
              <CardDescription>
                Últimas 20 mensagens enviadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {messages.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    Nenhuma mensagem enviada ainda
                  </p>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="font-semibold text-sm line-clamp-1">{msg.subject}</h4>
                        <span className="text-xs text-gray-500 whitespace-nowrap flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(msg.sentAt)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2 mb-2">{msg.body}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {msg.recipientCount} destinatário(s)
                        </span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                          {getRecipientTypeLabel(msg.recipientType)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
        </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const SERVICE_TYPES = [
  { value: "cobertura_jornalistica", label: "Cobertura Jornalística" },
  { value: "cobertura_fotografica", label: "Cobertura Fotográfica" },
  { value: "gravacao_audiovisual", label: "Gravação Audiovisual" },
  { value: "planejamento_estrategico", label: "Planejamento Estratégico" },
  { value: "criacao_identidade_visual", label: "Criação de Identidade Visual" },
  { value: "divulgacao_redes_sociais", label: "Divulgação em Redes Sociais" },
  { value: "producao_videos", label: "Produção de Vídeos" },
  { value: "publicacao_site", label: "Publicação no Site" },
  { value: "divulgacao_servicos", label: "Divulgação de Serviços" },
  { value: "divulgacao_eventos", label: "Divulgação de Eventos" },
];

interface EditServicePermissionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: number;
  userName: string;
  onSuccess: () => void;
}

export function EditServicePermissionsDialog({
  open,
  onOpenChange,
  userId,
  userName,
  onSuccess,
}: EditServicePermissionsDialogProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const { data: permissions, isLoading: loadingPermissions } = trpc.users.getServicePermissions.useQuery(
    { userId },
    { enabled: open }
  );

  const setPermissionsMutation = trpc.users.setServicePermissions.useMutation();

  useEffect(() => {
    if (permissions) {
      // permissions é um array de strings (serviceType)
      setSelectedServices(permissions as string[]);
    }
  }, [permissions]);

  const handleToggleService = (serviceValue: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceValue)
        ? prev.filter((s) => s !== serviceValue)
        : [...prev, serviceValue]
    );
  };

  const handleSelectAll = () => {
    setSelectedServices(SERVICE_TYPES.map((s) => s.value));
  };

  const handleDeselectAll = () => {
    setSelectedServices([]);
  };

  const handleSave = async () => {
    if (selectedServices.length === 0) {
      toast.error("Selecione pelo menos um serviço");
      return;
    }

    try {
      await setPermissionsMutation.mutateAsync({
        userId,
        serviceTypes: selectedServices,
      });
      toast.success("Permissões atualizadas com sucesso!");
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast.error("Erro ao atualizar permissões");
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Permissões de Serviços</DialogTitle>
          <DialogDescription>
            Selecione os serviços que {userName} pode solicitar
          </DialogDescription>
        </DialogHeader>

        {loadingPermissions ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
              >
                Selecionar Todos
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDeselectAll}
              >
                Desmarcar Todos
              </Button>
              <div className="ml-auto text-sm text-gray-600 dark:text-gray-400">
                {selectedServices.length} de {SERVICE_TYPES.length} selecionados
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SERVICE_TYPES.map((service) => (
                <div
                  key={service.value}
                  className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <Checkbox
                    id={`service-${service.value}`}
                    checked={selectedServices.includes(service.value)}
                    onCheckedChange={() => handleToggleService(service.value)}
                  />
                  <Label
                    htmlFor={`service-${service.value}`}
                    className="flex-1 cursor-pointer"
                  >
                    {service.label}
                  </Label>
                </div>
              ))}
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={setPermissionsMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={setPermissionsMutation.isPending || selectedServices.length === 0}
              >
                {setPermissionsMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Salvar Alterações"
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

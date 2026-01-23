import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Upload, X, File, Image as ImageIcon, FileText, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface FileUploadProps {
  requestId: number;
  onUploadComplete?: () => void;
}

interface UploadingFile {
  name: string;
  progress: number;
  size: number;
}

export function FileUpload({ requestId, onUploadComplete }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);

  const uploadMutation = trpc.attachments.upload.useMutation({
    onSuccess: () => {
      toast.success("Arquivo enviado com sucesso!");
      onUploadComplete?.();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao enviar arquivo");
    },
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length === 0) return;

    for (const file of files) {
      // Validar tamanho (10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name}: Arquivo muito grande. Máximo: 10MB`);
        continue;
      }

      // Adicionar à lista de uploads
      setUploadingFiles(prev => [...prev, {
        name: file.name,
        progress: 0,
        size: file.size,
      }]);

      try {
        // Converter para base64
        const reader = new FileReader();
        reader.onload = async () => {
          const base64 = (reader.result as string).split(',')[1];
          
          // Atualizar progresso
          setUploadingFiles(prev => 
            prev.map(f => f.name === file.name ? { ...f, progress: 50 } : f)
          );

          // Fazer upload
          await uploadMutation.mutateAsync({
            requestId,
            fileName: file.name,
            fileData: base64,
            mimeType: file.type || 'application/octet-stream',
          });

          // Remover da lista de uploads
          setUploadingFiles(prev => prev.filter(f => f.name !== file.name));
        };

        reader.onerror = () => {
          toast.error(`Erro ao ler arquivo: ${file.name}`);
          setUploadingFiles(prev => prev.filter(f => f.name !== file.name));
        };

        reader.readAsDataURL(file);
      } catch (error) {
        setUploadingFiles(prev => prev.filter(f => f.name === file.name));
      }
    }

    // Limpar input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
      />

      <Button
        type="button"
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploadingFiles.length > 0}
        className="w-full"
      >
        <Upload className="mr-2 h-4 w-4" />
        Adicionar Arquivos
      </Button>

      {uploadingFiles.length > 0 && (
        <div className="space-y-2">
          {uploadingFiles.map((file) => (
            <Card key={file.name} className="p-3">
              <div className="flex items-center gap-3">
                <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(file.size)} • Enviando...
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-500">
        Formatos aceitos: Imagens, PDF, Word, Excel, PowerPoint, TXT • Tamanho máximo: 10MB
      </p>
    </div>
  );
}

interface AttachmentListProps {
  requestId: number;
}

export function AttachmentList({ requestId }: AttachmentListProps) {
  const { user } = useAuth();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [attachmentToDelete, setAttachmentToDelete] = useState<number | null>(null);
  const { data: attachments, isLoading, refetch } = trpc.attachments.list.useQuery({ requestId });
  
  const deleteMutation = trpc.attachments.delete.useMutation({
    onSuccess: () => {
      toast.success("Anexo excluído com sucesso!");
      refetch();
      setDeleteDialogOpen(false);
      setAttachmentToDelete(null);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao excluir anexo");
    },
  });
  
  const handleDeleteClick = (attachmentId: number) => {
    setAttachmentToDelete(attachmentId);
    setDeleteDialogOpen(true);
  };
  
  const handleConfirmDelete = () => {
    if (attachmentToDelete) {
      deleteMutation.mutate({ id: attachmentToDelete });
    }
  };
  
  const canDelete = (attachment: any) => {
    // Usuário pode excluir se for o dono do arquivo ou se for equipe/admin
    return attachment.userId === user?.id || user?.role === 'team' || user?.role === 'admin';
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <ImageIcon className="h-5 w-5 text-blue-500" />;
    if (mimeType.includes('pdf')) return <FileText className="h-5 w-5 text-red-500" />;
    return <File className="h-5 w-5 text-gray-500" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!attachments || attachments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <File className="h-12 w-12 mx-auto mb-2 text-gray-300" />
        <p className="text-sm">Nenhum anexo</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {attachments.map((attachment) => (
          <Card key={attachment.id} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <div className="flex items-center gap-3">
              <a
                href={attachment.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 flex-1 min-w-0"
              >
                {getFileIcon(attachment.mimeType)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{attachment.fileName}</p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(attachment.fileSize)} • {new Date(attachment.createdAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                {attachment.mimeType.startsWith('image/') && (
                  <img 
                    src={attachment.fileUrl} 
                    alt={attachment.fileName}
                    className="h-12 w-12 object-cover rounded"
                  />
                )}
              </a>
              {canDelete(attachment) && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteClick(attachment.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
      
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este anexo? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-500 hover:bg-red-600"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

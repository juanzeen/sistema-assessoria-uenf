export const SERVICE_TYPES = [
  { value: "cobertura_jornalistica", label: "Cobertura Jornalística" },
  { value: "cobertura_fotografica", label: "Cobertura Fotográfica" },
  { value: "gravacao_audiovisual", label: "Gravação Audiovisual" },
  { value: "planejamento_estrategico", label: "Planejamento Estratégico em Comunicação e Marketing" },
  { value: "criacao_identidade_visual", label: "Criação de Logotipos e Identidade Visual para Setores, Projetos e Eventos" },
  { value: "divulgacao_redes_sociais", label: "Divulgação em Redes Sociais" },
  { value: "producao_videos", label: "Produção de Vídeos Institucionais" },
  { value: "publicacao_site", label: "Publicação de Chamados, Editais e Notas no Site da UENF" },
  { value: "divulgacao_servicos", label: "Divulgação de Serviços Prestados na UENF" },
  { value: "divulgacao_eventos", label: "Divulgação de Eventos com Apoio Institucional" },
] as const;

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  assigned: "Atribuída",
  in_progress: "Em Andamento",
  completed: "Concluída",
  cancelled: "Cancelada",
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  assigned: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_progress: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

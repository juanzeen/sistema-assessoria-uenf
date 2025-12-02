import { describe, it, expect } from "vitest";

// Mock de solicitações para testes
const mockRequests = [
  {
    id: 1,
    description: "Cobertura do evento de inauguração",
    status: "pending",
    serviceType: "jornalistic_coverage",
    priority: "high",
    createdAt: new Date("2024-01-15").getTime(),
    requester: { name: "João Silva", email: "joao@uenf.br" },
    assignments: [],
  },
  {
    id: 2,
    description: "Fotos para divulgação do curso",
    status: "assigned",
    serviceType: "photo_coverage",
    priority: "medium",
    createdAt: new Date("2024-01-20").getTime(),
    requester: { name: "Maria Santos", email: "maria@uenf.br" },
    assignments: [{ isPrimary: 1, user: { id: 10, name: "Pedro Fotógrafo" } }],
  },
  {
    id: 3,
    description: "Vídeo institucional da reitoria",
    status: "in_progress",
    serviceType: "video_production",
    priority: "urgent",
    createdAt: new Date("2024-01-25").getTime(),
    requester: { name: "Ana Costa", email: "ana@uenf.br" },
    assignments: [{ isPrimary: 1, user: { id: 11, name: "Carlos Editor" } }],
  },
  {
    id: 4,
    description: "Divulgação nas redes sociais",
    status: "completed",
    serviceType: "social_media",
    priority: "low",
    createdAt: new Date("2024-01-10").getTime(),
    requester: { name: "Paulo Mendes", email: "paulo@uenf.br" },
    assignments: [{ isPrimary: 1, user: { id: 12, name: "Lucia Social" } }],
  },
  {
    id: 5,
    description: "Publicação de notícia no site",
    status: "cancelled",
    serviceType: "website_publication",
    priority: "medium",
    createdAt: new Date("2024-01-18").getTime(),
    requester: { name: "Fernanda Lima", email: "fernanda@uenf.br" },
    assignments: [],
  },
];

// Função de filtro simplificada para testes
function applyTestFilters(
  requests: typeof mockRequests,
  filters: {
    searchTerm?: string;
    status?: string;
    serviceType?: string;
    priority?: string;
    dateFrom?: string;
    dateTo?: string;
    assignedTo?: string;
  }
) {
  return requests.filter((request) => {
    // Filtro de busca
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const matchesId = request.id.toString().includes(searchLower);
      const matchesDescription = request.description.toLowerCase().includes(searchLower);
      const matchesRequester =
        request.requester?.name?.toLowerCase().includes(searchLower) ||
        request.requester?.email?.toLowerCase().includes(searchLower);

      if (!matchesId && !matchesDescription && !matchesRequester) {
        return false;
      }
    }

    // Filtro de status
    if (filters.status && request.status !== filters.status) {
      return false;
    }

    // Filtro de tipo de serviço
    if (filters.serviceType && request.serviceType !== filters.serviceType) {
      return false;
    }

    // Filtro de prioridade
    if (filters.priority && request.priority !== filters.priority) {
      return false;
    }

    // Filtro de data inicial
    if (filters.dateFrom) {
      const dateFrom = new Date(filters.dateFrom).getTime();
      if (request.createdAt < dateFrom) {
        return false;
      }
    }

    // Filtro de data final
    if (filters.dateTo) {
      const dateTo = new Date(filters.dateTo).getTime() + 86400000;
      if (request.createdAt > dateTo) {
        return false;
      }
    }

    // Filtro de responsável
    if (filters.assignedTo) {
      if (filters.assignedTo === "unassigned") {
        if (request.assignments && request.assignments.length > 0) {
          return false;
        }
      } else {
        const assignedUserId = parseInt(filters.assignedTo);
        const hasAssignment = request.assignments?.some(
          (a) => a.isPrimary === 1 && a.user?.id === assignedUserId
        );
        if (!hasAssignment) {
          return false;
        }
      }
    }

    return true;
  });
}

describe("Request Filters - Search", () => {
  it("should filter by request ID", () => {
    const result = applyTestFilters(mockRequests, { searchTerm: "3" });
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe(3);
  });

  it("should filter by description keyword", () => {
    const result = applyTestFilters(mockRequests, { searchTerm: "vídeo" });
    expect(result).toHaveLength(1);
    expect(result[0]?.description).toContain("Vídeo");
  });

  it("should filter by requester name", () => {
    const result = applyTestFilters(mockRequests, { searchTerm: "maria" });
    expect(result).toHaveLength(1);
    expect(result[0]?.requester?.name).toBe("Maria Santos");
  });

  it("should filter by requester email", () => {
    const result = applyTestFilters(mockRequests, { searchTerm: "ana@uenf" });
    expect(result).toHaveLength(1);
    expect(result[0]?.requester?.email).toBe("ana@uenf.br");
  });

  it("should return empty array when no match found", () => {
    const result = applyTestFilters(mockRequests, { searchTerm: "xyz123" });
    expect(result).toHaveLength(0);
  });

  it("should be case insensitive", () => {
    const result = applyTestFilters(mockRequests, { searchTerm: "JOÃO" });
    expect(result).toHaveLength(1);
    expect(result[0]?.requester?.name).toBe("João Silva");
  });
});

describe("Request Filters - Status", () => {
  it("should filter by pending status", () => {
    const result = applyTestFilters(mockRequests, { status: "pending" });
    expect(result).toHaveLength(1);
    expect(result.every((r) => r.status === "pending")).toBe(true);
  });

  it("should filter by assigned status", () => {
    const result = applyTestFilters(mockRequests, { status: "assigned" });
    expect(result).toHaveLength(1);
    expect(result[0]?.status).toBe("assigned");
  });

  it("should filter by in_progress status", () => {
    const result = applyTestFilters(mockRequests, { status: "in_progress" });
    expect(result).toHaveLength(1);
    expect(result[0]?.status).toBe("in_progress");
  });

  it("should filter by completed status", () => {
    const result = applyTestFilters(mockRequests, { status: "completed" });
    expect(result).toHaveLength(1);
    expect(result[0]?.status).toBe("completed");
  });

  it("should filter by cancelled status", () => {
    const result = applyTestFilters(mockRequests, { status: "cancelled" });
    expect(result).toHaveLength(1);
    expect(result[0]?.status).toBe("cancelled");
  });
});

describe("Request Filters - Service Type", () => {
  it("should filter by jornalistic coverage", () => {
    const result = applyTestFilters(mockRequests, {
      serviceType: "jornalistic_coverage",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.serviceType).toBe("jornalistic_coverage");
  });

  it("should filter by photo coverage", () => {
    const result = applyTestFilters(mockRequests, {
      serviceType: "photo_coverage",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.serviceType).toBe("photo_coverage");
  });

  it("should filter by video production", () => {
    const result = applyTestFilters(mockRequests, {
      serviceType: "video_production",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.serviceType).toBe("video_production");
  });
});

describe("Request Filters - Priority", () => {
  it("should filter by urgent priority", () => {
    const result = applyTestFilters(mockRequests, { priority: "urgent" });
    expect(result).toHaveLength(1);
    expect(result[0]?.priority).toBe("urgent");
  });

  it("should filter by high priority", () => {
    const result = applyTestFilters(mockRequests, { priority: "high" });
    expect(result).toHaveLength(1);
    expect(result[0]?.priority).toBe("high");
  });

  it("should filter by medium priority", () => {
    const result = applyTestFilters(mockRequests, { priority: "medium" });
    expect(result).toHaveLength(2);
    expect(result.every((r) => r.priority === "medium")).toBe(true);
  });

  it("should filter by low priority", () => {
    const result = applyTestFilters(mockRequests, { priority: "low" });
    expect(result).toHaveLength(1);
    expect(result[0]?.priority).toBe("low");
  });
});

describe("Request Filters - Date Range", () => {
  it("should filter by date from", () => {
    const result = applyTestFilters(mockRequests, { dateFrom: "2024-01-18" });
    expect(result).toHaveLength(3);
    expect(result.every((r) => r.createdAt >= new Date("2024-01-18").getTime())).toBe(true);
  });

  it("should filter by date to", () => {
    const result = applyTestFilters(mockRequests, { dateTo: "2024-01-15" });
    expect(result).toHaveLength(2);
  });

  it("should filter by date range", () => {
    const result = applyTestFilters(mockRequests, {
      dateFrom: "2024-01-15",
      dateTo: "2024-01-20",
    });
    expect(result).toHaveLength(3);
  });
});

describe("Request Filters - Assigned To", () => {
  it("should filter by unassigned requests", () => {
    const result = applyTestFilters(mockRequests, { assignedTo: "unassigned" });
    expect(result).toHaveLength(2);
    expect(result.every((r) => r.assignments.length === 0)).toBe(true);
  });

  it("should filter by specific user assignment", () => {
    const result = applyTestFilters(mockRequests, { assignedTo: "10" });
    expect(result).toHaveLength(1);
    expect(result[0]?.assignments[0]?.user?.id).toBe(10);
  });

  it("should filter by another user assignment", () => {
    const result = applyTestFilters(mockRequests, { assignedTo: "11" });
    expect(result).toHaveLength(1);
    expect(result[0]?.assignments[0]?.user?.id).toBe(11);
  });
});

describe("Request Filters - Combined Filters", () => {
  it("should apply multiple filters simultaneously", () => {
    const result = applyTestFilters(mockRequests, {
      status: "assigned",
      priority: "medium",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.status).toBe("assigned");
    expect(result[0]?.priority).toBe("medium");
  });

  it("should combine search with status filter", () => {
    const result = applyTestFilters(mockRequests, {
      searchTerm: "cobertura",
      status: "pending",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.description).toContain("Cobertura");
    expect(result[0]?.status).toBe("pending");
  });

  it("should combine date range with service type", () => {
    const result = applyTestFilters(mockRequests, {
      dateFrom: "2024-01-15",
      serviceType: "photo_coverage",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.serviceType).toBe("photo_coverage");
  });

  it("should return empty when filters are too restrictive", () => {
    const result = applyTestFilters(mockRequests, {
      status: "pending",
      priority: "urgent",
    });
    expect(result).toHaveLength(0);
  });
});

describe("Request Filters - Edge Cases", () => {
  it("should return all requests when no filters applied", () => {
    const result = applyTestFilters(mockRequests, {});
    expect(result).toHaveLength(5);
  });

  it("should handle empty search term", () => {
    const result = applyTestFilters(mockRequests, { searchTerm: "" });
    expect(result).toHaveLength(5);
  });

  it("should handle null/undefined requester gracefully", () => {
    const requestsWithNull = [
      ...mockRequests,
      {
        id: 6,
        description: "Test request",
        status: "pending",
        serviceType: "other",
        priority: "low",
        createdAt: Date.now(),
        requester: { name: null, email: null },
        assignments: [],
      },
    ];

    const result = applyTestFilters(requestsWithNull, { searchTerm: "test" });
    expect(result).toHaveLength(1);
  });
});

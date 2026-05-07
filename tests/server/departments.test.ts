import { describe, it, expect } from "vitest";

describe("Sistema de Gerenciamento de Departamentos", () => {
  describe("1. Estrutura de Banco de Dados", () => {
    it("deve ter tabela departments no schema", () => {
      const schema = require("../../drizzle/schema");
      expect(schema.departments).toBeDefined();
      expect(typeof schema.departments).toBe("object");
    });

    it("deve ter campos corretos na tabela departments", () => {
      const schema = require("../../drizzle/schema");
      const deptTable = schema.departments;
      
      // Verificar que a tabela tem as propriedades esperadas
      expect(deptTable).toHaveProperty("id");
      expect(deptTable).toHaveProperty("name");
      expect(deptTable).toHaveProperty("description");
      expect(deptTable).toHaveProperty("active");
      expect(deptTable).toHaveProperty("createdAt");
      expect(deptTable).toHaveProperty("createdBy");
    });

    it("deve ter funções CRUD no db.ts", () => {
      const db = require("../db");
      expect(typeof db.listDepartments).toBe("function");
      expect(typeof db.createDepartment).toBe("function");
      expect(typeof db.updateDepartment).toBe("function");
      expect(typeof db.toggleDepartmentStatus).toBe("function");
      expect(typeof db.deleteDepartment).toBe("function");
    });
  });

  describe("2. Rotas tRPC (Backend)", () => {
    it("deve ter rota departments.list (público)", () => {
      const { appRouter } = require("../routers");
      expect(appRouter._def.procedures).toHaveProperty("departments.list");
    });

    it("deve ter rota departments.create (admin)", () => {
      const { appRouter } = require("../routers");
      expect(appRouter._def.procedures).toHaveProperty("departments.create");
    });

    it("deve ter rota departments.update (admin)", () => {
      const { appRouter } = require("../routers");
      expect(appRouter._def.procedures).toHaveProperty("departments.update");
    });

    it("deve ter rota departments.toggleStatus (admin)", () => {
      const { appRouter } = require("../routers");
      expect(appRouter._def.procedures).toHaveProperty("departments.toggleStatus");
    });

    it("deve ter rota departments.delete (admin)", () => {
      const { appRouter } = require("../routers");
      expect(appRouter._def.procedures).toHaveProperty("departments.delete");
    });
  });

  describe("3. Página de Gerenciamento (Frontend)", () => {
    it("deve ter página ManageDepartments", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      expect(fs.existsSync(pagePath)).toBe(true);
    });

    it("deve ter rota /admin/departamentos no App.tsx", () => {
      const fs = require("fs");
      const path = require("path");
      const appPath = path.join(__dirname, "../../client/src/App.tsx");
      const appContent = fs.readFileSync(appPath, "utf-8");
      
      expect(appContent).toContain('import ManageDepartments from "../../server/pages/ManageDepartments"');
      expect(appContent).toContain('/admin/departamentos');
      expect(appContent).toContain('component={ManageDepartments}');
    });

    it("deve importar componentes UI necessários", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("from \"@/components/ui/button\"");
      expect(pageContent).toContain("from \"@/components/ui/card\"");
      expect(pageContent).toContain("from \"@/components/ui/dialog\"");
      expect(pageContent).toContain("from \"@/components/ui/input\"");
      expect(pageContent).toContain("from \"@/components/ui/textarea\"");
    });

    it("deve usar trpc.departments.list para carregar departamentos", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("trpc.departments.list.useQuery");
    });

    it("deve usar mutations para criar/editar/deletar", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("trpc.departments.create.useMutation");
      expect(pageContent).toContain("trpc.departments.update.useMutation");
      expect(pageContent).toContain("trpc.departments.toggleStatus.useMutation");
      expect(pageContent).toContain("trpc.departments.delete.useMutation");
    });
  });

  describe("4. Integração nos Formulários", () => {
    it("deve usar Select no Register.tsx", () => {
      const fs = require("fs");
      const path = require("path");
      const registerPath = path.join(__dirname, "../../client/src/pages/Register.tsx");
      const registerContent = fs.readFileSync(registerPath, "utf-8");
      
      expect(registerContent).toContain("from \"@/components/ui/select\"");
      expect(registerContent).toContain("trpc.departments.list.useQuery");
      expect(registerContent).toContain("<Select");
      expect(registerContent).toContain("SelectTrigger");
      expect(registerContent).toContain("SelectContent");
      expect(registerContent).toContain("SelectItem");
    });

    it("deve ter opção 'Outro (especificar)' no Register.tsx", () => {
      const fs = require("fs");
      const path = require("path");
      const registerPath = path.join(__dirname, "../../client/src/pages/Register.tsx");
      const registerContent = fs.readFileSync(registerPath, "utf-8");
      
      expect(registerContent).toContain("__other__");
      expect(registerContent).toContain("Outro (especificar)");
      expect(registerContent).toContain("showOtherDepartment");
    });

    it("deve usar Select no Profile.tsx", () => {
      const fs = require("fs");
      const path = require("path");
      const profilePath = path.join(__dirname, "../../client/src/pages/Profile.tsx");
      const profileContent = fs.readFileSync(profilePath, "utf-8");
      
      expect(profileContent).toContain("from \"@/components/ui/select\"");
      expect(profileContent).toContain("trpc.departments.list.useQuery");
      expect(profileContent).toContain("<Select");
    });

    it("deve ter opção 'Outro (especificar)' no Profile.tsx", () => {
      const fs = require("fs");
      const path = require("path");
      const profilePath = path.join(__dirname, "../../client/src/pages/Profile.tsx");
      const profileContent = fs.readFileSync(profilePath, "utf-8");
      
      expect(profileContent).toContain("__other__");
      expect(profileContent).toContain("Outro (especificar)");
      expect(profileContent).toContain("showOtherDepartment");
    });

    it("deve usar Select no ManageUsers.tsx", () => {
      const fs = require("fs");
      const path = require("path");
      const usersPath = path.join(__dirname, "../../client/src/pages/ManageUsers.tsx");
      const usersContent = fs.readFileSync(usersPath, "utf-8");
      
      expect(usersContent).toContain("from \"@/components/ui/select\"");
      expect(usersContent).toContain("trpc.departments.list.useQuery");
      expect(usersContent).toContain("<Select");
    });

    it("deve ter opção 'Outro (especificar)' no ManageUsers.tsx", () => {
      const fs = require("fs");
      const path = require("path");
      const usersPath = path.join(__dirname, "../../client/src/pages/ManageUsers.tsx");
      const usersContent = fs.readFileSync(usersPath, "utf-8");
      
      expect(usersContent).toContain("__other__");
      expect(usersContent).toContain("Outro (especificar)");
      expect(usersContent).toContain("showOtherDepartment");
    });
  });

  describe("5. Funcionalidades da Página de Gerenciamento", () => {
    it("deve ter botão 'Novo Departamento'", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("Novo Departamento");
      expect(pageContent).toContain("<Plus");
    });

    it("deve ter seção de departamentos ativos", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("Departamentos Ativos");
      expect(pageContent).toContain("activeDepartments");
    });

    it("deve ter seção de departamentos inativos", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("Departamentos Inativos");
      expect(pageContent).toContain("inactiveDepartments");
    });

    it("deve ter botões de ação (Editar, Ativar/Desativar, Excluir)", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("<Edit");
      expect(pageContent).toContain("<Power");
      expect(pageContent).toContain("<Trash2");
    });

    it("deve ter dialogs de criação e edição", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("isCreateDialogOpen");
      expect(pageContent).toContain("isEditDialogOpen");
      expect(pageContent).toContain("DialogTitle");
    });

    it("deve validar que nome é obrigatório", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("!newName.trim()");
      expect(pageContent).toContain("Nome do departamento é obrigatório");
    });

    it("deve ter confirmação antes de excluir", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("confirm(");
      expect(pageContent).toContain("Tem certeza que deseja excluir");
    });

    it("deve mostrar toasts de sucesso/erro", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain("toast.success");
      expect(pageContent).toContain("toast.error");
    });

    it("deve ter restrição de acesso apenas para admin", () => {
      const fs = require("fs");
      const path = require("path");
      const pagePath = path.join(__dirname, "../../client/src/pages/ManageDepartments.tsx");
      const pageContent = fs.readFileSync(pagePath, "utf-8");
      
      expect(pageContent).toContain('user.role !== "admin"');
      expect(pageContent).toContain("Acesso Restrito");
    });
  });

  describe("6. Validação de Integração", () => {
    it("deve carregar apenas departamentos ativos nos formulários", () => {
      const fs = require("fs");
      const path = require("path");
      
      const registerPath = path.join(__dirname, "../../client/src/pages/Register.tsx");
      const profilePath = path.join(__dirname, "../../client/src/pages/Profile.tsx");
      const usersPath = path.join(__dirname, "../../client/src/pages/ManageUsers.tsx");
      
      const registerContent = fs.readFileSync(registerPath, "utf-8");
      const profileContent = fs.readFileSync(profilePath, "utf-8");
      const usersContent = fs.readFileSync(usersPath, "utf-8");
      
      expect(registerContent).toContain("activeOnly: true");
      expect(profileContent).toContain("activeOnly: true");
      expect(usersContent).toContain("activeOnly: true");
    });

    it("deve mapear departamentos corretamente nos selects", () => {
      const fs = require("fs");
      const path = require("path");
      
      const registerPath = path.join(__dirname, "../../client/src/pages/Register.tsx");
      const registerContent = fs.readFileSync(registerPath, "utf-8");
      
      expect(registerContent).toContain("departments?.map");
      expect(registerContent).toContain("dept.id");
      expect(registerContent).toContain("dept.name");
    });

    it("deve ter campo de input adicional quando 'Outro' é selecionado", () => {
      const fs = require("fs");
      const path = require("path");
      
      const registerPath = path.join(__dirname, "../../client/src/pages/Register.tsx");
      const registerContent = fs.readFileSync(registerPath, "utf-8");
      
      expect(registerContent).toContain("showOtherDepartment &&");
      expect(registerContent).toContain("otherDepartment");
      expect(registerContent).toContain("Digite o nome do departamento");
    });
  });
});

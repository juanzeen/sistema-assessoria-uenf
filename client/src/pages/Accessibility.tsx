import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { Eye, Space, Contrast, RotateCcw } from "lucide-react";

export default function Accessibility() {
  const {
    fontSize,
    spacing,
    contrast,
    setFontSize,
    setSpacing,
    setContrast,
    resetSettings,
  } = useAccessibility();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container py-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Preferências de Acessibilidade</h1>
            <p className="text-muted-foreground">
              Personalize a aparência do sistema para melhorar sua experiência de uso
            </p>
          </div>

          <div className="space-y-6">
            {/* Tamanho de Fonte */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Tamanho de Fonte
                </CardTitle>
                <CardDescription>
                  Ajuste o tamanho do texto para melhor legibilidade
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={fontSize} onValueChange={(value) => setFontSize(value as typeof fontSize)}>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value="small" id="font-small" />
                    <Label htmlFor="font-small" className="flex-1 cursor-pointer">
                      <div className="font-medium">Pequeno</div>
                      <div className="text-sm text-muted-foreground">Texto compacto (14px)</div>
                    </Label>
                    <span className="text-sm">Aa</span>
                  </div>

                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value="medium" id="font-medium" />
                    <Label htmlFor="font-medium" className="flex-1 cursor-pointer">
                      <div className="font-medium">Médio (Padrão)</div>
                      <div className="text-sm text-muted-foreground">Tamanho recomendado (16px)</div>
                    </Label>
                    <span className="text-base">Aa</span>
                  </div>

                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value="large" id="font-large" />
                    <Label htmlFor="font-large" className="flex-1 cursor-pointer">
                      <div className="font-medium">Grande</div>
                      <div className="text-sm text-muted-foreground">Texto ampliado (18px)</div>
                    </Label>
                    <span className="text-lg">Aa</span>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Espaçamento */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Space className="h-5 w-5" />
                  Espaçamento
                </CardTitle>
                <CardDescription>
                  Controle o espaçamento entre elementos da interface
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={spacing} onValueChange={(value) => setSpacing(value as typeof spacing)}>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value="compact" id="spacing-compact" />
                    <Label htmlFor="spacing-compact" className="flex-1 cursor-pointer">
                      <div className="font-medium">Compacto</div>
                      <div className="text-sm text-muted-foreground">Mais conteúdo visível (75%)</div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value="normal" id="spacing-normal" />
                    <Label htmlFor="spacing-normal" className="flex-1 cursor-pointer">
                      <div className="font-medium">Normal (Padrão)</div>
                      <div className="text-sm text-muted-foreground">Espaçamento equilibrado (100%)</div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value="comfortable" id="spacing-comfortable" />
                    <Label htmlFor="spacing-comfortable" className="flex-1 cursor-pointer">
                      <div className="font-medium">Confortável</div>
                      <div className="text-sm text-muted-foreground">Mais espaço entre elementos (125%)</div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Contraste */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Contrast className="h-5 w-5" />
                  Contraste
                </CardTitle>
                <CardDescription>
                  Ajuste o contraste de cores para melhor visualização
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={contrast} onValueChange={(value) => setContrast(value as typeof contrast)}>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value="normal" id="contrast-normal" />
                    <Label htmlFor="contrast-normal" className="flex-1 cursor-pointer">
                      <div className="font-medium">Normal (Padrão)</div>
                      <div className="text-sm text-muted-foreground">Contraste padrão do sistema</div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent transition-colors">
                    <RadioGroupItem value="high" id="contrast-high" />
                    <Label htmlFor="contrast-high" className="flex-1 cursor-pointer">
                      <div className="font-medium">Alto Contraste</div>
                      <div className="text-sm text-muted-foreground">Cores mais intensas e bordas mais visíveis</div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Botão de Reset */}
            <Card>
              <CardHeader>
                <CardTitle>Restaurar Padrões</CardTitle>
                <CardDescription>
                  Voltar todas as configurações para os valores padrão
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  onClick={resetSettings}
                  className="w-full sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Restaurar Configurações Padrão
                </Button>
              </CardContent>
            </Card>

            {/* Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Visualização</CardTitle>
                <CardDescription>
                  Exemplo de como o texto aparecerá com suas configurações
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Título de Exemplo</h3>
                  <p className="text-muted-foreground">
                    Este é um parágrafo de exemplo para você visualizar como o texto aparecerá
                    com as configurações de acessibilidade que você escolheu. O tamanho da fonte,
                    espaçamento e contraste serão aplicados em todo o sistema.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button>Botão Primário</Button>
                  <Button variant="outline">Botão Secundário</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

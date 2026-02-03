import React, { createContext, useContext, useEffect, useState } from "react";

type FontSize = "small" | "medium" | "large";
type Spacing = "compact" | "normal" | "comfortable";
type Contrast = "normal" | "high";

interface AccessibilitySettings {
  fontSize: FontSize;
  spacing: Spacing;
  contrast: Contrast;
}

interface AccessibilityContextType extends AccessibilitySettings {
  setFontSize: (size: FontSize) => void;
  setSpacing: (spacing: Spacing) => void;
  setContrast: (contrast: Contrast) => void;
  resetSettings: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

const STORAGE_KEY = "accessibility_settings";

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontSize: "medium",
  spacing: "normal",
  contrast: "normal",
};

// Mapeamento de tamanhos de fonte para valores CSS
const FONT_SIZE_MAP: Record<FontSize, string> = {
  small: "14px",
  medium: "16px",
  large: "18px",
};

// Mapeamento de espaçamento para valores CSS
const SPACING_MAP: Record<Spacing, string> = {
  compact: "0.75",
  normal: "1",
  comfortable: "1.25",
};

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Aplicar configurações ao DOM
  useEffect(() => {
    const root = document.documentElement;

    // Aplicar tamanho de fonte
    root.style.setProperty("--base-font-size", FONT_SIZE_MAP[settings.fontSize]);

    // Aplicar espaçamento
    root.style.setProperty("--spacing-multiplier", SPACING_MAP[settings.spacing]);

    // Aplicar contraste
    if (settings.contrast === "high") {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }

    // Salvar no localStorage
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Erro ao salvar configurações de acessibilidade:", error);
    }
  }, [settings]);

  const setFontSize = (fontSize: FontSize) => {
    setSettings((prev) => ({ ...prev, fontSize }));
  };

  const setSpacing = (spacing: Spacing) => {
    setSettings((prev) => ({ ...prev, spacing }));
  };

  const setContrast = (contrast: Contrast) => {
    setSettings((prev) => ({ ...prev, contrast }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        ...settings,
        setFontSize,
        setSpacing,
        setContrast,
        resetSettings,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility must be used within AccessibilityProvider");
  }
  return context;
}

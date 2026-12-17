"use client";

import { createContext, useContext, useCallback, type ReactNode } from "react";
import { LayerProvider } from "@astryxdesign/core/Layer";
import { useToast as useAstryxToast } from "@astryxdesign/core/Toast";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { CheckCircleIcon, InformationCircleIcon } from "@heroicons/react/24/outline";

type ToastType = "success" | "error" | "info";

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export const useToast = () => useContext(ToastContext);

function ToastBridge({ children }: { children: ReactNode }) {
  const astryxToast = useAstryxToast();

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const body =
        type === "error" ? (
          <Text>{message}</Text>
        ) : (
          <HStack gap={2} vAlign="center">
            <Icon
              icon={type === "success" ? CheckCircleIcon : InformationCircleIcon}
              color={type === "success" ? "success" : "info"}
              size="sm"
            />
            <Text>{message}</Text>
          </HStack>
        );

      astryxToast({
        body,
        type: type === "error" ? "error" : "info",
        isAutoHide: true,
        autoHideDuration: 4000,
      });
    },
    [astryxToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <LayerProvider>
      <ToastBridge>{children}</ToastBridge>
    </LayerProvider>
  );
}

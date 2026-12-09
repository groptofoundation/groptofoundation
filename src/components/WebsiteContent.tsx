"use client";

import { createContext, useContext, type ComponentPropsWithoutRef, type ReactNode } from "react";

const WebsiteContentContext = createContext<Record<string, string>>({});

export function WebsiteContentProvider({
  values,
  children,
}: {
  values: Record<string, string>;
  children: ReactNode;
}) {
  return (
    <WebsiteContentContext.Provider value={values}>
      {children}
    </WebsiteContentContext.Provider>
  );
}

export function ContentText({ field, fallback }: { field: string; fallback: string }) {
  return useWebsiteField(field, fallback);
}

export function useWebsiteField(field: string, fallback: string) {
  return useWebsiteContent()[field] ?? fallback;
}

export function useWebsiteContent() {
  return useContext(WebsiteContentContext);
}

export function ContentImage({ field, src, ...props }: ComponentPropsWithoutRef<"img"> & { field: string; src: string }) {
  return <img {...props} src={useWebsiteField(field, src) || src} />;
}

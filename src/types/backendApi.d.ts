declare module "@/composables/backendApi" {
  export function fetchCurrentUserApi(config?: unknown): Promise<{
    data?: unknown;
  }>;
}

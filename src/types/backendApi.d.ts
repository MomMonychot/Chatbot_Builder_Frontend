declare module "@/composables/backendApi" {
  export function fetchCurrentUserApi(config?: unknown): Promise<{
    data?: unknown;
  }>;
  export function fetchOrganizationsApi(config?: unknown): Promise<{
    data?: unknown;
  }>;
  export function fetchUsersApi(config?: unknown): Promise<{
    data?: unknown;
  }>;
  export function createUserApi(payload: unknown, config?: unknown): Promise<{
    data?: unknown;
  }>;
}

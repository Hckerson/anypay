export const apiRoutes = {
    session: () => "/api/session",
    register: () => "/api/register",
    changePassword: () => "/api/users/me/password",
} as const;

export interface AuthResponseUser {
    id: string;
    name: string;
    email: string | null;
    walletAddress: string | null;
    role: string;
}

export interface AuthResponse {
    user: AuthResponseUser;
    accessToken?: string;
}

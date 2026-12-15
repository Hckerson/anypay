export const IDENTITY_TILE = [
    "border-identity-1-edge bg-identity-1-light text-identity-1",
    "border-identity-2-edge bg-identity-2-light text-identity-2",
    "border-identity-3-edge bg-identity-3-light text-identity-3",
    "border-identity-4-edge bg-identity-4-light text-identity-4",
    "border-identity-5-edge bg-identity-5-light text-identity-5",
    "border-identity-6-edge bg-identity-6-light text-identity-6",
    "border-identity-7-edge bg-identity-7-light text-identity-7",
    "border-identity-8-edge bg-identity-8-light text-identity-8",
] as const;

const hash = (input: string) => {
    let h = 0;
    for (let i = 0; i < input.length; i++) h = (Math.imul(h, 31) + input.charCodeAt(i)) >>> 0;
    return h;
};

export const identityTile = (name: string): string => IDENTITY_TILE[hash(name) % IDENTITY_TILE.length];

export const identityIndex = (name: string): number => (hash(name) % IDENTITY_TILE.length) + 1;

const USER_REJECTED_CODE = 4001;

const REJECTION_TEXT = /reject|denied|declin|cancel/i;

const codeOf = (value: unknown): unknown =>
    typeof value === "object" && value !== null && "code" in value ? value.code : undefined;

const messageOf = (value: unknown): string => (value instanceof Error ? value.message : "");

export const isRejection = (error: unknown): boolean => {
    const inner = typeof error === "object" && error !== null && "error" in error ? error.error : undefined;
    return [error, inner].some(
        (candidate) => codeOf(candidate) === USER_REJECTED_CODE || REJECTION_TEXT.test(messageOf(candidate)),
    );
};

export const toBase64 = (bytes: Uint8Array): string => {
    let binary = "";
    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
    });
    return btoa(binary);
};

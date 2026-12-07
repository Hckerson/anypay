import { randomTestCode } from "@/lib/buyer-flow/pay/test-mode-storage";

export function randomInteger(minimum: number, maximum: number): number {
    const bytes = crypto.getRandomValues(new Uint32Array(1));
    return minimum + (bytes[0] % (maximum - minimum + 1));
}

export function delay(minimum: number, maximum: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, randomInteger(minimum, maximum)));
}

export function simulatedReference(): string {
    return randomTestCode(44);
}

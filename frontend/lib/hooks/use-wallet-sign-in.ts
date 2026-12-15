import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { walletSignIn } from "@/lib/actions/wallet-sign-in";
import { announce } from "@/lib/announce";
import { apiClient } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { WalletNonceResponseDto, WalletVerifyDto } from "@/lib/contract/schemas";
import { SIGN_IN_STATE, type WalletSignInState, WALLET_SIGN_IN_COPY } from "@/lib/wallet/connect-copy";
import { clearWalletError } from "@/lib/wallet/errors";
import { isRejection, toBase64 } from "@/lib/wallet/sign-in";

export function useWalletSignIn() {
    const { publicKey, wallet, signIn, signMessage } = useWallet();
    const router = useRouter();
    const [state, setState] = useState<WalletSignInState>(SIGN_IN_STATE.idle);
    const name = wallet?.adapter.name ?? "";
    const supported = Boolean(signIn ?? signMessage);

    const signedOutput = async (address: string): Promise<WalletVerifyDto> => {
        const { data } = await apiClient.request<WalletNonceResponseDto>(routes.authWalletNonce(), "POST", { address });
        const { input, messageText } = data;
        if (signIn) {
            const output = await signIn(input);
            return {
                nonce: input.nonce,
                address: output.account.address,
                publicKey: toBase64(new Uint8Array(output.account.publicKey)),
                signedMessage: toBase64(output.signedMessage),
                signature: toBase64(output.signature),
            };
        }
        if (!signMessage || !publicKey) throw new Error(WALLET_SIGN_IN_COPY.message.unsupported(name));
        const message = new TextEncoder().encode(messageText);
        return {
            nonce: input.nonce,
            address,
            publicKey: toBase64(publicKey.toBytes()),
            signedMessage: toBase64(message),
            signature: toBase64(await signMessage(message)),
        };
    };

    const settle = (next: WalletSignInState) => {
        setState(next);
        const message = WALLET_SIGN_IN_COPY.message[next](name);
        if (message) announce(message, "assertive");
    };

    const start = async () => {
        const address = publicKey?.toBase58();
        if (!address || !supported) return settle(SIGN_IN_STATE.unsupported);
        setState(SIGN_IN_STATE.pending);
        let output: WalletVerifyDto;
        try {
            output = await signedOutput(address);
        } catch (error) {
            clearWalletError();
            return settle(isRejection(error) ? SIGN_IN_STATE.rejected : SIGN_IN_STATE.failed);
        }
        const result = await walletSignIn(output).catch(() => null);
        if (!result) return settle(SIGN_IN_STATE.failed);
        if (!result.ok) return settle(result.state);
        announce(WALLET_SIGN_IN_COPY.signedIn);
        router.replace(result.home);
        router.refresh();
    };

    return { state, supported, start, reset: () => setState(SIGN_IN_STATE.idle) };
}

export type WalletSignInControl = ReturnType<typeof useWalletSignIn>;

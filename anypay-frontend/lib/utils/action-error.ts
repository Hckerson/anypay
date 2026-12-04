export class ActionError extends Error {
    constructor(
        readonly status: number,
        message: string,
    ) {
        super(message);
    }
}

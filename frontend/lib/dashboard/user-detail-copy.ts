export const USER_DETAIL_COPY = {
    title: "User details",
    metaTitle: (name: string) => `${name} · Users`,
    metaDescription: "One AnyPay user's record, role and status, with the actions an admin can take on them.",
    back: "All users",
    record: "Record",
    facts: {
        email: "Email",
        phone: "Phone",
        bio: "Bio",
        updated: "Updated",
    },
    statusFor: (name: string, label: string) => `Status for ${name}: ${label}`,
    statusMenu: "Account status",
    roleMenu: "Role",
    statuses: {
        ACTIVE: "Can sign in and use AnyPay.",
        PENDING: "Invited and hasn't signed in yet.",
        SUSPENDED: "Signed out and can't sign in until reactivated.",
    },
    pendingToast: (name: string) => `${name} set to pending`,
    selfNoDelete: "You can't remove your own account. Another admin can.",
    selfConfirm: {
        demote: {
            title: "Make yourself a member?",
            body: "You lose Users, Sign-ups and every other admin page as soon as this saves. Only another admin can make you an admin again.",
            keep: "Keep admin",
            confirm: "Make me a member",
        },
        SUSPENDED: {
            title: "Suspend your own account?",
            body: "Your sessions are signed out and you can't sign back in. Only another admin can reactivate you.",
            keep: "Keep my account active",
            confirm: "Suspend me",
        },
        PENDING: {
            title: "Set your own account to pending?",
            body: "You're treated as someone who hasn't joined yet and may lose access. Only another admin can set you back to active.",
            keep: "Keep my account active",
            confirm: "Set me to pending",
        },
    },
    remove: {
        title: (name: string) => `Remove ${name}?`,
        body: "They lose access right away and this can't be undone. Bills and payments they made stay. To confirm, type",
        label: (by: "name" | "email" | "wallet") =>
            by === "wallet" ? "Their wallet address" : by === "email" ? "Their email" : "Their full name",
        cancel: "Cancel",
        confirm: "Remove user",
        removed: (name: string) => `${name} removed. Their bills and payments stay.`,
        gone: "That user was already removed.",
    },
    error: { title: "We couldn't load this user" },
} as const;

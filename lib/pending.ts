// Client-only hand-off from the homepage box to /try (survives client-side navigation, not a hard refresh)
export const pending: { jd: string; file: File | null; text: string } = { jd: '', file: null, text: '' };

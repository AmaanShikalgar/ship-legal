import posthog from 'posthog-js';

if (typeof window !== 'undefined') {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: 'https://us.i.posthog.com',
    session_recording: { maskAllInputs: false },
  });
}

export function identify(user: { id: string; email: string }) {
  posthog.identify(user.id, { email: user.email });
}

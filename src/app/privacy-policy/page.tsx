import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy policy',
  alternates: { canonical: '/privacy-policy' },
};

export default function PrivacyPolicy() {
  return (
    <article className="article">
      <h1 className="headline">Privacy policy</h1>

      <h2>No accounts</h2>
      <p>You don’t sign up or log in to play Idelmer, and we don’t ask for your name or email address.</p>

      <h2>What stays on your device</h2>
      <p>
        Your guesses, hints and time for today’s puzzle are saved in your browser’s local storage, so you can close
        the page and come back. We never receive them. Clearing your browser data erases them.
      </p>

      <h2>Analytics</h2>
      <p>
        We use Google Analytics to understand how many people visit and how the site is used. It sets cookies and
        collects information such as your approximate location, device type and the pages you view. Google processes
        this data under <a href="https://policies.google.com/privacy">its own privacy policy</a>. You can block it with
        your browser settings or with{' '}
        <a href="https://tools.google.com/dlpage/gaoptout">Google’s opt-out add-on</a>.
      </p>
      <p>
        We also use Vercel Web Analytics, which counts page views without cookies. It records details such as the page,
        the site you came from, your country and your device type. See{' '}
        <a href="https://vercel.com/docs/analytics/privacy-policy">how Vercel handles this data</a>.
      </p>

      <h2>Sharing your result</h2>
      <p>
        Your picture is drawn in your browser and goes nowhere unless you share it. When you post it to another
        service, that service’s privacy policy applies.
      </p>

      <h2>Contact us</h2>
      <p>
        Questions about this policy? Write to <a href="mailto:team@idelmer.com">team@idelmer.com</a>.
      </p>
    </article>
  );
}

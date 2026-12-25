import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms and conditions',
  alternates: { canonical: '/terms-and-conditions' },
};

export default function TermsAndConditions() {
  return (
    <article className="article">
      <h1 className="headline">Terms and conditions</h1>
      <p>These terms outline the rules and regulations for the use of Idelmer.</p>

      <h2>User responsibilities</h2>
      <p>
        By accessing this website, we assume you accept these terms and conditions. Do not continue to use Idelmer if
        you do not agree to all of the terms and conditions stated on this page.
      </p>

      <h2>Prohibited activities</h2>
      <p>
        You are prohibited from using the site or its content: (a) for any unlawful purpose; (b) to solicit others to
        perform or participate in any unlawful acts; (c) to violate any international, federal, provincial or state
        regulations, rules, laws, or local ordinances.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        In no event shall Idelmer, nor any of its officers, directors and employees, be liable for anything arising
        out of or in any way connected with your use of this website.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms will be governed by and interpreted in accordance with the laws of the State of California, and
        you submit to the non-exclusive jurisdiction of the state and federal courts located in California for the
        resolution of any disputes.
      </p>

      <h2>Contact us</h2>
      <p>
        Questions about these terms? Write to <a href="mailto:team@idelmer.com">team@idelmer.com</a>.
      </p>
    </article>
  );
}

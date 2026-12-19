import Link from 'next/link';

export const metadata = { title: 'Page not found | Wild Vegan' };

export default function NotFound() {
  return (
    <main className="nf">
      <img src="/img/logo-cream.webp" alt="Wild Vegan" width="516" height="286" />
      <h1>This dish isn’t on the menu</h1>
      <p>The page you were looking for has moved. The whole menu, our drinks and reservations are on one page now.</p>
      <Link className="btn" href="/" prefetch={false}>Back to Wild Vegan</Link>
    </main>
  );
}

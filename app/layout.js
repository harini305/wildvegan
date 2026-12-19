import '@fontsource/gloock/400.css';
import '@fontsource-variable/kumbh-sans/wght.css';
import './globals.css';

export const metadata = {
  title: 'Wild Vegan: healthy vegan food made with medicinal herbs, Ubud',
  description: 'Organic, 100% plant-based restaurant on Jl. Sugriwa No.16 in central Ubud. Cooked and raw dishes, house ferments, herbal teas and sugar-free desserts. Open daily 10:00–22:00.',
};
export const viewport = { themeColor: '#1E3A22' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import { Outlet, Links, Meta, ScrollRestoration, Scripts } from 'react-router';
import type { Route } from './+types/root';

import BasicCard from './components/Card/BaseCard/BaseCard';
import avatar1EmmaW from '../images/avatars/avatar1-EmmaW.jpg';
import { Pencil } from 'lucide-react';
import BasicButton from './components/Buttons/BasicButton/BasicButton';
import BasicNav from './components/navbars/navbar/BasicNav';
import PlayCard from './components/Card/PlayCard/PlayCard';
import NavCard from './components/Card/NavCard/NavCard';
import { Gamepad2, ChartNoAxesColumn, Users, MapPin } from 'lucide-react';
import LiveMatch from './components/Card/LiveMatch/LiveMatch';

import './app.css';
import InputField from './components/Fields/InputFields/InputField';

// Voeg fonts of extra styles toe via <Links> als dat nodig is
export const links: Route.LinksFunction = () => [
  // app.css blijft geladen
  { rel: 'stylesheet', href: '/app.css' },

  // Preconnect voor Google Fonts
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },

  // De stylesheet zelf
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <div onClick={() => alert('Root div clicked!')}>
      <Outlet />
      <NavCard Icon={<Gamepad2 />} Color="Blue" Name="Spelvarianten" Subtext="6 varinaten" />
      <div onClick={() => console.log('Parent div clicked!')}>
        <PlayCard Icon={<ChartNoAxesColumn />} Color="BlueRed" Name="Statistieken" Subtext="Bekijk je voortgang" />
        <PlayCard Icon={<span>🎲</span>} Color="Orange" Name="Test Card" Subtext="Klik om te activeren" />
      </div>
      <LiveMatch text="Live Match" subtext="Team vs Team - 04:30 " />
      
    </div>
  );
}

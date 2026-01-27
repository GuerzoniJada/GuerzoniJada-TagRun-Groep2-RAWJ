import type { Route } from './+types/login';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import '../styles/login.css';
import InputField from '../components/Fields/InputFields/InputField';
import '../components/Fields/InputFields/InputField.css';
import BasicButton from '../components/Buttons/BasicButton/BasicButton';
import '../components/Buttons/BasicButton/BasicButton.css';
import { createUser, findUserByEmail, pickRandomAvatarPath, updateUserBraceletId } from '../services/api';
import LoadingScreen from '../components/Loading/LoadingScreen';
import '../components/Loading/LoadingScreen.css';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'TagRun - Login' }, { name: 'description', content: 'Geef je naam in om te spelen' }];
}

export default function Home() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [naam, setNaam] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [braceletId, setBraceletId] = useState<string | null>(null);
  const [emailTouched, setEmailTouched] = useState(false);
  const [showInitialLoading, setShowInitialLoading] = useState(false);

  // Extract bracelet ID from URL on mount
  useEffect(() => {
    const id = searchParams.get('bracelet_id');
    if (id) {
      // Toon loading screen als er een bracelet_id is
      setShowInitialLoading(true);

      // Verwijder colons uit de bracelet_id
      const cleanedId = id.replace(/:/g, '');
      setBraceletId(cleanedId);
      console.log('[Login] Bandje ID uit URL:', cleanedId);

      // Verberg loading screen na een korte delay
      setTimeout(() => {
        setShowInitialLoading(false);
      }, 1500);
    }
  }, [searchParams]);

  const isEmailValid = email.includes('@') && email.includes('.');
  const isFormValid = naam.trim() !== '' && email.trim() !== '' && isEmailValid;

  // Functie die wordt aangeroepen wanneer op "Speel" wordt geklikt
  const handleSubmit = async () => {
    if (!isFormValid) return;

    setIsLoading(true);
    setError(null);

    try {
      console.log('[Login] Controleren of user al bestaat:', { naam, email });

      // Zoek user op basis van email
      const existingUser = await findUserByEmail(email);

      let userId: number;
      let userAvatar: string;
      let userName: string;

      if (existingUser) {
        // User bestaat al
        console.log('[Login] User al gevonden met ID:', existingUser.userid);
        userId = existingUser.userid;
        userName = existingUser.name;
        // Gebruik avatar van bestaande user of genereer random
        userAvatar = existingUser.avatar_path || pickRandomAvatarPath();

        // Update bracelet_id als deze beschikbaar is
        if (braceletId) {
          console.log('[Login] Updating bracelet_id voor bestaande user:', braceletId);
          await updateUserBraceletId(userId, email, userName, userAvatar, braceletId);
        }
      } else {
        // Nieuwe user
        console.log('[Login] Nieuwe user aanmaken');
        const avatarPath = pickRandomAvatarPath();
        userId = await createUser(naam, email, avatarPath, braceletId || undefined);
        userName = naam;
        userAvatar = avatarPath;
        console.log('[Login] User succesvol aangemaakt met ID:', userId);
      }

      // Sla user op in localStorage
      localStorage.setItem('tagrunUser', JSON.stringify({ id: userId, name: userName, email, avatar: userAvatar }));

      console.log('[Login] User opgeslagen in localStorage met ID:', userId);

      // Navigeer naar scoreboard
      navigate('/scoreboard');
    } catch (err) {
      console.error('[Login] Fout bij login:', err);
      setError('Kon geen verbinding maken met de server. Probeer het later opnieuw.');
      setIsLoading(false);
    }
  };

  return (
    <div className="home-page">
      {showInitialLoading && <LoadingScreen message="Bandje herkend! De eerste keer kan het even duren, onze excuses!" />}
      <div className="login-container">
        {/* Logo */}
        <div className="logo-container">
          <img src="/images/logo.svg" alt="TagRun Logo" className="logo" />
        </div>

        {/* Titel */}
        <h4 className="login-title">Geef je naam in om te spelen</h4>

        {/* Input Fields */}
        <div className="login-form">
          <InputField label="Naam" placeholder="Emma W." value={naam} onChange={(e) => setNaam(e.target.value)} />
          <div>
            <InputField
              label="Email"
              type="email"
              placeholder="Emma.walter@gmail.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailTouched(true);
              }}
              error={emailTouched && email.length > 0 && !isEmailValid}
              errorMessage="Geef een geldig email in"
            />
            <p className="no-email-subtext">* U ontvangt geen emails van ons.</p>
          </div>
        </div>

        {/* Error melding */}
        {error && <p style={{ color: '#dc3545', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}

        {/* Speel Button */}
        <BasicButton Text={isLoading ? 'Laden...' : 'Speel'} onClick={handleSubmit} disabled={!isFormValid || isLoading} />

        <div className="logo-howest-container">
          <img src="/images/howest-hogeschool-logo-poweredby 2.svg" alt="TagRun Logo" className="logo" />
        </div>
      </div>
    </div>
  );
}

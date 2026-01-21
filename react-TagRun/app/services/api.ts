// Haal de beste run op van een user
export async function getBestRun(userId: number): Promise<any | null> {
  let lastError: Error | null = null;
  for (const baseUrl of API_URLS) {
    try {
      const response = await fetch(`${baseUrl}/users/${userId}/best_run`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.best_run || null;
    } catch (error) {
      lastError = error as Error;
    }
  }
  throw new Error(`Kon beste run niet ophalen. Laatste fout: ${lastError?.message}`);
}
// Haal alle runs op van een user
export async function getAllUserRuns(userId: number): Promise<any[]> {
  let lastError: Error | null = null;
  for (const baseUrl of API_URLS) {
    try {
      const response = await fetch(`${baseUrl}/users/${userId}/runs`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.user_runs || [];
    } catch (error) {
      lastError = error as Error;
    }
  }
  throw new Error(`Kon geen runs ophalen. Laatste fout: ${lastError?.message}`);
}

// Haal logs op van een specifieke run (correcte URL)
export async function getLogsByRunId(userId: number, runId: number): Promise<any[]> {
  let lastError: Error | null = null;
  for (const baseUrl of API_URLS) {
    try {
      const response = await fetch(`${baseUrl}/logs/${userId}/runs/${runId}`);
      if (response.status === 404) {
        return [];
      }
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.logs || [];
    } catch (error) {
      lastError = error as Error;
    }
  }
  throw new Error(`Kon geen logs ophalen. Laatste fout: ${lastError?.message}`);
}

// API Service voor communicatie met de backend

// TypeScript types
export interface User {
  email: string;
  name: string;
  avatar_path: string;
}

export interface UserResponse {
  new_user: number; // user ID
}

// API URLs
const API_URLS = [
  // 'http://localhost:8000',
  // 'http://172.30.11.35:8000'
  'http://172.30.248.104:8000' 

];

const AVATAR_BASE_PATH = '/images/avatars';
const AVATAR_FILES = [
 '/images/avatars/avatar-1.jpg',
    '/images/avatars/avatar-2.jpg',
    '/images/avatars/avatar-3.jpg',
    '/images/avatars/avatar-4.jpg',
    '/images/avatars/avatar-5.jpg',
    '/images/avatars/avatar-6.jpg',
    '/images/avatars/avatar-7.jpg',
    '/images/avatars/avatar-8.jpg',
    '/images/avatars/avatar-9.jpg',
    '/images/avatars/avatar-10.jpg',
    '/images/avatars/avatar-11.jpg',
    '/images/avatars/avatar-12.jpg',
    '/images/avatars/avatar-13.jpg',
    '/images/avatars/avatar-14.jpg',
    '/images/avatars/avatar-15.jpg',
    '/images/avatars/avatar-16.jpg',
    '/images/avatars/avatar-17.jpg',
    '/images/avatars/avatar-18.jpg',
    '/images/avatars/avatar-19.jpg',
    '/images/avatars/avatar-20.jpg',
    '/images/avatars/avatar-21.jpg',
    '/images/avatars/avatar-22.jpg',
    '/images/avatars/avatar-23.jpg',
    '/images/avatars/avatar-24.jpg',
    '/images/avatars/avatar-25.jpg',
    '/images/avatars/avatar-26.jpg',
    '/images/avatars/avatar-27.jpg',
    '/images/avatars/avatar-28.jpg',
    '/images/avatars/avatar-29.jpg',
    '/images/avatars/avatar-30.jpg',
    '/images/avatars/avatar-31.jpg',
];

export function pickRandomAvatarPath(): string {
  const randomFile = AVATAR_FILES[Math.floor(Math.random() * AVATAR_FILES.length)];
  return `${AVATAR_BASE_PATH}/${randomFile}`;
}

/**
 * Maakt een nieuwe user aan in de database
 * Probeert eerst localhost, dan de externe URL als fallback
 * 
 * @param name - Naam van de gebruiker
 * @param email - Email van de gebruiker
 * @returns Promise met de nieuwe user ID
 */
export async function createUser(name: string, email: string, avatarPath?: string): Promise<number> {
  const userData: User = {
    email,
    name,
    avatar_path: avatarPath ?? pickRandomAvatarPath(),
  };

  let lastError: Error | null = null;

  // Probeer elke URL
  for (const baseUrl of API_URLS) {
    try {
      console.log(`[API] Proberen te connecteren met ${baseUrl}/users`);
      
      const response = await fetch(`${baseUrl}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: UserResponse = await response.json();
      console.log(`[API] User aangemaakt met ID: ${data.new_user}`);
      return data.new_user;

    } catch (error) {
      console.warn(`[API] Fout bij ${baseUrl}:`, error);
      lastError = error as Error;
      // Ga door naar de volgende URL
    }
  }

  // Als alle URLs gefaald hebben
  throw new Error(`Kon geen verbinding maken met de backend. Laatste fout: ${lastError?.message}`);
}

// Haal alle users op
export async function getAllUsers(): Promise<any[]> {
  let lastError: Error | null = null;
  for (const baseUrl of API_URLS) {
    try {
      console.log(`[API] Proberen gebruikers op te halen van ${baseUrl}/users`);
      const response = await fetch(`${baseUrl}/users`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log(`[API] ${data.users?.length || 0} gebruikers opgehaald`);
      return data.users || [];
    } catch (error) {
      lastError = error as Error;
    }
  }
  throw new Error(`Kon gebruikers niet ophalen. Laatste fout: ${lastError?.message}`);
}

// Zoek user op basis van email
export async function findUserByEmail(email: string): Promise<any | null> {
  try {
    const users = await getAllUsers();
    const user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      console.log(`[API] User gevonden met email ${email}:`, user);
    } else {
      console.log(`[API] Geen user gevonden met email ${email}`);
    }
    return user || null;
  } catch (error) {
    console.error('[API] Fout bij zoeken user:', error);
    return null;
  }
}

// Haal alle bracelets op
export async function getAllBracelets(): Promise<any[]> {
  let lastError: Error | null = null;
  for (const baseUrl of API_URLS) {
    try {
      const response = await fetch(`${baseUrl}/bracelets`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.bracelets || [];
    } catch (error) {
      lastError = error as Error;
    }
  }
  throw new Error(`Kon bracelets niet ophalen. Laatste fout: ${lastError?.message}`);
}

// Verwijder een bracelet (koppel los van gebruiker)
export async function deleteBracelet(braceletId: string): Promise<void> {
  let lastError: Error | null = null;
  for (const baseUrl of API_URLS) {
    try {
      const response = await fetch(`${baseUrl}/bracelets/${braceletId}`, {
        method: 'PUT',
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return;
    } catch (error) {
      lastError = error as Error;
    }
  }
  throw new Error(`Kon bracelet niet verwijderen. Laatste fout: ${lastError?.message}`);
}

// Reset alle bracelets
export async function resetAllBracelets(): Promise<void> {
  let lastError: Error | null = null;
  for (const baseUrl of API_URLS) {
    try {
      const response = await fetch(`${baseUrl}/bracelets_reset`, {
        method: 'PUT',
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return;
    } catch (error) {
      lastError = error as Error;
    }
  }
  throw new Error(`Kon bracelets niet resetten. Laatste fout: ${lastError?.message}`);
}

// Haal de runs van de huidige sessie op
export async function getCurrentSessionRuns(): Promise<any[]> {
  let lastError: Error | null = null;
  for (const baseUrl of API_URLS) {
    try {
      const response = await fetch(`${baseUrl}/runs/current_session`);
      if (response.status === 404 || response.status === 422) {
        return [];
      }
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log('[API] getCurrentSessionRuns - Volledige response:', data);
      console.log('[API] getCurrentSessionRuns - Eerste run:', data.runs?.[0] || data[0]);
      return data.runs || data || [];
    } catch (error) {
      lastError = error as Error;
    }
  }
  console.warn(`Kon huidige sessie runs niet ophalen. Laatste fout: ${lastError?.message}`);
  return [];
}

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
      // 404 en 422 betekenen dat er geen runs zijn
      if (response.status === 404 || response.status === 422) {
        return [];
      }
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
export const API_URLS = [
  'http://172.30.248.104:8000',
  'http://localhost:8000'
];

const AVATAR_BASE_PATH = '/images/avatars';
const AVATAR_FILES = [
    'avatar-1.jpg',
    'avatar-2.jpg',
    'avatar-3.jpg',
    'avatar-4.jpg',
    'avatar-5.jpg',
    'avatar-6.jpg',
    'avatar-7.jpg',
    'avatar-8.jpg',
    'avatar-9.jpg',
    'avatar-10.jpg',
    'avatar-11.jpg',
    'avatar-12.jpg',
    'avatar-13.jpg',
    'avatar-14.jpg',
    'avatar-15.jpg',
    'avatar-16.jpg',
    'avatar-17.jpg',
    'avatar-18.jpg',
    'avatar-19.jpg',
    'avatar-20.jpg',
    'avatar-21.jpg',
    'avatar-22.jpg',
    'avatar-23.jpg',
    'avatar-24.jpg',
    'avatar-25.jpg',
    'avatar-26.jpg',
    'avatar-27.jpg',
    'avatar-28.jpg',
    'avatar-29.jpg',
    'avatar-30.jpg',
    'avatar-31.jpg',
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
 * @param avatarPath - Avatar pad van de gebruiker
 * @param braceletId - Optional bandje ID
 * @returns Promise met de nieuwe user ID
 */
export async function createUser(name: string, email: string, avatarPath?: string, braceletId?: string): Promise<number> {
  const userData: any = {
    email,
    name,
    avatar_path: avatarPath ?? pickRandomAvatarPath(),
  };

  // Voeg bracelet_id toe als deze beschikbaar is
  if (braceletId) {
    userData.bracelet_id = braceletId;
  }

  let lastError: Error | null = null;

  // Probeer elke URL
  for (const baseUrl of API_URLS) {
    try {
      console.log(`[API] Proberen te connecteren met ${baseUrl}/users`, userData);
      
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

/**
 * Update de bracelet_id van een bestaande user
 * 
 * @param userId - ID van de user
 * @param email - Email van de user
 * @param name - Naam van de user
 * @param avatarPath - Avatar pad van de user
 * @param braceletId - De bandje ID om op te slaan
 * @returns Promise met succes status
 */
export async function updateUserBraceletId(userId: number, email: string, name: string, avatarPath: string, braceletId: string): Promise<boolean> {
  const userData: any = {
    email,
    name,
    avatar_path: avatarPath,
    bracelet_id: braceletId
  };

  let lastError: Error | null = null;

  for (const baseUrl of API_URLS) {
    try {
      console.log(`[API] Updating user ${userId} met bracelet_id`, userData);
      
      const response = await fetch(`${baseUrl}/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      console.log(`[API] User ${userId} updated met bracelet_id`);
      return true;

    } catch (error) {
      console.warn(`[API] Fout bij ${baseUrl}:`, error);
      lastError = error as Error;
    }
  }

  console.error(`Kon bracelet_id niet bijwerken. Laatste fout: ${lastError?.message}`);
  return false;
}

// Session reset - clears active_users and current session runs
export async function resetSession(): Promise<boolean> {
  let lastError: Error | null = null;
  
  for (const baseUrl of API_URLS) {
    try {
      const response = await fetch(`${baseUrl}/bracelets_reset`, {
        method: 'PUT',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      console.log('[API] Session reset successful - active users cleared');
      return true;
    } catch (error) {
      console.warn(`[API] Error at ${baseUrl}:`, error);
      lastError = error as Error;
    }
  }

  console.error(`Could not reset session. Last error: ${lastError?.message}`);
  return false;
}
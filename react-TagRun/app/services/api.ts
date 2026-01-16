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

/**
 * Maakt een nieuwe user aan in de database
 * Probeert eerst localhost, dan de externe URL als fallback
 * 
 * @param name - Naam van de gebruiker
 * @param email - Email van de gebruiker
 * @returns Promise met de nieuwe user ID
 */
export async function createUser(name: string, email: string): Promise<number> {
  const userData: User = {
    email: email,
    name: name,
    avatar_path: null // voorlopig null, later kunnen we avatars toevoegen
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

// Custom React Hook voor Socket.IO
import { useEffect, useState, useCallback } from 'react';
import { socket, connectSocket, disconnectSocket } from '~/services/socket';

/**
 * Custom hook voor Socket.IO connectie en event handling
 * 
 * @param eventName - Naam van het event om naar te luisteren (optioneel)
 * @param callback - Callback functie die wordt aangeroepen wanneer het event binnenkomt (optioneel)
 * @returns Object met socket instance en connection status
 * 
 * @example
 * // Luisteren naar score updates
 * const { isConnected } = useSocket('score_update', (data) => {
 *   console.log('Nieuwe score:', data);
 *   setScores(data.scores);
 * });
 */
export function useSocket(eventName?: string, callback?: (data: any) => void) {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect de socket wanneer het component mount
    console.log('[useSocket] Component gemount, connecten met socket...');
    connectSocket();

    // Update de connection status
    const handleConnect = () => {
      console.log('[useSocket] Socket verbonden!');
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      console.log('[useSocket] Socket verbroken!');
      setIsConnected(false);
    };

    // Registreer de event listeners
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // Check of we al verbonden zijn
    if (socket.connected) {
      setIsConnected(true);
    }

    // Cleanup functie: disconnect en verwijder listeners wanneer component unmount
    return () => {
      console.log('[useSocket] Component unmount, opruimen...');
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      // Disconnect alleen als er geen andere components de socket gebruiken
      // (in een echte app zou je hier een reference counter kunnen gebruiken)
      disconnectSocket();
    };
  }, []);

  // Luister naar custom events (zoals 'score_update', 'player_finished', etc.)
  useEffect(() => {
    if (eventName && callback) {
      console.log(`[useSocket] Luisteren naar event: ${eventName}`);
      
      // Wrapper functie om data te loggen voor debugging
      const handleEvent = (data: any) => {
        console.log(`[useSocket] Event ontvangen: ${eventName}`, data);
        callback(data);
      };

      socket.on(eventName, handleEvent);

      // Cleanup: verwijder de event listener
      return () => {
        console.log(`[useSocket] Stop met luisteren naar: ${eventName}`);
        socket.off(eventName, handleEvent);
      };
    }
  }, [eventName, callback]);

  // Hulpfunctie om events naar de server te sturen
  const emit = useCallback((eventName: string, data?: any) => {
    if (socket.connected) {
      console.log(`[useSocket] Event versturen: ${eventName}`, data);
      socket.emit(eventName, data);
    } else {
      console.warn(`[useSocket] ⚠️ Kan event niet versturen, socket niet verbonden: ${eventName}`);
    }
  }, []);

  return {
    socket,
    isConnected,
    emit,
  };
}

export default useSocket;

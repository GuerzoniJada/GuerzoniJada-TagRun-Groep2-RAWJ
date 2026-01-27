import type { Route } from './+types/checkpoints';
import '../styles/checkpoints.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import '../components/navbars/navbar/BasicNav.css';
import CheckpointCard from '~/components/Card/CheckpointCard/CheckpointCard';
import '../components/Card/CheckpointCard/CheckpointCard.css';
import { Info } from 'lucide-react';
import { useState, useEffect } from 'react';
import InfoModal from '../components/Modal/InfoModal';

import socket, { connectSocket } from '../services/socket';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Checkpoints - TagRun' }, { name: 'description', content: 'Admin Checkpoints' }];
}

interface Checkpoint {
  checkpointid: number;
  checkpoint_name: string;
  checkpoint_ip: string | null;
  available: number;
}

export default function Checkpoints() {
  const [infoOpen, setInfoOpen] = useState(false);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCheckpoints = async () => {
      try {
        console.log('[Checkpoints] Fetching checkpoint data...');
        const response = await fetch('http://172.30.248.104:8000/checkpoints');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('[Checkpoints] Data received:', data);
        setCheckpoints(data.checkpoints || []);
        setLoading(false);
      } catch (err) {
        console.error('[Checkpoints] Error fetching data:', err);
        setError((err as Error).message);
        setLoading(false);
      }
    };

    fetchCheckpoints();
    // Connect socket and request checkpoint connection statuses periodically
    connectSocket();

    const onCheckpointConnection = (data: any) => {
      console.log('[Checkpoints] socket checkpoint_connection received', data);
      setCheckpoints(data.checkpoints || []);
      setLoading(false);
    };

    const emitRequest = () => {
      try {
        socket.emit('request_checkpoint_connection');
      } catch (e) {
        console.warn('[Checkpoints] failed to emit request_checkpoint_connection', e);
      }
    };

    socket.on('checkpoint_connection', onCheckpointConnection);
    socket.on('connect', emitRequest);

    // Periodically ask the server for checkpoint connection state
    const intervalId = window.setInterval(() => {
      if (!socket.connected) connectSocket();
      emitRequest();
    }, 3000);

    return () => {
      socket.off('checkpoint_connection', onCheckpointConnection);
      socket.off('connect', emitRequest);
      window.clearInterval(intervalId);
    };
  }, []);

  const handleLocateCheckpoint = async (checkpointId: number) => {
    try {
      console.log(`[Checkpoints] Locating checkpoint ${checkpointId}...`);
      const response = await fetch(`http://172.30.248.104:8000/locate/${checkpointId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log(`[Checkpoints] Locate response:`, data);
    } catch (err) {
      console.error(`[Checkpoints] Error locating checkpoint:`, err);
    }
  };
  return (
    <div className="checkpoints-wrapper">
      <div className="checkpoints-container">
        <div className="page-header">
          <h3 className="page-title">Checkpoints</h3>
          <button className="info-btn" aria-label="informatie" onClick={() => setInfoOpen(true)}>
            <Info className="icon-info" />
          </button>
        </div>
      </div>
      <div className="scroll-container-checkpoints">
        <div className="checkpoints-cards">
          {loading && <p>Loading checkpoints...</p>}
          {error && <p style={{ color: 'red' }}>Error: {error}</p>}
          {!loading && !error && checkpoints.length > 0 && checkpoints.map((checkpoint) => <CheckpointCard key={checkpoint.checkpointid} title={checkpoint.checkpointid === 0 ? 'Knop' : `Checkpoint ${checkpoint.checkpointid}`} status={checkpoint.available === 1 ? 'Verbonden' : 'Niet verbonden'} statusVariant={checkpoint.available === 1 ? 'connected' : 'disconnected'} onAction={() => handleLocateCheckpoint(checkpoint.checkpointid)} />)}
        </div>
      </div>
      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
      <BasicNav />
    </div>
  );
}

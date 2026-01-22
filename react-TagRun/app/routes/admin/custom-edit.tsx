import type { Route } from './+types/custom-edit';
import '../../styles/custom-edit.css';
import { ChevronLeft, Trash2, Plus, Minus, List, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router';
import BasicButton from '~/components/Buttons/BasicButton/BasicButton';
import SuccessModal from '~/components/Modal/SuccessModal';
import { useState, useRef, useEffect } from 'react';
import { useCallback } from 'react';
import { useSocket } from '~/hooks/useSocket';

type ParcourOption = { parcourid: number; name: string };

function CustomSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current) return;
      if (!(e.target instanceof Node)) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  return (
    <div className="custom-select" ref={ref}>
      <button type="button" className={`custom-select-trigger ${open ? 'open' : ''}`} onClick={() => setOpen((v) => !v)}>
        <span className="custom-select-value">{value}</span>
      </button>
      {open && (
        <ul className="custom-select-list" role="listbox">
          {options.map((opt, i) => (
            <li
              key={i}
              role="option"
              className={`custom-select-item ${opt === value ? 'selected' : ''}`}
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
            >
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Custom - TagRun' }, { name: 'description', content: 'Custom playcard editor' }];
}

export default function CustomEdit() {
  const navigate = useNavigate();
  const { emit } = useSocket();

  const [parkourType, setParkourType] = useState('Er op en er over');
  const [parkourNames, setParkourNames] = useState<ParcourOption[]>([]);
  const [selectedParcourId, setSelectedParcourId] = useState<number | null>(null);
  const [isNewParkour, setIsNewParkour] = useState(false);
  const [checkpoints, setCheckpoints] = useState<string[]>(['Checkpoint 1', 'Checkpoint 2', 'Checkpoint 3', 'Checkpoint 4']);
  const MAX_CHECKPOINTS = 5;
  const [maxPlayers, setMaxPlayers] = useState<number>(8);
  const [timeLimit, setTimeLimit] = useState<number>(10);
  const [unlimitedPlayers, setUnlimitedPlayers] = useState<boolean>(false);
  const [unlimitedTime, setUnlimitedTime] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeletedModal, setShowDeletedModal] = useState(false);
  const [isLoadingParcourDetails, setIsLoadingParcourDetails] = useState(false);
  useEffect(() => {
    const fetchParcourNames = async () => {
      try {
        const response = await fetch('http://172.30.248.104:8000/parcours_names', {
          credentials: 'include'
        });
        const data = await response.json();
        const items: ParcourOption[] = data.parcour_names.map((parcour: { parcourid: number; name: string }) => ({
          parcourid: parcour.parcourid,
          name: parcour.name,
        }));
        setParkourNames(items);
        if (items.length > 0) {
          const first = items[0];
          setParkourType(first.name);
          setSelectedParcourId(first.parcourid);
          setName(first.name);
          setIsNewParkour(false);
        }
      } catch (error) {
        console.error('Error fetching parcour names:', error);
      }
    };
    fetchParcourNames();
  }, []);

  useEffect(() => {
    if (!isNewParkour && parkourType) {
      setName(parkourType);
      const found = parkourNames.find((p) => p.name === parkourType);
      setSelectedParcourId(found ? found.parcourid : null);
    } else if (isNewParkour) {
      setName('');
      setSelectedParcourId(null);
    }
  }, [isNewParkour, parkourType, parkourNames]);

  useEffect(() => {
    if (selectedParcourId != null && !isNewParkour) {
      emit('parcour_select', { parcourid: selectedParcourId });

      // Fetch parcour details from API
      setIsLoadingParcourDetails(true);
      fetch(`http://172.30.248.104:8000/custom_info/${selectedParcourId}`, {
        credentials: 'include'
      })
        .then((res) => res.json())
            .then((data) => {
          if (data.parcour && Array.isArray(data.parcour) && data.parcour.length > 0) {
            const items = data.parcour;

            // Sort by place to get correct checkpoint order
            items.sort((a, b) => a.place - b.place);

            // Extract checkpoint ids
            const checkpointIds = items.map((item: any) => `Checkpoint ${item.checkpointid}`);
            setCheckpoints(checkpointIds);

            // Get max_time and max_persons from first item (same for all items of same parcour)
            const firstItem = items[0];
            // If backend uses 0 to indicate no limit, map to unlimited flag
            if (firstItem.max_time === 0) {
              setUnlimitedTime(true);
              setTimeLimit(0);
            } else {
              setUnlimitedTime(false);
              setTimeLimit(Math.ceil(firstItem.max_time / 60)); // Convert seconds to minutes
            }

            if (firstItem.max_persons === 0) {
              setUnlimitedPlayers(true);
              setMaxPlayers(0);
            } else {
              setUnlimitedPlayers(false);
              setMaxPlayers(firstItem.max_persons);
            }
          }
          setIsLoadingParcourDetails(false);
        })
        .catch((error) => {
          console.error('Error fetching parcour details:', error);
          setIsLoadingParcourDetails(false);
        });
    }
  }, [selectedParcourId, isNewParkour, emit]);

  // Form validation
  const isFormValid =
    name.trim() !== '' &&
    checkpoints.length > 0 &&
    (maxPlayers > 0 || unlimitedPlayers) &&
    (timeLimit > 0 || unlimitedTime);
  const canDelete = !isNewParkour && selectedParcourId !== null;

  const handleSave = useCallback(async () => {
    if (!isFormValid) return;

    if (isNewParkour) {
      // Extract checkpoint IDs from "Checkpoint X" format
      const checkpointIds = checkpoints
        .map((cp) => {
          const match = cp.match(/Checkpoint (\d+)/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter((id) => id > 0);

      const body = {
        name: name,
        max_time: unlimitedTime ? 0 : timeLimit * 60, // 0 = no limit
        max_persons: unlimitedPlayers ? 0 : maxPlayers,
        checkpoint_order: JSON.stringify(checkpointIds),
      };

      try {
        const response = await fetch('http://172.30.248.104:8000/parcours', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          throw new Error('Failed to create parcour');
        }

        console.log('New parcour created successfully');
        setShowSavedModal(true);
        setTimeout(() => {
          setShowSavedModal(false);
          navigate('/admin/games');
        }, 1200);
      } catch (error) {
        console.error('Error creating parcour:', error);
        alert('Er is een fout opgetreden bij het opslaan van de parkour');
      }
    } else {
      // Existing parcour update logic
      if (!selectedParcourId) {
        console.error('No parcour selected for update');
        return;
      }

      // Extract checkpoint IDs from "Checkpoint X" format
      const checkpointIds = checkpoints
        .map((cp) => {
          const match = cp.match(/Checkpoint (\d+)/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter((id) => id > 0);

      const body = {
        parcourid: selectedParcourId,
        name: name,
        max_time: unlimitedTime ? 0 : timeLimit * 60, // 0 = no limit
        max_persons: unlimitedPlayers ? 0 : maxPlayers,
        checkpoint_order: JSON.stringify(checkpointIds),
      };

      try {
        const response = await fetch(`http://172.30.248.104:8000/parcours/${selectedParcourId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          throw new Error('Failed to update parcour');
        }

        console.log('Parcour updated successfully');
        setShowSavedModal(true);
        setTimeout(() => {
          setShowSavedModal(false);
          navigate('/admin/games');
        }, 1200);
      } catch (error) {
        console.error('Error updating parcour:', error);
        alert('Er is een fout opgetreden bij het bijwerken van de parkour');
      }
    }
  }, [parkourType, checkpoints, maxPlayers, timeLimit, name, navigate, isFormValid, isNewParkour, selectedParcourId]);

  const handleDelete = useCallback(() => {
    if (!canDelete || !selectedParcourId) return;
    setShowDeleteModal(true);
  }, [canDelete, selectedParcourId]);

  const confirmDelete = useCallback(async () => {
    if (!selectedParcourId) return;

    try {
      const response = await fetch(`http://172.30.248.104:8000/parcours/${selectedParcourId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete parcour');
      }

      console.log('Parcour deleted successfully');
      setShowDeleteModal(false);
      setShowDeletedModal(true);
      setTimeout(() => {
        setShowDeletedModal(false);
        navigate('/admin/games');
      }, 1200);
    } catch (error) {
      console.error('Error deleting parcour:', error);
      setShowDeleteModal(false);
      // Could add error modal here if needed
    }
  }, [selectedParcourId, navigate]);

  const addCheckpoint = () =>
    setCheckpoints((c) => {
      if (c.length >= MAX_CHECKPOINTS) return c;
      const nums = c
        .map((cp) => {
          const m = cp.match(/Checkpoint (\d+)/);
          return m ? parseInt(m[1], 10) : null;
        })
        .filter((n) => n != null) as number[];
      const existing = new Set(nums);
      let missing: number | null = null;
      for (let i = 1; i <= MAX_CHECKPOINTS; i++) {
        if (!existing.has(i)) {
          missing = i;
          break;
        }
      }
      if (missing == null) return c;
      const label = `Checkpoint ${missing}`;
      return [...c, label];
    });
  const removeCheckpoint = (idx: number) => setCheckpoints((c) => c.filter((_, i) => i !== idx));
  const dragSrcIndex = useRef<number | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLLIElement>, index: number) => {
    dragSrcIndex.current = index;
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', String(index));
    } catch {}
    e.currentTarget.classList.add('dragging');
  };

  const handleDragEnd = (e: React.DragEvent<HTMLLIElement>) => {
    dragSrcIndex.current = null;
    e.currentTarget.classList.remove('dragging');
    const els = document.querySelectorAll('.checkpoint-item.drag-over');
    els.forEach((el) => el.classList.remove('drag-over'));
  };

  const handleDragOver = (e: React.DragEvent<HTMLLIElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const target = e.currentTarget;
    // add visual cue
    document.querySelectorAll('.checkpoint-item').forEach((el) => el.classList.remove('drag-over'));
    target.classList.add('drag-over');
  };

  const handleDrop = (e: React.DragEvent<HTMLLIElement>, index: number) => {
    e.preventDefault();
    const srcStr = e.dataTransfer.getData('text/plain');
    const src = srcStr ? parseInt(srcStr, 10) : dragSrcIndex.current;
    if (src == null || isNaN(src)) return;
    if (src === index) return;
    setCheckpoints((prev) => {
      const next = [...prev];
      const [moved] = next.splice(src, 1);
      next.splice(index, 0, moved);
      return next;
    });
    // cleanup
    document.querySelectorAll('.checkpoint-item').forEach((el) => el.classList.remove('drag-over'));
  };

  // Touch handlers for mobile drag
  const touchSrcIndex = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent<HTMLLIElement>, index: number) => {
    touchSrcIndex.current = index;
    dragSrcIndex.current = index;
    const el = e.currentTarget;
    el.classList.add('dragging');
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLLIElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement | null;
    if (!target) return;
    const li = target.closest('.checkpoint-item') as HTMLElement | null;
    document.querySelectorAll('.checkpoint-item').forEach((el) => el.classList.remove('drag-over'));
    if (li) li.classList.add('drag-over');
    e.preventDefault();
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLLIElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement | null;
    let targetIdx: number | null = null;
    if (target) {
      const li = target.closest('.checkpoint-item') as HTMLElement | null;
      if (li && li.parentElement) targetIdx = Array.from(li.parentElement.children).indexOf(li);
    }
    const src = touchSrcIndex.current ?? dragSrcIndex.current;
    if (src == null) return;
    if (targetIdx != null && src !== targetIdx) {
      setCheckpoints((prev) => {
        const next = [...prev];
        const [moved] = next.splice(src, 1);
        next.splice(targetIdx as number, 0, moved);
        return next;
      });
    }
    // cleanup
    document.querySelectorAll('.checkpoint-item').forEach((el) => el.classList.remove('drag-over', 'dragging'));
    touchSrcIndex.current = null;
    dragSrcIndex.current = null;
  };

    // Handlers to allow typing values into the counters
    const handleMaxPlayersChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // strip leading zeros while typing
      const raw = e.target.value.replace(/^0+(?=\d)/, '');
      const v = parseInt(raw === '' ? '0' : raw, 10);
      setMaxPlayers(Number.isNaN(v) ? 0 : v);
    };

    const handleMaxPlayersBlur = () => {
      setMaxPlayers((v) => Math.max(1, v));
    };

    const handleTimeLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/^0+(?=\d)/, '');
      const v = parseInt(raw === '' ? '0' : raw, 10);
      setTimeLimit(Number.isNaN(v) ? 0 : v);
    };

    const handleTimeLimitBlur = () => {
      setTimeLimit((v) => Math.max(1, v));
    };

  return (
    <div className="custom-page">
      <div className="scroll-container-edit">
        <header className="custom-header">
          <button className="back" onClick={() => navigate(-1)} aria-label="Terug">
            <ChevronLeft className="arrow-back-left" />
          </button>
          <h3>Custom</h3>
          <button className="back-displaynone" onClick={() => navigate(-1)} aria-label="Terug">
            <ChevronLeft className="arrow-back-left" />
          </button>
        </header>

        <main className="custom-content">
          <section className="field">
            <h3 className="section-title">Kies een parkour</h3>
            <CustomSelect
              value={isNewParkour ? '+ Nieuwe parkour maken' : parkourType}
              onChange={(v) => {
                if (v === '+ Nieuwe parkour maken') {
                  setIsNewParkour(true);
                  setSelectedParcourId(null);
                  setCheckpoints([]);
                  setMaxPlayers(0);
                  setTimeLimit(0);
                  setName('');
                } else {
                  setIsNewParkour(false);
                  setParkourType(v);
                  const found = parkourNames.find((p) => p.name === v);
                  setSelectedParcourId(found ? found.parcourid : null);
                }
              }}
              options={parkourNames.length > 0 ? ['+ Nieuwe parkour maken', ...parkourNames.map((p) => p.name)] : ['Laden...']}
            />
          </section>

          <section className="checkpoints">
            <h3 className="section-title">Checkpoint volgorde</h3>
            <p className="section-sub">Sleep om de volgorde te veranderen</p>

            <ul className="checkpoint-list">
              {checkpoints.map((cp, i) => (
                <li key={i} className="checkpoint-item" draggable onDragStart={(e) => handleDragStart(e, i)} onDragOver={(e) => handleDragOver(e)} onDrop={(e) => handleDrop(e, i)} onDragEnd={(e) => handleDragEnd(e)} onTouchStart={(e) => handleTouchStart(e, i)} onTouchMove={(e) => handleTouchMove(e)} onTouchEnd={(e) => handleTouchEnd(e)}>
                  <div className="drag-handle" aria-hidden>
                    <List size={16} />
                  </div>
                  <div className="badge">{i + 1}</div>
                  <div className="cp-name">{cp}</div>
                  <button className="cp-delete" onClick={() => removeCheckpoint(i)} aria-label={`Verwijder ${cp}`}>
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>

            {checkpoints.length < MAX_CHECKPOINTS && (
              <button className="add-checkpoint" onClick={addCheckpoint}>
                <Plus size={16} /> Voeg een checkpoint toe
              </button>
            )}
          </section>

          <section className="settings">
            <h3 className="section-title">Spel Instellingen</h3>

            <div className="settings-row">
              <div className="setting-card">
                <label className="small-label">Max spelers</label>
                <div className="counter">
                  <button onClick={() => setMaxPlayers((v) => Math.max(1, v - 1))} className="counter-btn" disabled={unlimitedPlayers}>
                    <Minus />
                  </button>
                  <input className="counter-value" type="number" min={1} value={maxPlayers === 0 ? '' : maxPlayers} onChange={handleMaxPlayersChange} onBlur={handleMaxPlayersBlur} disabled={unlimitedPlayers} aria-label="Max spelers" />
                  <button onClick={() => setMaxPlayers((v) => v + 1)} className="counter-btn" disabled={unlimitedPlayers}>
                    <Plus />
                  </button>
                </div>
                <div className="limit-checkbox">
                  <input
                    id="unlimitedPlayers"
                    type="checkbox"
                    checked={unlimitedPlayers}
                    onChange={(e) => {
                      setUnlimitedPlayers(e.target.checked);
                      if (e.target.checked) setMaxPlayers(0);
                      else setMaxPlayers(1);
                    }}
                  />
                  <label htmlFor="unlimitedPlayers">Geen limiet</label>
                </div>
              </div>

              <div className="setting-card">
                <label className="small-label">Tijd limiet (min)</label>
                <div className="counter">
                  <button onClick={() => setTimeLimit((v) => Math.max(1, v - 1))} className="counter-btn" disabled={unlimitedTime}>
                    <Minus />
                  </button>
                  <input className="counter-value" type="number" min={1} value={timeLimit === 0 ? '' : timeLimit} onChange={handleTimeLimitChange} onBlur={handleTimeLimitBlur} disabled={unlimitedTime} aria-label="Tijd limiet (min)" />
                  <button onClick={() => setTimeLimit((v) => v + 1)} className="counter-btn" disabled={unlimitedTime}>
                    <Plus />
                  </button>
                </div>
                <div className="limit-checkbox">
                  <input
                    id="unlimitedTime"
                    type="checkbox"
                    checked={unlimitedTime}
                    onChange={(e) => {
                      setUnlimitedTime(e.target.checked);
                      if (e.target.checked) setTimeLimit(0);
                      else setTimeLimit(1);
                    }}
                  />
                  <label htmlFor="unlimitedTime">Geen limiet</label>
                </div>
              </div>
            </div>

            <div className="field">
              <label className="label">Parkour naam</label>
              <input className="text-input" placeholder={isNewParkour ? 'Geef je parkour een naam' : ''} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          </section>

          <div className="save-row">
            <button className="delete-button" disabled={!canDelete} onClick={handleDelete}>
              <h4>Verwijder</h4>
            </button>
            <BasicButton Text={'Opslaan'} onClick={handleSave} disabled={!isFormValid} />
          </div>
        </main>
      </div>
      {/* Success modal */}
      {showSavedModal && (
        <div
          className="save-modal"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setShowSavedModal(false);
            navigate('/admin/games');
          }}
        >
          <div className="save-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="save-modal-icon">✓</div>
            <h4>Opgeslagen</h4>
            <p>Custom playcard opgeslagen</p>
            <button
              className="save-modal-close"
              onClick={() => {
                setShowSavedModal(false);
                navigate('/admin/games');
              }}
            >
              Sluiten
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div className="save-modal" role="dialog" aria-modal="true" onClick={() => setShowDeleteModal(false)}>
          <div className="save-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="save-modal-icon" style={{ backgroundColor: 'var(--error-color)' }}>
              <AlertTriangle size={28} />
            </div>
            <h4>Parkour verwijderen?</h4>
            <p>Weet je zeker dat je "{name}" wilt verwijderen?</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
              <button
                className="save-modal-close"
                onClick={() => setShowDeleteModal(false)}
                style={{
                  backgroundColor: '#ccc',
                  border: 'none',
                }}
              >
                Annuleren
              </button>
              <button
                className="save-modal-close"
                onClick={confirmDelete}
                style={{
                  backgroundColor: 'var(--error-color)',
                  border: 'none',
                }}
              >
                Verwijderen
              </button>
            </div>
          </div>
        </div>
      )}

      <SuccessModal
        open={showDeletedModal}
        title="Verwijderd"
        message="Parkour succesvol verwijderd"
        onClose={() => {
          setShowDeletedModal(false);
          navigate('/admin/games');
        }}
      />
    </div>
  );
}

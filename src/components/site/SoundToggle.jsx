import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from '../../contexts/SoundContext';
import { useCopy } from './ui';

/**
 * The global sound switch. Every instance reads and writes the same stored
 * preference, so the navbar, the intro and the archer's dock always agree.
 */
const SoundToggle = ({ className = '', showLabel = false }) => {
  const { enabled, toggle, play } = useSound();
  const c = useCopy();
  const label = enabled ? c.sound.turnOff : c.sound.turnOn;

  return (
    <button
      type="button"
      onClick={() => {
        const turningOn = !enabled;
        toggle();
        if (turningOn) play('click', { force: true });
      }}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className={`group relative inline-flex h-9 items-center justify-center gap-2 rounded-md border border-line-strong text-muted transition-colors duration-150 hover:border-fg/30 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${showLabel ? 'px-3' : 'w-9'} ${enabled ? 'text-accent' : ''} ${className}`}
    >
      {enabled ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
      {enabled && (
        <span aria-hidden className="absolute -right-0.5 -top-0.5 flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-50 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
      )}
      {showLabel && <span className="text-[12px] font-medium">{enabled ? c.sound.on : c.sound.off}</span>}
    </button>
  );
};

export default SoundToggle;

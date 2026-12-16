import React from 'react';
import { useScrambleText } from '../hooks/useScrambleText';

interface ScrambleTextProps {
  text: string;
  durationMs?: number;
  className?: string;
}

export const ScrambleText: React.FC<ScrambleTextProps> = ({ text, durationMs = 420, className }) => {
  const { locked, scrambled, isScrambling } = useScrambleText(text, durationMs);

  if (!isScrambling) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  return (
    <span className={className ? `scramble-text ${className}` : 'scramble-text'}>
      <span className="scramble-locked">{locked}</span>
      {scrambled && <span className="scramble-glyphs">{scrambled}</span>}
    </span>
  );
};

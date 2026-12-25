import React from 'react';

export const Co2e: React.FC<{ className?: string }> = ({ className }) => (
  <span className={className}>
    CO<sub>2</sub>e
  </span>
);

export const Co2: React.FC<{ className?: string }> = ({ className }) => (
  <span className={className}>
    CO<sub>2</sub>
  </span>
);

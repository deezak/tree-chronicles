import React from 'react';
import './LockIcon.css';

const LockIcon = ({ className = '' }) => {
  const image = `url("${process.env.PUBLIC_URL}/locked.png")`;

  return (
    <span
      aria-hidden="true"
      className={`lock-icon ${className}`}
      style={{ WebkitMaskImage: image, maskImage: image }}
    />
  );
};

export default LockIcon;

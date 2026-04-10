import { useState, useEffect } from 'react';
import { User } from 'lucide-react';
import styles from './Avatar.module.css';

export default function Avatar({ src, alt = 'Avatar', size = 'md', className = '' }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div className={`${styles.fallback} ${styles[size]} ${className}`}>
        <User size={size === 'sm' ? 14 : size === 'md' ? 18 : size === 'lg' ? 24 : 32} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`${styles.avatar} ${styles[size]} ${className}`}
      loading="lazy"
      crossOrigin="anonymous"
      onError={() => setHasError(true)}
    />
  );
}

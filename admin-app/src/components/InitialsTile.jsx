import { initials } from '../lib/format';

export default function InitialsTile({ name, image, className = '' }) {
  return image
    ? <img className={`initials-tile ${className}`} src={image} alt={`${name} image`} />
    : <span className={`initials-tile initials-fallback ${className}`} aria-label={name}>{initials(name)}</span>;
}

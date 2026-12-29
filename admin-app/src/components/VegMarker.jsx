export default function VegMarker({ isVeg }) {
  return (
    <span className={`veg-marker ${isVeg ? 'is-veg' : 'is-non-veg'}`}>
      <span className="veg-square" aria-hidden="true"><span /></span>
      {isVeg ? 'Veg' : 'Non-veg'}
    </span>
  );
}

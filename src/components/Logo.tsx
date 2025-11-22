const Logo = ({ className = "w-10 h-10" }: { className?: string }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background Circle */}
      <circle cx="50" cy="50" r="48" fill="url(#gradient)" />
      
      {/* Hotel Building */}
      <rect x="30" y="35" width="40" height="45" fill="white" opacity="0.95" rx="2" />
      
      {/* Windows - 3 rows */}
      <rect x="35" y="40" width="6" height="6" fill="#1a1a1a" rx="1" />
      <rect x="47" y="40" width="6" height="6" fill="#1a1a1a" rx="1" />
      <rect x="59" y="40" width="6" height="6" fill="#1a1a1a" rx="1" />
      
      <rect x="35" y="50" width="6" height="6" fill="#1a1a1a" rx="1" />
      <rect x="47" y="50" width="6" height="6" fill="#1a1a1a" rx="1" />
      <rect x="59" y="50" width="6" height="6" fill="#1a1a1a" rx="1" />
      
      <rect x="35" y="60" width="6" height="6" fill="#1a1a1a" rx="1" />
      <rect x="47" y="60" width="6" height="6" fill="#1a1a1a" rx="1" />
      <rect x="59" y="60" width="6" height="6" fill="#1a1a1a" rx="1" />
      
      {/* Door */}
      <rect x="44" y="70" width="12" height="10" fill="#1a1a1a" rx="1" />
      
      {/* Roof */}
      <path d="M 25 35 L 50 25 L 75 35 Z" fill="#1a1a1a" />
      
      {/* Star/Badge */}
      <circle cx="50" cy="20" r="6" fill="#FFD700" />
      <path
        d="M 50 17 L 51 19.5 L 53.5 19.5 L 51.5 21 L 52 23.5 L 50 22 L 48 23.5 L 48.5 21 L 46.5 19.5 L 49 19.5 Z"
        fill="#1a1a1a"
      />
      
      {/* Gradient Definition */}
      <defs>
        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default Logo;

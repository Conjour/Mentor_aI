import { useEffect, useState } from 'react';

interface WeatherBackgroundProps {
  weatherCode: number;
  temperature: number;
}

export function WeatherBackground({ weatherCode, temperature }: WeatherBackgroundProps) {
  const [particles, setParticles] = useState<Array<{ id: number; left: number; delay: number }>>([]);

  useEffect(() => {
    // Generate particles for rain/snow effects
    if (weatherCode >= 51) {
      const particleCount = weatherCode >= 71 ? 100 : 80; // More particles for snow
      const newParticles = Array.from({ length: particleCount }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
      }));
      setParticles(newParticles);
    } else {
      setParticles([]);
    }
  }, [weatherCode]);

  const getBackgroundStyle = () => {
    // Clear/Sunny
    if (weatherCode === 0) {
      return 'bg-gradient-to-b from-blue-400 via-blue-300 to-blue-200';
    }
    // Partly cloudy
    if (weatherCode <= 3) {
      return 'bg-gradient-to-b from-gray-400 via-gray-300 to-gray-200';
    }
    // Rainy
    if (weatherCode >= 51 && weatherCode <= 67) {
      return 'bg-gradient-to-b from-gray-600 via-gray-500 to-gray-400';
    }
    // Snowy
    if (weatherCode >= 71 && weatherCode <= 77) {
      return 'bg-gradient-to-b from-slate-300 via-slate-200 to-slate-100';
    }
    // Foggy/Misty
    return 'bg-gradient-to-b from-gray-400 via-gray-300 to-gray-200';
  };

  const getRainAnimation = () => {
    if (weatherCode >= 61 && weatherCode <= 67) {
      // Heavy rain
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute w-0.5 h-12 bg-blue-200 opacity-60 animate-rain"
              style={{
                left: `${particle.left}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: '0.5s',
              }}
            />
          ))}
        </div>
      );
    }
    if (weatherCode >= 51 && weatherCode <= 57) {
      // Light rain/drizzle
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute w-0.5 h-8 bg-blue-300 opacity-40 animate-rain"
              style={{
                left: `${particle.left}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: '0.8s',
              }}
            />
          ))}
        </div>
      );
    }
    return null;
  };

  const getSnowAnimation = () => {
    if (weatherCode >= 71 && weatherCode <= 77) {
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute w-2 h-2 bg-white rounded-full opacity-80 animate-snow"
              style={{
                left: `${particle.left}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: '3s',
              }}
            />
          ))}
        </div>
      );
    }
    return null;
  };

  const getSunRays = () => {
    if (weatherCode === 0 && temperature >= 60) {
      return (
        <div className="absolute top-10 right-10 pointer-events-none">
          <div className="relative w-32 h-32">
            <div className="absolute inset-0 bg-yellow-300 rounded-full opacity-40 animate-pulse" />
            <div className="absolute inset-2 bg-yellow-200 rounded-full opacity-50 animate-ping" />
            <div className="absolute inset-4 bg-yellow-100 rounded-full opacity-60" />
          </div>
        </div>
      );
    }
    return null;
  };

  const getClouds = () => {
    if (weatherCode >= 1 && weatherCode <= 3) {
      return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-40 h-20 bg-white opacity-60 rounded-full animate-float" />
          <div className="absolute top-32 right-20 w-48 h-24 bg-white opacity-50 rounded-full animate-float-delay" />
          <div className="absolute top-48 left-1/3 w-36 h-20 bg-white opacity-55 rounded-full animate-float" />
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`fixed inset-0 -z-10 transition-all duration-1000 ${getBackgroundStyle()}`}>
      {getSunRays()}
      {getClouds()}
      {getRainAnimation()}
      {getSnowAnimation()}
    </div>
  );
}

import { useState, useEffect, useMemo } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from 'react-simple-maps';
import { countries } from './constants/countries';
import type { Country } from './constants/countries';

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

function App() {
  const [targetCountry, setTargetCountry] = useState<Country | null>(null);
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [gameState, setGameState] = useState<'playing' | 'correct' | 'wrong'>('playing');
  const [score, setScore] = useState(0);

  const startNewRound = () => {
    const randomIndex = Math.floor(Math.random() * countries.length);
    setTargetCountry(countries[randomIndex]);
    setSelectedCountryId(null);
    setGameState('playing');
  };

  useEffect(() => {
    startNewRound();
  }, []);

  const handleConfirm = () => {
    if (!targetCountry || !selectedCountryId) return;

    if (selectedCountryId === targetCountry.id) {
      setGameState('correct');
      setScore((s) => s + 1);
    } else {
      setGameState('wrong');
    }
  };

  const selectedCountryName = useMemo(() => {
    if (!selectedCountryId) return null;
    return countries.find((c) => c.id === selectedCountryId)?.name || 'Неизвестная страна';
  }, [selectedCountryId]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 font-sans">
      {/* Sidebar: Flag and Stats */}
      <aside className="w-80 bg-white shadow-xl flex flex-col z-10 border-r border-gray-200">
        <div className="p-6 bg-blue-600 text-white">
          <h1 className="text-3xl font-bold m-0">Geo Battle</h1>
          <p className="text-blue-100 mt-1 opacity-80">Угадай страну по флагу</p>
        </div>

        <div className="flex-1 p-6 flex flex-col items-center">
          {targetCountry && (
            <div className="w-full flex flex-col items-center mb-10">
              <span className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-3">Чей это флаг?</span>
              <div className="p-2 bg-white rounded-lg shadow-lg border border-gray-100">
                <img
                  src={`https://flagcdn.com/w320/${targetCountry.alpha2}.png`}
                  alt="Target Flag"
                  className="w-full h-auto max-w-[200px] block"
                />
              </div>
            </div>
          )}

          <div className="w-full space-y-6">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <span className="text-xs text-gray-400 uppercase font-bold block mb-1">Счёт</span>
              <div className="text-3xl font-black text-blue-600">{score}</div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <span className="text-xs text-gray-400 uppercase font-bold block mb-1">Выбрано на карте</span>
              <div className="text-lg font-bold text-gray-800 break-words leading-tight">
                {selectedCountryName || <span className="text-gray-300 font-normal">Ничего не выбрано</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50">
          {gameState === 'playing' ? (
            <button
              onClick={handleConfirm}
              disabled={!selectedCountryId}
              className={`w-full py-4 rounded-2xl text-white text-xl font-bold shadow-lg transition-all transform active:scale-95 ${
                selectedCountryId
                  ? 'bg-green-500 hover:bg-green-600 shadow-green-200'
                  : 'bg-gray-300 cursor-not-allowed shadow-none'
              }`}
            >
              Подтвердить
            </button>
          ) : (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {gameState === 'correct' ? (
                <div className="text-center py-2">
                  <div className="text-4xl mb-1">🎉</div>
                  <p className="text-2xl font-bold text-green-600">Верно!</p>
                </div>
              ) : (
                <div className="text-center py-2">
                  <div className="text-4xl mb-1">❌</div>
                  <p className="text-xl font-bold text-red-600">Ошибка!</p>
                  <p className="text-sm text-gray-500 mt-1">Это был флаг страны:</p>
                  <p className="font-bold text-gray-800 leading-tight">{targetCountry?.name}</p>
                </div>
              )}
              <button
                onClick={startNewRound}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 transition-all transform active:scale-95"
              >
                Далее
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content: Interactive Map */}
      <main className="flex-1 relative bg-[#aadaff]">
        <ComposableMap
          projectionConfig={{
            scale: 140,
            center: [0, 20]
          }}
          className="w-full h-full"
        >
          <ZoomableGroup center={[0, 0]} zoom={1}>
            <Geographies geography={geoUrl}>
              {({ geographies }: { geographies: any[] }) =>
                geographies.map((geo) => {
                  const geoId = geo.id.toString();
                  const isSelected = selectedCountryId === geoId;
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      data-testid={`geo-${geoId}`}
                      onClick={() => {
                        if (gameState === 'playing') {
                          setSelectedCountryId(geoId);
                        }
                      }}
                      style={{
                        default: {
                          fill: isSelected ? '#3b82f6' : '#f5f5f5',
                          outline: 'none',
                          stroke: '#d1d5db',
                          strokeWidth: 0.5,
                        },
                        hover: {
                          fill: isSelected ? '#2563eb' : '#e5e7eb',
                          outline: 'none',
                          stroke: '#9ca3af',
                          strokeWidth: 1,
                          cursor: 'pointer',
                        },
                        pressed: {
                          fill: '#1d4ed8',
                          outline: 'none',
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {/* Floating Instruction */}
        {gameState === 'playing' && !selectedCountryId && (
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-xl border border-white/50 text-blue-800 font-medium animate-bounce">
            Найди страну на карте и нажми на неё
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

import React, { useState, useEffect } from 'react';
import { ExternalLink, Compass, MapPin, Check, RotateCcw, Maximize2, X } from 'lucide-react';
import routeMapImage from '../assets/marathon-route-map.jpg';
import { mediaService } from '../services/api';

export const GOOGLE_MAPS_ROUTE_URL =
  'https://www.google.com/maps/dir/?api=1&origin=Chinmaya+Mission,+Adoni,+Andhra+Pradesh&waypoints=Bheemas+Regency,+Adoni,+Andhra+Pradesh&destination=Chinmaya+Mission,+Adoni,+Andhra+Pradesh';

const WATER_POINTS = [
  {
    number: 1,
    name: 'Devi Nursing Home',
    desc: 'Hydration point',
    embedUrl: 'https://maps.google.com/maps?q=Devi+Nursing+Home+Adoni+Andhra+Pradesh&t=&z=16&ie=UTF8&iwloc=&output=embed',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Devi+Nursing+Home+Adoni+Andhra+Pradesh',
    badgeGradient: 'from-blue-500 to-cyan-500',
    cardBg: 'bg-gradient-to-r from-blue-50/70 via-white to-white',
    cardBorder: 'border-blue-200/80 hover:border-blue-400',
    shadowColor: 'shadow-blue-500/20',
  },
  {
    number: 2,
    name: 'Anna Canteen',
    desc: 'Hydration point',
    embedUrl: 'https://maps.google.com/maps?q=Anna+Canteen+Adoni+Andhra+Pradesh&t=&z=16&ie=UTF8&iwloc=&output=embed',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Anna+Canteen+Adoni+Andhra+Pradesh',
    badgeGradient: 'from-amber-500 to-orange-500',
    cardBg: 'bg-gradient-to-r from-orange-50/70 via-white to-white',
    cardBorder: 'border-orange-200/80 hover:border-orange-400',
    shadowColor: 'shadow-orange-500/20',
  },
  {
    number: 3,
    name: 'Bheemas Regency',
    desc: 'Hydration point',
    embedUrl: 'https://maps.google.com/maps?q=Bheemas+Regency+Adoni+Andhra+Pradesh&t=&z=16&ie=UTF8&iwloc=&output=embed',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bheemas+Regency+Adoni+Andhra+Pradesh',
    badgeGradient: 'from-purple-500 to-indigo-600',
    cardBg: 'bg-gradient-to-r from-purple-50/70 via-white to-white',
    cardBorder: 'border-purple-200/80 hover:border-purple-400',
    shadowColor: 'shadow-purple-500/20',
  },
];

export const MarathonRouteMap = ({ className = '' }) => {
  const [selectedPointNumber, setSelectedPointNumber] = useState(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [mapSrc, setMapSrc] = useState(routeMapImage);

  useEffect(() => {
    let isMounted = true;
    mediaService
      .getPublicMedia({ pageName: 'Marathon', section: 'Route Map' })
      .then((res) => {
        const items = res?.data?.success && Array.isArray(res.data.data) ? res.data.data : [];
        const active = items.find((item) => item?.url);
        if (isMounted && active?.url) {
          setMapSrc(active.url);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const activePoint = WATER_POINTS.find((p) => p.number === selectedPointNumber);
  const currentDirectionsUrl = activePoint ? activePoint.mapUrl : GOOGLE_MAPS_ROUTE_URL;

  useEffect(() => {
    if (!isZoomOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsZoomOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomOpen]);

  const handleCardClick = (pointNumber) => {
    setSelectedPointNumber((prev) => (prev === pointNumber ? null : pointNumber));
  };

  return (
    <div className={`w-full max-w-6xl mx-auto ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          <div className="w-full h-full rounded-3xl overflow-hidden border border-[var(--border-color)] shadow-xl bg-white flex flex-col">
            <div className="px-3.5 sm:px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {activePoint ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping shrink-0" />
                    <span className="text-xs font-bold truncate">{activePoint.name}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedPointNumber(null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-amber-300 hover:text-white text-[11px] font-extrabold transition-colors cursor-pointer border-0 shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Route Map</span>
                    </button>
                  </>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">
                      Chinmaya Mission → Bheemas Regency (U-Turn) → Chinmaya Mission
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!activePoint && (
                  <button
                    type="button"
                    onClick={() => setIsZoomOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors cursor-pointer border-0"
                    title="View full-size route map"
                  >
                    <Maximize2 className="w-3 h-3 text-cyan-300" />
                    <span>Zoom</span>
                  </button>
                )}

                <a
                  href={currentDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors text-decoration-none"
                  title="Open in Google Maps"
                >
                  <Compass className="w-3 h-3 text-amber-400" />
                  <span>Directions</span>
                  <ExternalLink className="w-2.5 h-2.5 text-orange-400" />
                </a>
              </div>
            </div>

            {activePoint ? (
              <iframe
                key={activePoint.embedUrl}
                src={activePoint.embedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${activePoint.name} - Anti-Drug Mini-Marathon 2027 Water Point`}
                className="w-full flex-1 min-h-[340px] sm:min-h-[400px]"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                className="w-full flex-1 bg-white p-1.5 sm:p-2 flex items-center justify-center cursor-zoom-in border-0 group"
                title="Click to enlarge route map"
              >
                <img
                  src={mapSrc}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    setMapSrc(routeMapImage);
                  }}
                  alt="Anti-Drug Awareness Mini-Marathon 2027 Route Map from Chinmaya Mission, Adoni to Bheemas Regency U-Turn and back to Chinmaya Mission"
                  className="w-full h-auto max-h-[460px] object-contain rounded-2xl transition-transform duration-200 group-hover:scale-[1.01]"
                />
              </button>
            )}

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">
                  Start &amp; Finish
                </span>
                <span className="font-bold text-slate-900">Chinmaya Mission, Adoni</span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-600 block">
                  U-Turn Point
                </span>
                <span className="font-bold text-slate-900">Bheemas Regency (VBS Circle)</span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-cyan-700 block">
                  Distance
                </span>
                <span className="font-bold text-slate-900">Approx. 4 KM (4K)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-2xl sm:text-3xl font-black font-heading text-[var(--text-primary)]">
                Water Points
              </h3>
              {activePoint && (
                <button
                  type="button"
                  onClick={() => setSelectedPointNumber(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--orange)] hover:underline cursor-pointer bg-transparent border-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Show Route Map</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-3.5 flex-1 justify-center">
            {WATER_POINTS.map((point) => {
              const isSelected = selectedPointNumber === point.number;
              return (
                <button
                  key={point.number}
                  type="button"
                  onClick={() => handleCardClick(point.number)}
                  className={`w-full text-left p-3.5 sm:p-4 rounded-2xl ${point.cardBg} border ${
                    isSelected
                      ? 'border-cyan-500 ring-2 ring-cyan-400/50 shadow-md scale-[1.01]'
                      : `${point.cardBorder} shadow-[0_1px_3px_rgba(11,35,64,0.04),0_8px_24px_rgba(11,35,64,0.06)] hover:shadow-md`
                  } transition-all duration-200 flex items-center gap-3.5 group cursor-pointer`}
                  title={`Click to view ${point.name} location on map`}
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br ${point.badgeGradient} text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md ${point.shadowColor} ${
                      isSelected ? 'scale-110' : 'group-hover:scale-105'
                    } transition-transform`}
                  >
                    <span>{point.number}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] group-hover:text-[var(--orange)] transition-colors">
                        {point.name}
                      </h4>
                      {isSelected && (
                        <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-600 text-white shadow-sm">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                          <span>Shown on Map</span>
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-[var(--text-muted)] font-medium mt-0.5">
                      {point.desc}
                    </p>
                  </div>

                  <div
                    className={`shrink-0 flex items-center gap-1 transition-colors ${
                      isSelected ? 'text-cyan-600' : 'text-[var(--text-muted)] group-hover:text-[var(--orange)]'
                    }`}
                  >
                    <MapPin
                      className={`w-4 h-4 ${
                        isSelected ? 'scale-125 text-cyan-600' : 'group-hover:scale-110'
                      } transition-transform`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged Mini-Marathon Route Map"
        >
          <div
            className="relative max-w-6xl w-full bg-white rounded-2xl p-2 sm:p-3 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-slate-900 text-white border border-white/20 flex items-center justify-center shadow-lg hover:bg-[var(--orange)] transition-colors cursor-pointer"
              aria-label="Close enlarged route map"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={mapSrc}
              onError={(e) => {
                e.currentTarget.onerror = null;
                setMapSrc(routeMapImage);
              }}
              alt="Anti-Drug Awareness Mini-Marathon 2027 Route Map"
              className="w-full h-auto max-h-[85vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MarathonRouteMap;

import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Utensils,
} from 'lucide-react';
import { Stall } from '../../types';
import { FoodImage } from '../ui/Common';

const DEFAULT_CENTER = { lat: 13.7798, lng: 100.5597 };
const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

interface StallMarkerItemProps {
  stall: Stall;
  position: { lat: number; lng: number };
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
  onOrderStall?: (stallId: string) => void;
}

const StallMarkerItem: React.FC<StallMarkerItemProps> = ({
  stall,
  position,
  isSelected,
  onSelect,
  onClose,
  onOrderStall,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const isOpen = stall.status === 'open';
  const pinBg = isSelected ? '#0284C7' : isOpen ? '#C85008' : '#64748B';
  const pinBorder = isSelected ? '#0369A1' : isOpen ? '#9A3903' : '#475569';
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${position.lat},${position.lng}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={`${stall.name} (ล็อค ${stall.lockCode})`}
        onClick={onSelect}
        zIndex={isSelected ? 50 : 10}
      >
        <Pin
          background={pinBg}
          borderColor={pinBorder}
          glyphColor="#FFFFFF"
          scale={isSelected ? 1.25 : 1.05}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={onClose}
        >
          <div className="p-1 space-y-2 text-[#24160E] font-sans">
            <div className="flex items-start gap-2.5">
              <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#FCEEE8]">
                <FoodImage src={stall.image} alt={stall.name} className="w-full h-full" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-block px-1.5 py-0.5 rounded bg-[#FCEEE8] text-[#9A3903] text-[10px] font-bold">
                  ล็อค {stall.lockCode}
                </span>
                <p className="text-xs font-bold leading-snug mt-0.5 line-clamp-2">
                  {stall.name}
                </p>
                <p className="text-[10px] text-[#786256] flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3" />
                  <span>{stall.hours}</span>
                </p>
              </div>
            </div>

            {stall.locationNote && (
              <p className="text-[11px] text-[#5C4A3F] bg-[#FDF7F4] rounded-lg px-2 py-1">
                {stall.locationNote}
              </p>
            )}

            <p className="text-[10px] text-[#786256] font-mono tabular-nums">
              พิกัด: {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
            </p>

            <div className="flex items-center gap-1.5 pt-1">
              {onOrderStall && (
                <button
                  type="button"
                  onClick={() => onOrderStall(stall.id)}
                  className="flex-1 h-8 px-2.5 rounded-lg bg-[#C85008] hover:bg-[#A83E04] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Utensils className="w-3 h-3" />
                  <span>ดูเมนู</span>
                </button>
              )}
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-8 px-2.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] text-[11px] font-bold inline-flex items-center justify-center gap-1"
              >
                <Navigation className="w-3 h-3" />
                <span>นำทาง</span>
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const CameraPanHelper: React.FC<{ lat: number; lng: number; zoom?: number }> = ({
  lat,
  lng,
  zoom,
}) => {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    map.panTo({ lat, lng });
    if (zoom !== undefined) {
      map.setZoom(zoom);
    }
  }, [map, lat, lng, zoom]);
  return null;
};

interface StallLocatorMapProps {
  stalls: Stall[];
  selectedStallId?: string | null;
  onSelectStall?: (stallId: string | null) => void;
  onOrderStall?: (stallId: string) => void;
  heightClassName?: string;
}

export const StallLocatorMap: React.FC<StallLocatorMapProps> = ({
  stalls,
  selectedStallId,
  onSelectStall,
  onOrderStall,
  heightClassName = 'h-[360px]',
}) => {
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const activeId = selectedStallId !== undefined ? selectedStallId : internalSelectedId;
  const setActiveId = onSelectStall ?? setInternalSelectedId;

  const pinnedStalls = stalls.filter(
    (s): s is Stall & { location: { lat: number; lng: number } } =>
      Boolean(s.location && Number.isFinite(s.location.lat) && Number.isFinite(s.location.lng))
  );

  const selectedStall = pinnedStalls.find((s) => s.id === activeId);
  const centerLat = selectedStall?.location.lat ?? pinnedStalls[0]?.location.lat ?? DEFAULT_CENTER.lat;
  const centerLng = selectedStall?.location.lng ?? pinnedStalls[0]?.location.lng ?? DEFAULT_CENTER.lng;

  if (!MAPS_API_KEY) {
    return (
      <div
        className={`w-full ${heightClassName} rounded-2xl bg-[#FDF7F4] border border-dashed border-[#E5D6CE] flex flex-col items-center justify-center p-5 text-center gap-2`}
      >
        <MapPin className="w-8 h-8 text-[#C8A896]" />
        <p className="text-sm font-bold text-[#24160E]">ยังไม่ได้ตั้งค่าคีย์แผนที่ Google Maps</p>
        <p className="text-xs text-[#786256]">
          กรุณาตรวจสอบการตั้งค่า VITE_GOOGLE_MAPS_API_KEY เพื่อแสดงแผนที่พิกัดร้านค้า
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div
        className={`w-full ${heightClassName} rounded-2xl overflow-hidden border border-[#EFE0D7] bg-[#F5EAE3] relative`}
      >
        <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} language="th" region="TH">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            defaultCenter={{ lat: centerLat, lng: centerLng }}
            defaultZoom={16}
            gestureHandling="greedy"
            mapTypeControl={false}
            streetViewControl={false}
            style={{ width: '100%', height: '100%' }}
          >
            <CameraPanHelper lat={centerLat} lng={centerLng} />
            {pinnedStalls.map((stall) => (
              <StallMarkerItem
                key={stall.id}
                stall={stall}
                position={stall.location}
                isSelected={activeId === stall.id}
                onSelect={() => setActiveId(stall.id)}
                onClose={() => setActiveId(null)}
                onOrderStall={onOrderStall}
              />
            ))}
          </GoogleMap>
        </APIProvider>
      </div>

      {/* Quick Stall Pin Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {pinnedStalls.length === 0 ? (
          <p className="text-xs text-[#786256] py-1">
            ยังไม่มีร้านค้าที่ปักหมุดพิกัด — กดปุ่มแก้ไขร้านค้าเพื่อปักหมุดบนแผนที่ได้เลย
          </p>
        ) : (
          pinnedStalls.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveId(s.id)}
              className={`h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                activeId === s.id
                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                  : 'bg-white text-[#24160E] border-[#E5D6CE] hover:border-[#C85008]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>
                {s.lockCode} · {s.name}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

interface StallLocationPickerProps {
  value: { lat: number; lng: number } | undefined;
  onChange: (coords: { lat: number; lng: number }) => void;
  heightClassName?: string;
}

export const StallLocationPicker: React.FC<StallLocationPickerProps> = ({
  value,
  onChange,
  heightClassName = 'h-[260px]',
}) => {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const currentCoords = value ?? DEFAULT_CENTER;

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('อุปกรณ์นี้ไม่รองรับการดึงตำแหน่ง GPS');
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      () => {
        setGeoError('ไม่สามารถดึงตำแหน่งปัจจุบันได้ กรุณาคลิกเลือกจุดบนแผนที่โดยตรง');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const openExternalMapUrl = `https://www.google.com/maps/search/?api=1&query=${currentCoords.lat},${currentCoords.lng}`;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#5C4A3F]">
          คลิกบนแผนที่ หรือลากหมุดเพื่อกำหนดพิกัดร้านค้า
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={locating}
            onClick={handleUseCurrentLocation}
            className="h-8 px-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span>ใช้พิกัดปัจจุบัน</span>
          </button>
          <a
            href={openExternalMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-2.5 rounded-xl bg-white border border-[#E5D6CE] text-[#5C4A3F] text-[11px] font-semibold inline-flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" />
            <span>เปิดดูใน Maps</span>
          </a>
        </div>
      </div>

      {geoError && <p className="text-[11px] text-red-600">{geoError}</p>}

      {MAPS_API_KEY ? (
        <div
          className={`w-full ${heightClassName} rounded-2xl overflow-hidden border border-[#E5D6CE] bg-[#F5EAE3]`}
        >
          <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} language="th" region="TH">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              defaultCenter={currentCoords}
              defaultZoom={16}
              gestureHandling="greedy"
              mapTypeControl={false}
              streetViewControl={false}
              style={{ width: '100%', height: '100%' }}
              onClick={(ev) => {
                const ll = ev.detail.latLng;
                if (ll) {
                  onChange({
                    lat: Number(ll.lat.toFixed(6)),
                    lng: Number(ll.lng.toFixed(6)),
                  });
                }
              }}
            >
              <CameraPanHelper lat={currentCoords.lat} lng={currentCoords.lng} />
              <AdvancedMarker
                position={currentCoords}
                draggable
                title="ลากหมุดเพื่อปรับพิกัดร้าน"
                onDragEnd={(ev) => {
                  const lat = ev.latLng?.lat();
                  const lng = ev.latLng?.lng();
                  if (lat !== undefined && lng !== undefined) {
                    onChange({
                      lat: Number(lat.toFixed(6)),
                      lng: Number(lng.toFixed(6)),
                    });
                  }
                }}
              >
                <Pin background="#C85008" borderColor="#9A3903" glyphColor="#FFFFFF" scale={1.15} />
              </AdvancedMarker>
            </GoogleMap>
          </APIProvider>
        </div>
      ) : (
        <div
          className={`w-full ${heightClassName} rounded-2xl bg-[#FDF7F4] border border-dashed border-[#E5D6CE] flex items-center justify-center p-4 text-xs text-[#786256]`}
        >
          ยังไม่ได้ตั้งค่า Google Maps API Key สามารถกรอกละติจูด/ลองจิจูดด้านล่างได้
        </div>
      )}

      {/* Manual Coordinate Inputs */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-semibold text-[#786256] mb-0.5">
            ละติจูด (Latitude)
          </label>
          <input
            type="number"
            step="any"
            value={currentCoords.lat}
            onChange={(e) => {
              const lat = Number(e.target.value);
              if (Number.isFinite(lat)) onChange({ lat, lng: currentCoords.lng });
            }}
            className="w-full h-9 px-2.5 rounded-xl border border-[#E5D6CE] bg-white text-xs font-mono tabular-nums text-[#24160E]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#786256] mb-0.5">
            ลองจิจูด (Longitude)
          </label>
          <input
            type="number"
            step="any"
            value={currentCoords.lng}
            onChange={(e) => {
              const lng = Number(e.target.value);
              if (Number.isFinite(lng)) onChange({ lat: currentCoords.lat, lng });
            }}
            className="w-full h-9 px-2.5 rounded-xl border border-[#E5D6CE] bg-white text-xs font-mono tabular-nums text-[#24160E]"
          />
        </div>
      </div>
    </div>
  );
};

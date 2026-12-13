import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  MapPin,
  Search,
  ChevronDown,
  Check,
  LocateFixed,
  Truck,
  X,
} from 'lucide-react';
import { BD_DIVISIONS, BD_LOCATIONS, POPULAR_DISTRICT_IDS } from '../data/bdLocations';

export default function LocationSelector({
  lang,
  selectedDistrictId,
  selectedAreaId,
  streetLandmark,
  onSelectDistrict,
  onSelectArea,
  onChangeStreetLandmark,
  deliveryFee,
  resolvedZone,
}) {
  const [openDropdown, setOpenDropdown] = useState(null); // 'district' | 'area' | null
  const [districtSearch, setDistrictSearch] = useState('');
  const [activeDivision, setActiveDivision] = useState('all');
  const [areaSearch, setAreaSearch] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [geoHint, setGeoHint] = useState('');

  const containerRef = useRef(null);
  const distInputRef = useRef(null);
  const areaInputRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (openDropdown === 'district') {
      setTimeout(() => distInputRef.current?.focus(), 30);
    } else if (openDropdown === 'area') {
      setTimeout(() => areaInputRef.current?.focus(), 30);
    }
  }, [openDropdown]);

  const selectedDistrict = useMemo(
    () => BD_LOCATIONS.find((d) => d.id === selectedDistrictId) || null,
    [selectedDistrictId]
  );

  const selectedArea = useMemo(
    () => selectedDistrict?.areas.find((a) => a.id === selectedAreaId) || null,
    [selectedDistrict, selectedAreaId]
  );

  const popularDistricts = useMemo(
    () =>
      POPULAR_DISTRICT_IDS.map((id) => BD_LOCATIONS.find((d) => d.id === id)).filter(Boolean),
    []
  );

  const filteredDistricts = useMemo(() => {
    const q = districtSearch.trim().toLowerCase();
    return BD_LOCATIONS.filter((d) => {
      const matchesDiv = activeDivision === 'all' || d.division === activeDivision;
      if (!matchesDiv) return false;
      if (!q) return true;
      return (
        d.bn.toLowerCase().includes(q) ||
        d.en.toLowerCase().includes(q) ||
        d.areas.some(
          (a) => a.bn.toLowerCase().includes(q) || a.en.toLowerCase().includes(q)
        )
      );
    });
  }, [districtSearch, activeDivision]);

  const filteredAreas = useMemo(() => {
    if (!selectedDistrict) return [];
    const q = areaSearch.trim().toLowerCase();
    if (!q) return selectedDistrict.areas;
    return selectedDistrict.areas.filter(
      (a) => a.bn.toLowerCase().includes(q) || a.en.toLowerCase().includes(q)
    );
  }, [selectedDistrict, areaSearch]);

  const handlePickDistrict = (distId) => {
    onSelectDistrict(distId);
    onSelectArea('');
    setDistrictSearch('');
    setAreaSearch('');
    // Automatically advance to Area/Thana picker like Daraz/Pathao
    setOpenDropdown('area');
  };

  const handlePickArea = (areaId) => {
    onSelectArea(areaId);
    setAreaSearch('');
    setOpenDropdown(null);
  };

  // Optional 1-Tap GPS Reverse Geocoding (OpenStreetMap Nominatim — free, no key)
  const handleDetectLocation = () => {
    setGeoHint('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoHint(
        lang === 'bn'
          ? 'আপনার ব্রাউজারে GPS সাপোর্ট নেই — তালিকা থেকে সিলেক্ট করুন।'
          : 'GPS not supported in this browser — please select below.'
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=en`
          );
          if (!res.ok) throw new Error('Reverse geocode failed');
          const data = await res.json();
          const addr = data?.address || {};
          const fullBlob = [
            addr.state_district,
            addr.county,
            addr.city,
            addr.town,
            addr.suburb,
            addr.neighbourhood,
            data?.display_name,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          const matchedDistrict = BD_LOCATIONS.find((d) => {
            const enKey = d.en.toLowerCase().replace(/[^a-z]/g, '');
            return fullBlob.includes(d.en.toLowerCase()) || fullBlob.includes(enKey);
          });

          if (matchedDistrict) {
            onSelectDistrict(matchedDistrict.id);

            const matchedArea = matchedDistrict.areas.find((a) => {
              const tokens = a.en
                .toLowerCase()
                .split(/[\/(),\s]+/)
                .filter((t) => t.length >= 4 && t !== 'city' && t !== 'sadar');
              return tokens.some((tok) => fullBlob.includes(tok));
            });

            if (matchedArea) {
              onSelectArea(matchedArea.id);
              setOpenDropdown(null);
            } else {
              onSelectArea('');
              setOpenDropdown('area');
            }

            const roadParts = [addr.house_number, addr.road, addr.neighbourhood || addr.suburb]
              .filter(Boolean)
              .join(', ');
            if (roadParts && !streetLandmark.trim()) {
              onChangeStreetLandmark(roadParts);
            }

            setGeoHint(
              lang === 'bn'
                ? 'লোকেশন শনাক্ত হয়েছে — প্রয়োজনে থানা ও বাসা নং যাচাই করুন।'
                : 'Location detected — please verify your area & house/road.'
            );
          } else {
            setGeoHint(
              lang === 'bn'
                ? 'জেলা স্বয়ংক্রিয়ভাবে মেলেনি — নিচের তালিকা থেকে সিলেক্ট করুন।'
                : 'Could not auto-match district — please select from the list.'
            );
          }
        } catch {
          setGeoHint(
            lang === 'bn'
              ? 'লোকেশন আনা যায়নি — নিচের তালিকা থেকে সিলেক্ট করুন।'
              : 'Unable to fetch GPS address — please select below.'
          );
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        setGeoHint(
          lang === 'bn'
            ? 'লোকেশন পারমিশন পাওয়া যায়নি — তালিকা থেকে সিলেক্ট করুন।'
            : 'Location permission denied — please select below.'
        );
      },
      { enableHighAccuracy: false, timeout: 7000 }
    );
  };

  return (
    <div
      ref={containerRef}
      className="p-3.5 sm:p-4 rounded-xl bg-slate-50/90 border border-slate-200 space-y-3"
    >
      {/* Top Bar: Title + 1-Tap GPS Detect */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#0F4C81]" />
          <span className="text-xs font-extrabold text-slate-900">
            {lang === 'bn' ? 'ডেলিভারি লোকেশন সিলেক্ট করুন *' : 'Select Delivery Location *'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={isLocating}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white hover:bg-sky-50 border border-sky-200 text-[#0F4C81] text-[11px] font-bold transition-colors disabled:opacity-60"
        >
          <LocateFixed className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
          <span>
            {isLocating
              ? lang === 'bn'
                ? 'খোঁজা হচ্ছে...'
                : 'Detecting...'
              : lang === 'bn'
                ? 'বর্তমান লোকেশন নিন'
                : 'Use Current Location'}
          </span>
        </button>
      </div>

      {geoHint && (
        <p className="text-[11px] font-medium text-[#184A34] bg-[#EFF6F2] border border-[#D6E7DD] px-2.5 py-1.5 rounded-lg">
          {geoHint}
        </p>
      )}

      {/* Quick 1-Tap Popular District Chips (when none selected yet) */}
      {!selectedDistrict && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#68716C] mr-0.5">
            {lang === 'bn' ? 'দ্রুত বাছাই:' : 'Quick pick:'}
          </span>
          {popularDistricts.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => handlePickDistrict(d.id)}
              className="px-2.5 py-1 rounded-md bg-white hover:bg-[#0F3460] hover:text-white border border-slate-200 text-[11px] font-bold text-slate-800 transition-colors"
            >
              {lang === 'bn' ? d.bn : d.en}
            </button>
          ))}
        </div>
      )}

      {/* Cascading Searchable Selectors: District -> Thana/Upazila */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* STEP 1: DISTRICT COMBOBOX */}
        <div className="relative">
          <label className="block text-[11px] font-bold text-[#37403B] mb-1">
            {lang === 'bn' ? '১. জেলা (৬৪ জেলা) *' : '1. District *'}
          </label>
          <button
            type="button"
            onClick={() =>
              setOpenDropdown((prev) => (prev === 'district' ? null : 'district'))
            }
            className={`w-full px-3 py-2.5 rounded-lg bg-white border text-left flex items-center justify-between gap-2 text-xs sm:text-sm transition-colors ${
              openDropdown === 'district'
                ? 'border-[#184A34] ring-1 ring-[#184A34]'
                : 'border-[#D8D6CE] hover:border-[#B5B2A8]'
            }`}
          >
            <span
              className={`truncate ${
                selectedDistrict ? 'font-bold text-[#151A17]' : 'text-[#77807B] font-medium'
              }`}
            >
              {selectedDistrict
                ? lang === 'bn'
                  ? `${selectedDistrict.bn} (${selectedDistrict.en})`
                  : selectedDistrict.en
                : lang === 'bn'
                  ? 'জেলা সিলেক্ট বা সার্চ করুন'
                  : 'Select or search district'}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#68716C] shrink-0 transition-transform ${
                openDropdown === 'district' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* District Search Popover */}
          {openDropdown === 'district' && (
            <div className="absolute left-0 right-0 z-30 mt-1.5 bg-white rounded-xl border border-[#D4D2C9] shadow-xl overflow-hidden">
              <div className="p-2 border-b border-[#ECEAE3] bg-[#FAF9F6]">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#77807B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={distInputRef}
                    type="text"
                    value={districtSearch}
                    onChange={(e) => setDistrictSearch(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? 'জেলা বা থানার নাম লিখুন...'
                        : 'Type district or thana...'
                    }
                    className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-[#DFDDD6] focus:border-[#184A34] rounded-md outline-none"
                  />
                  {districtSearch && (
                    <button
                      type="button"
                      onClick={() => setDistrictSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#77807B]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Division Filter Pills */}
                <div className="flex items-center gap-1 overflow-x-auto pt-2 pb-0.5 no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setActiveDivision('all')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                      activeDivision === 'all'
                        ? 'bg-[#184A34] text-white'
                        : 'bg-[#ECEAE3] text-[#4B544F]'
                    }`}
                  >
                    {lang === 'bn' ? 'সব বিভাগ' : 'All'}
                  </button>
                  {BD_DIVISIONS.map((div) => (
                    <button
                      key={div.id}
                      type="button"
                      onClick={() => setActiveDivision(div.id)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                        activeDivision === div.id
                          ? 'bg-[#184A34] text-white'
                          : 'bg-[#ECEAE3] text-[#4B544F]'
                      }`}
                    >
                      {lang === 'bn' ? div.bn : div.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-52 overflow-y-auto divide-y divide-[#F3F2ED]">
                {filteredDistricts.length === 0 ? (
                  <p className="p-3 text-xs text-center text-[#77807B]">
                    {lang === 'bn' ? 'কোনো জেলা পাওয়া যায়নি' : 'No matching district'}
                  </p>
                ) : (
                  filteredDistricts.map((d) => {
                    const isSelected = d.id === selectedDistrictId;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => handlePickDistrict(d.id)}
                        className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs hover:bg-[#F3F8F5] transition-colors ${
                          isSelected ? 'bg-[#EFF6F2] font-bold text-[#184A34]' : 'text-[#1D2420]'
                        }`}
                      >
                        <span>
                          {lang === 'bn' ? d.bn : d.en}{' '}
                          <span className="text-[11px] text-[#7A837E] font-normal">
                            ({lang === 'bn' ? d.en : d.bn})
                          </span>
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#184A34]" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* STEP 2: THANA / UPAZILA / AREA COMBOBOX */}
        <div className="relative">
          <label className="block text-[11px] font-bold text-[#37403B] mb-1">
            {lang === 'bn' ? '২. থানা / উপজেলা / এলাকা *' : '2. Thana / Upazila / Area *'}
          </label>
          <button
            type="button"
            disabled={!selectedDistrict}
            onClick={() => setOpenDropdown((prev) => (prev === 'area' ? null : 'area'))}
            className={`w-full px-3 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 text-xs sm:text-sm transition-colors ${
              !selectedDistrict
                ? 'bg-[#EFECE6] border-[#E2E0D8] text-[#8E9691] cursor-not-allowed'
                : openDropdown === 'area'
                  ? 'bg-white border-[#184A34] ring-1 ring-[#184A34]'
                  : 'bg-white border-[#D8D6CE] hover:border-[#B5B2A8]'
            }`}
          >
            <span
              className={`truncate ${
                selectedArea ? 'font-bold text-[#151A17]' : 'text-[#77807B] font-medium'
              }`}
            >
              {!selectedDistrict
                ? lang === 'bn'
                  ? 'আগে জেলা সিলেক্ট করুন'
                  : 'Select district first'
                : selectedArea
                  ? lang === 'bn'
                    ? selectedArea.bn
                    : selectedArea.en
                  : lang === 'bn'
                    ? 'থানা / এলাকা সিলেক্ট করুন'
                    : 'Select thana / area'}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#68716C] shrink-0 transition-transform ${
                openDropdown === 'area' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Area / Thana Search Popover */}
          {openDropdown === 'area' && selectedDistrict && (
            <div className="absolute left-0 right-0 z-30 mt-1.5 bg-white rounded-xl border border-[#D4D2C9] shadow-xl overflow-hidden">
              <div className="p-2 border-b border-[#ECEAE3] bg-[#FAF9F6]">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#77807B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={areaInputRef}
                    type="text"
                    value={areaSearch}
                    onChange={(e) => setAreaSearch(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? `${selectedDistrict.bn}-এর থানা/এলাকা খুঁজুন...`
                        : `Search area in ${selectedDistrict.en}...`
                    }
                    className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-[#DFDDD6] focus:border-[#184A34] rounded-md outline-none"
                  />
                  {areaSearch && (
                    <button
                      type="button"
                      onClick={() => setAreaSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#77807B]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto divide-y divide-[#F3F2ED]">
                {filteredAreas.length === 0 ? (
                  <p className="p-3 text-xs text-center text-[#77807B]">
                    {lang === 'bn' ? 'কোনো থানা/এলাকা পাওয়া যায়নি' : 'No matching area'}
                  </p>
                ) : (
                  filteredAreas.map((area) => {
                    const isSelected = area.id === selectedAreaId;
                    const isCity = area.zone === 'insideDhaka';
                    return (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => handlePickArea(area.id)}
                        className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs hover:bg-[#F3F8F5] transition-colors ${
                          isSelected ? 'bg-[#EFF6F2] font-bold text-[#184A34]' : 'text-[#1D2420]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="block truncate">
                            {lang === 'bn' ? area.bn : area.en}
                          </span>
                          {lang === 'bn' && (
                            <span className="block text-[10px] text-[#7D8681] font-normal truncate">
                              {area.en}
                            </span>
                          )}
                        </div>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            isCity
                              ? 'bg-[#E8F4EC] text-[#184A34]'
                              : 'bg-[#F3EFE6] text-[#7A5218]'
                          }`}
                        >
                          {isCity ? '৳৭০' : '৳১৩০'}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* STEP 3: Short House / Road / Bazar / Landmark Input */}
      <div>
        <label className="block text-[11px] font-bold text-[#37403B] mb-1">
          {lang === 'bn'
            ? '৩. বাসা / রোড / গ্রাম বা বাজারের নাম (কুরিয়ার রাইডার চেনার জন্য) *'
            : '3. House / Road / Village or Bazar Landmark *'}
        </label>
        <input
          type="text"
          required
          value={streetLandmark}
          onChange={(e) => onChangeStreetLandmark(e.target.value)}
          placeholder={
            resolvedZone === 'insideDhaka'
              ? lang === 'bn'
                ? 'যেমন: রোড ২০, বাসা ৯ (মসজিদ/স্কুলের পাশে)'
                : 'e.g., Road 20, House 9, near mosque/market'
              : lang === 'bn'
                ? 'যেমন: ছাতারপাইয়া বাজার, মেইন রোড / গ্রামের নাম'
                : 'e.g., Bazar / Union / Village / Shop name'
          }
          className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white rounded-lg border border-[#D8D6CE] focus:border-[#184A34] outline-none transition-colors"
        />
      </div>

      {/* Live Assembled Courier Address + Auto-Locked Delivery Charge Banner */}
      <div
        className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg border text-xs ${
          resolvedZone
            ? 'bg-gradient-to-r from-sky-50 to-teal-50 border-sky-200 text-[#0B2E52]'
            : 'bg-white border-slate-200 text-slate-500'
        }`}
      >
        <div className="flex items-start gap-2 min-w-0">
          <Truck className="w-4 h-4 text-[#184A34] shrink-0 mt-0.5" />
          <div className="min-w-0">
            {resolvedZone && selectedDistrict && selectedArea ? (
              <>
                <span className="block font-bold text-[#143928]">
                  {resolvedZone === 'insideDhaka'
                    ? lang === 'bn'
                      ? 'ডেলিভারি জোন: ঢাকা সিটি (অটোমেটিক ৳৭০)'
                      : 'Delivery Zone: Dhaka City (Auto ৳70)'
                    : lang === 'bn'
                      ? 'ডেলিভারি জোন: ঢাকার বাইরে (অটোমেটিক ৳১৩০)'
                      : 'Delivery Zone: Outside Dhaka City (Auto ৳130)'}
                </span>
                <span className="block text-[11px] text-[#3E594C] truncate mt-0.5">
                  {[
                    streetLandmark.trim(),
                    lang === 'bn' ? selectedArea.bn : selectedArea.en,
                    lang === 'bn' ? selectedDistrict.bn : selectedDistrict.en,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </>
            ) : (
              <span className="font-medium">
                {lang === 'bn'
                  ? 'জেলা ও থানা সিলেক্ট করলে ডেলিভারি চার্জ অটোমেটিক বসে যাবে (ঢাকা সিটি ৳৭০ • বাইরে ৳১৩০)'
                  : 'Select District & Thana to auto-apply delivery fee (Dhaka City ৳70 • Outside ৳130)'}
              </span>
            )}
          </div>
        </div>

        {resolvedZone && (
          <span className="font-extrabold text-sm sm:text-base text-[#184A34] shrink-0 tabular-nums">
            ৳{deliveryFee}
          </span>
        )}
      </div>
    </div>
  );
}

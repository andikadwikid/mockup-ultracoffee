type Regions = Record<string, Record<string, string[]>>;

// A small sample. The full list will come from the shipping provider.
export const regions: Regions = {
  "DKI Jakarta": {
    "Jakarta Selatan": ["Kebayoran Baru", "Tebet", "Cilandak"],
    "Jakarta Pusat": ["Menteng", "Tanah Abang"],
  },
  "Jawa Barat": {
    "Kota Bandung": ["Coblong", "Lengkong"],
    "Kota Bekasi": ["Bekasi Selatan", "Jatiasih"],
  },
  Bali: {
    "Kota Denpasar": ["Denpasar Selatan", "Denpasar Utara"],
    Badung: ["Kuta Utara", "Mengwi"],
  },
};

export const provinces = Object.keys(regions);

export const citiesOf = (province: string) =>
  Object.keys(regions[province] ?? {});

export const districtsOf = (province: string, city: string) =>
  regions[province]?.[city] ?? [];

import React, { useEffect, useMemo, useState } from "react";
import { Camera, Leaf, MapPin, Plus, Search, Trash2, Upload, CalendarDays, Users, CheckCircle2 } from "lucide-react";

const VENUES = [
  { name: "Brisbane CBD / Queen Street", lat: -27.4705, lng: 153.0260 },
  { name: "The Gabba", lat: -27.4858, lng: 153.0381 },
  { name: "Suncorp Stadium", lat: -27.4648, lng: 153.0095 },
  { name: "Brisbane River / South Bank", lat: -27.4766, lng: 153.0220 },
  { name: "Roma Street Parkland", lat: -27.4626, lng: 153.0180 },
];

const SAMPLE_SIGHTINGS = [
  {
    id: "sample-1",
    speciesName: "Rainbow Lorikeet",
    category: "Bird",
    venue: "Brisbane CBD / Queen Street",
    lat: -27.4705,
    lng: 153.026,
    date: "2032-07-24",
    notes: "Observed near visitor walking route. Healthy and active.",
    image: "",
    status: "Verified",
  },
  {
    id: "sample-2",
    speciesName: "Jacaranda Tree",
    category: "Plant",
    venue: "Roma Street Parkland",
    lat: -27.4626,
    lng: 153.018,
    date: "2032-07-25",
    notes: "Logged as part of venue biodiversity monitoring.",
    image: "",
    status: "Pending Review",
  },
];

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-50 p-3">
          <Icon className="h-5 w-5 text-emerald-700" />
        </div>
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-semibold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function EmptyPhoto({ category }) {
  return (
    <div className="flex h-36 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 border border-slate-100">
      <div className="text-center">
        <Leaf className="mx-auto h-8 w-8 text-emerald-600" />
        <p className="mt-2 text-xs font-medium text-slate-500">{category || "Species"} record</p>
      </div>
    </div>
  );
}

export default function App() {
  const [sightings, setSightings] = useState(() => {
    try {
      const stored = localStorage.getItem("ecotrack-sightings");
      return stored ? JSON.parse(stored) : SAMPLE_SIGHTINGS;
    } catch {
      return SAMPLE_SIGHTINGS;
    }
  });

  const [form, setForm] = useState({
    speciesName: "",
    category: "Bird",
    venue: VENUES[0].name,
    lat: VENUES[0].lat,
    lng: VENUES[0].lng,
    date: "2032-07-24",
    notes: "",
    image: "",
  });

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    localStorage.setItem("ecotrack-sightings", JSON.stringify(sightings));
  }, [sightings]);

  const selectedLocation = useMemo(() => {
    return selected || form;
  }, [selected, form]);

  const filteredSightings = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return sightings;
    return sightings.filter((item) =>
      [item.speciesName, item.category, item.venue, item.notes, item.status]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [search, sightings]);

  const categoryCount = useMemo(() => {
    return new Set(sightings.map((item) => item.category)).size;
  }, [sightings]);

  const updateVenue = (venueName) => {
    const venue = VENUES.find((item) => item.name === venueName);
    setForm((prev) => ({
      ...prev,
      venue: venueName,
      lat: venue?.lat ?? prev.lat,
      lng: venue?.lng ?? prev.lng,
    }));
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.speciesName.trim()) return;

    const newSighting = {
      id: crypto?.randomUUID?.() || String(Date.now()),
      ...form,
      speciesName: form.speciesName.trim(),
      notes: form.notes.trim() || "No additional notes added.",
      lat: Number(form.lat),
      lng: Number(form.lng),
      status: "Pending Review",
    };

    setSightings((prev) => [newSighting, ...prev]);
    setSelected(newSighting);
    setForm({
      speciesName: "",
      category: "Bird",
      venue: VENUES[0].name,
      lat: VENUES[0].lat,
      lng: VENUES[0].lng,
      date: "2032-07-24",
      notes: "",
      image: "",
    });
  };

  const removeSighting = (id) => {
    setSightings((prev) => prev.filter((item) => item.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${selectedLocation.lng - 0.015}%2C${selectedLocation.lat - 0.012}%2C${selectedLocation.lng + 0.015}%2C${selectedLocation.lat + 0.012}&layer=mapnik&marker=${selectedLocation.lat}%2C${selectedLocation.lng}`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-sky-700 text-white">
        <div className="mx-auto max-w-7xl px-6 py-8 md:py-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur">
                <Leaf className="h-4 w-4" />
                Brisbane 2032 Olympic Games Digital Solution
              </div>
              <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">EcoTrack Brisbane 2032</h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-emerald-50 md:text-lg">
                A sustainability and biodiversity reporting prototype that allows visitors, volunteers, and organisers to log species sightings, upload evidence photos, and view locations on an interactive map.
              </p>
            </div>
            <div className="rounded-3xl bg-white/15 p-5 backdrop-blur md:w-80">
              <p className="text-sm text-emerald-50">Prototype focus</p>
              <ul className="mt-3 space-y-2 text-sm font-medium">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Species logging</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Map integration</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Photo upload</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard icon={Leaf} label="Total sightings" value={sightings.length} />
          <StatCard icon={MapPin} label="Olympic areas monitored" value={new Set(sightings.map((item) => item.venue)).size} />
          <StatCard icon={Users} label="Species categories" value={categoryCount} />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 pb-10 lg:grid-cols-[420px_1fr]">
        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Log a species sighting</h2>
                <p className="mt-1 text-sm text-slate-500">Create a new biodiversity record for an Olympic location.</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-3">
                <Plus className="h-5 w-5 text-emerald-700" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Species name</span>
                <input
                  value={form.speciesName}
                  onChange={(e) => setForm((prev) => ({ ...prev, speciesName: e.target.value }))}
                  placeholder="e.g., Rainbow Lorikeet"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Category</span>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  >
                    <option>Bird</option>
                    <option>Plant</option>
                    <option>Insect</option>
                    <option>Reptile</option>
                    <option>Mammal</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Date</span>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Olympic area / venue</span>
                <select
                  value={form.venue}
                  onChange={(e) => updateVenue(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                >
                  {VENUES.map((venue) => (
                    <option key={venue.name}>{venue.name}</option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Latitude</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={form.lat}
                    onChange={(e) => setForm((prev) => ({ ...prev, lat: e.target.value }))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Longitude</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={form.lng}
                    onChange={(e) => setForm((prev) => ({ ...prev, lng: e.target.value }))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Observation notes</span>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Describe what was observed and why it is useful for sustainability monitoring."
                  rows={4}
                  className="mt-2 w-full resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </label>

              <label className="block rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40">
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                <Upload className="mx-auto h-6 w-6 text-emerald-700" />
                <span className="mt-2 block text-sm font-medium text-slate-700">Upload species photo</span>
                <span className="mt-1 block text-xs text-slate-500">JPG, PNG, or mobile photo evidence</span>
              </label>

              {form.image && (
                <img src={form.image} alt="Uploaded species preview" className="h-36 w-full rounded-2xl object-cover" />
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200"
              >
                <Camera className="h-4 w-4" />
                Save sighting record
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Interactive location map</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Showing: {selectedLocation.venue || "Selected location"} ({Number(selectedLocation.lat).toFixed(4)}, {Number(selectedLocation.lng).toFixed(4)})
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700">
                <MapPin className="h-4 w-4" />
                Map integration
              </div>
            </div>
            <iframe
              title="EcoTrack Brisbane 2032 biodiversity map"
              src={mapUrl}
              className="h-[360px] w-full border-0"
            />
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Species sighting records</h2>
                <p className="mt-1 text-sm text-slate-500">Click a record to display its location on the map.</p>
              </div>
              <label className="relative block md:w-72">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search records..."
                  className="w-full rounded-2xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </label>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {filteredSightings.map((item) => (
                <article
                  key={item.id}
                  onClick={() => setSelected(item)}
                  className={`cursor-pointer rounded-3xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${selected?.id === item.id ? "border-emerald-400 bg-emerald-50/40" : "border-slate-100 bg-white"}`}
                >
                  {item.image ? (
                    <img src={item.image} alt={item.speciesName} className="h-36 w-full rounded-2xl object-cover" />
                  ) : (
                    <EmptyPhoto category={item.category} />
                  )}

                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{item.speciesName}</h3>
                      <p className="text-sm text-slate-500">{item.category}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.status === "Verified" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-sm text-slate-600">
                    <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-emerald-700" /> {item.venue}</p>
                    <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-emerald-700" /> {item.date}</p>
                    <p className="line-clamp-2 text-slate-500">{item.notes}</p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSighting(item.id);
                    }}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </article>
              ))}

              {filteredSightings.length === 0 && (
                <div className="col-span-full rounded-3xl border border-dashed border-slate-300 p-10 text-center">
                  <Leaf className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-3 font-medium text-slate-700">No records found</p>
                  <p className="mt-1 text-sm text-slate-500">Try a different search or add a new species sighting.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

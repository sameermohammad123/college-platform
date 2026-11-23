"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Camera, X, ChevronLeft, ChevronRight, Eye, 
  MapPin, Sparkles, ArrowRight, Compass
} from "lucide-react";
import SectionHeading from "../../components/SectionHeading";

const categories = [
  "All",
  "Campus & Architecture",
  "Advanced Labs",
  "Central Library",
  "Sports Complex",
  "Cultural & Tech Fests"
];

const galleryItems = [
  {
    id: 1,
    title: "Administrative Block & Main Quadrangle",
    category: "Campus & Architecture",
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop",
    desc: "The iconic stone and glass central facade surrounded by manicured lawns and botanical gardens."
  },
  {
    id: 2,
    title: "Advanced Cloud & Supercomputing Laboratory",
    category: "Advanced Labs",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop",
    desc: "High-performance GPU clusters dedicated to artificial intelligence, machine learning and big data research."
  },
  {
    id: 3,
    title: "Centennial Digital Knowledge Centre",
    category: "Central Library",
    image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=1200&auto=format&fit=crop",
    desc: "Multi-tier central library with over 65,000 volumes, IEEE digital access portals and silent study pods."
  },
  {
    id: 4,
    title: "Olympic-Standard Indoor Sports Complex",
    category: "Sports Complex",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200&auto=format&fit=crop",
    desc: "State-of-the-art wooden badminton courts, table tennis arenas, gymnasium and multi-sport grounds."
  },
  {
    id: 5,
    title: "Annual Tech Fest & Hackathon Grand Finale",
    category: "Cultural & Tech Fests",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1200&auto=format&fit=crop",
    desc: "Over 2,000 participants from across the nation collaborating on 36-hour engineering challenges."
  },
  {
    id: 6,
    title: "Robotics & Embedded Systems Testbed",
    category: "Advanced Labs",
    image: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?q=80&w=1200&auto=format&fit=crop",
    desc: "Autonomous drone development rigs, robotic arms, and industrial IoT microcontrollers."
  },
  {
    id: 7,
    title: "Central Open-Air Amphitheatre",
    category: "Campus & Architecture",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop",
    desc: "Seating 1,500 students for academic convocations, cultural nights, and open guest lectures."
  },
  {
    id: 8,
    title: "Cricket & Athletics Stadium",
    category: "Sports Complex",
    image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200&auto=format&fit=crop",
    desc: "Full-size lush cricket ground with floodlights and an Olympic standard 400m running track."
  },
  {
    id: 9,
    title: "Collaborative Student Innovation Commons",
    category: "Central Library",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1200&auto=format&fit=crop",
    desc: "Whiteboard ideation zones, ergonomic group discussion tables and high-speed campus Wi-Fi."
  }
];

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeImageIndex, setActiveImageIndex] = useState(null);

  const filteredItems = selectedCategory === "All"
    ? galleryItems
    : galleryItems.filter(item => item.category === selectedCategory);

  // Keyboard navigation for lightbox
  useEffect(() => {
    function handleKeyDown(e) {
      if (activeImageIndex === null) return;
      if (e.key === "Escape") setActiveImageIndex(null);
      if (e.key === "ArrowLeft") {
        setActiveImageIndex(prev => (prev > 0 ? prev - 1 : filteredItems.length - 1));
      }
      if (e.key === "ArrowRight") {
        setActiveImageIndex(prev => (prev < filteredItems.length - 1 ? prev + 1 : 0));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeImageIndex, filteredItems.length]);

  return (
    <main className="bg-[#F7F6F0] text-[#14231F] min-h-screen pb-24">
      {/* Header */}
      <section className="bg-[#183D32] text-white pt-20 pb-20 md:pt-28 md:pb-24 border-b border-[#14231F]/20 relative overflow-hidden">
        <div className="container-wide relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C7A66A]/40 bg-[#C7A66A]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#C7A66A] uppercase">
            <Camera className="h-3.5 w-3.5" /> Visual Showcase & Facilities
          </div>
          <h1 className="mt-6 display max-w-4xl font-normal leading-tight">
            Campus Life & <span className="text-[#C7A66A] italic">World-Class Infrastructure</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-white/70 leading-relaxed font-light">
            Take a visual tour through our 40-acre lush green campus, modern research laboratories, central library, and vibrant student spaces.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/admissions"
              className="inline-flex items-center gap-2 rounded-md bg-[#C7A66A] px-6 py-3.5 text-sm font-semibold text-[#14231F] hover:bg-[#d6b77e] transition-all"
            >
              Book an In-Person Campus Walk <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="py-6 bg-white border-b border-[#14231F]/10 sticky top-[76px] z-30 shadow-sm">
        <div className="container-wide flex items-center justify-between overflow-x-auto gap-2">
          <div className="flex gap-2 min-w-max pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveImageIndex(null);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all ${
                  selectedCategory === cat
                    ? "bg-[#183D32] text-white border-[#183D32]"
                    : "bg-[#F7F6F0] text-[#14231F] border-[#14231F]/15 hover:border-[#14231F]/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted font-medium hidden sm:block">
            {filteredItems.length} Photographs
          </span>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="pt-12 container-wide">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              onClick={() => setActiveImageIndex(index)}
              className="group cursor-pointer rounded-2xl overflow-hidden bg-white border border-[#14231F]/10 shadow-soft hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#183D32]/10">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#C7A66A] px-3 py-1.5 rounded-full">
                    <Eye className="h-3.5 w-3.5" /> View Photo
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="px-2.5 py-1 rounded bg-[#183D32]/85 text-white text-[10px] font-bold tracking-wider uppercase backdrop-blur-sm">
                    {item.category}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-[#14231F] group-hover:text-[#8A7047] transition-colors leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-muted leading-relaxed line-clamp-2">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeImageIndex !== null && filteredItems[activeImageIndex] && (
        <div className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8">
          <button
            onClick={() => setActiveImageIndex(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all z-20"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            onClick={() => setActiveImageIndex(prev => (prev > 0 ? prev - 1 : filteredItems.length - 1))}
            className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all z-20"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            onClick={() => setActiveImageIndex(prev => (prev < filteredItems.length - 1 ? prev + 1 : 0))}
            className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all z-20"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="max-w-4xl max-h-[85vh] flex flex-col items-center">
            <img
              src={filteredItems[activeImageIndex].image}
              alt={filteredItems[activeImageIndex].title}
              className="max-h-[65vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <div className="mt-4 text-center max-w-xl text-white">
              <span className="text-[11px] font-bold text-[#C7A66A] tracking-wider uppercase block">
                {filteredItems[activeImageIndex].category} • {activeImageIndex + 1} of {filteredItems.length}
              </span>
              <h4 className="mt-1 text-lg font-bold text-white">
                {filteredItems[activeImageIndex].title}
              </h4>
              <p className="mt-1.5 text-xs text-white/70 leading-relaxed">
                {filteredItems[activeImageIndex].desc}
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

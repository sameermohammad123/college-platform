"use client";

import { useEffect } from "react";
import CampusLifeHero from "../../components/campus-life/CampusLifeHero";
import CampusOverview from "../../components/campus-life/CampusOverview";
import EventsCelebrations from "../../components/campus-life/EventsCelebrations";
import SportsRecreation from "../../components/campus-life/SportsRecreation";
import StudentClubs from "../../components/campus-life/StudentClubs";
import { ArrowUp } from "lucide-react";

export default function CampusLifePage() {
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      const gsapModule = await import("gsap");
      const scrollModule = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      const gsap = gsapModule.gsap || gsapModule.default;
      const ScrollTrigger = scrollModule.ScrollTrigger || scrollModule.default;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(".campus-hero .campus-reveal",
          { y: 48, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, stagger: 0.16, ease: "power3.out", delay: 0.15 }
        );
        gsap.utils.toArray(".campus-section").forEach((section) => {
          const reveals = section.querySelectorAll(".campus-reveal");
          if (reveals.length) {
            gsap.fromTo(reveals, { y: 42, opacity: 0 }, {
              y: 0, opacity: 1, duration: 0.85, stagger: 0.12, ease: "power3.out",
              scrollTrigger: { trigger: section, start: "top 78%", once: true }
            });
          }
        });
        gsap.utils.toArray(".campus-card, .campus-event, .campus-club").forEach((item, index) => {
          gsap.fromTo(item, { y: 48, opacity: 0 }, {
            y: 0, opacity: 1, duration: 0.8, delay: (index % 3) * 0.08, ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 88%", once: true }
          });
        });
        gsap.to(".campus-hero-image", {
          yPercent: 16, ease: "none",
          scrollTrigger: { trigger: ".campus-hero", start: "top top", end: "bottom top", scrub: true }
        });
      });
    })();
    return () => { cancelled = true; if (ctx) ctx.revert(); };
  }, []);

  return (
    <main className="campus-life-page overflow-hidden">
      <CampusLifeHero />
      <CampusOverview />
      <EventsCelebrations />
      <SportsRecreation />
      <StudentClubs />
      <section className="bg-[#f7f6f0] py-20">
        <div className="container-wide flex flex-col items-start justify-between gap-7 border-t border-[#cfd5cb] pt-8 md:flex-row md:items-center">
          <div><p className="eyebrow text-[#947344]">Your campus story</p><h2 className="mt-3 text-3xl tracking-tight md:text-5xl">There is more to discover.</h2></div>
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="inline-flex items-center gap-3 border-b border-[#987b4c] pb-3 text-xs font-bold uppercase tracking-widest">Back to top <ArrowUp size={15}/></a>
        </div>
      </section>
    </main>
  );
}
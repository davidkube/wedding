import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/sections/Hero";
import { Faq } from "@/components/sections/Faq";
import { DayPlan } from "@/components/sections/DayPlan";
import { Travel } from "@/components/sections/Travel";
import { Story } from "@/components/sections/Story";
import { StillsWall } from "@/components/sections/StillsWall";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        {/* 01 Hero · src/content/hero.ts */}
        <Hero />
        {(process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development") && (
          <div className="relative z-[2] bg-olive-black px-5 pt-7 pb-4 text-center">
            <Link href="/trivia" className="mono-caps inline-flex rounded-full bg-blush px-6 py-4 text-wine hover:bg-oat">
              Play wedding trivia · Preview →
            </Link>
          </div>
        )}
        {/* 02 FAQ + dress code · src/content/faq.ts · dressCode.ts */}
        <Faq />
        {/* 03 The day · src/content/day.ts */}
        <DayPlan />
        {/* 04 Travel · src/content/travel.ts */}
        <Travel />
        {/* 05 Story · src/content/story.ts */}
        <Story />
        {/* 06 Stills · src/content/gallery.ts */}
        <StillsWall />
      </main>
      {/* 07 Footer · src/content/footer.ts */}
      <Footer />
    </>
  );
}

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

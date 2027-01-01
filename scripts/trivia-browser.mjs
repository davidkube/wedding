// Separate guest, host and projector cookie stores, on two independent app servers.
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
export async function checkBrowser(urls, password, choices) {
  const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href);
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
  try {
    const guest = await browser.newPage({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
    const errors = [];
    guest.on("pageerror", e => errors.push(e.message));
    guest.on("request", r => { if (r.url().includes("images.unsplash.com")) errors.push("External photo"); });
    guest.setDefaultTimeout(12000);
    await guest.goto(urls[0]+"/trivia");
    await guest.getByText("Checking the round…").waitFor({state:"hidden"});
    await guest.locator("#player").fill("Mobile guest");
    await guest.locator("form button").tap();
    for (const [i, value] of choices.entries()) {
      await guest.locator(".quiz-question h1").waitFor();
      console.log("Mobile round",i+1);
      if (i===19) {
        await guest.locator('input[inputmode="numeric"]').fill("120");
      } else if ([0,4,8,12,20].includes(i)) {
        const option = guest.locator(".quiz-atlas-choice").filter({hasText:value});
        await option.tap();
        assert.equal(await option.getAttribute("aria-pressed"),"true");
      } else {
        for (const title of value.split(" / ")) {
          await guest.getByRole("button",{name:title,exact:true}).tap();
        }
      }
      if ([2,3,5,9,14,16,17].includes(i)) {
        const portraits = i < 14;
        const photos = guest.locator(".pick-options img");
        assert.equal(await photos.count(), portraits ? 2 : 4);
        for (const image of await photos.all()) {
          await image.scrollIntoViewIfNeeded();
          const info = await image.evaluate(async img => {
            await img.decode();
            return { local:new URL(img.currentSrc).origin === location.origin, width:img.naturalWidth };
          });
          assert.equal(info.local,true);
          assert.equal(info.width, portraits ? 1600 : 640);
        }
      }
      assert.ok(await guest.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), "Overflow on round " + (i+1));
      await guest.locator(".quiz-actions button[type=submit]").tap();
      if (i<21) await guest.locator(".quiz-question .quiz-row").first().filter({hasText:(i+2)+" / 22"}).waitFor();
    }
    console.log("Submitting mobile sheet");
    await guest.locator(".quiz-submit").tap();
    await guest.getByText("24 / 24", {exact:true}).waitFor();
    await guest.reload();
    await guest.getByText("24 / 24", {exact:true}).waitFor();
    assert.deepEqual(errors,[]);
    console.log("Mobile reload passed, checking remote MC");
    const mc = await browser.newPage();
    const screen = await browser.newPage({viewport:{width:1280,height:720}});
    await screen.goto(urls[1]+"/trivia/screen");
    await mc.goto(urls[0]+"/trivia/host");
    await mc.locator('input[type=password]').fill(password);
    await mc.getByRole("button",{name:"Sign in"}).click();
    mc.on("dialog", d=>d.accept());
    await mc.getByRole("button",{name:"Close entries"}).click();
    await mc.getByText("New round", {exact:true}).waitFor();
    await mc.locator("select").selectOption("11");
    await mc.getByRole("button",{name:"Reveal",exact:true}).click();
    await screen.locator(".quiz-reveal").filter({hasText:/^15:30$/}).waitFor();
    await screen.getByText("16:00 also earns a point.").waitFor();
    await mc.getByRole("button",{name:"Show leaderboard",exact:false}).click();
    await screen.locator(".quiz-standings li").filter({hasText:"Mobile guest"}).waitFor();
    console.log("Mobile Chrome completed 22 rounds, reload and independent MC / projector sync.");
  } finally { await browser.close(); }
}

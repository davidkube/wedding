// Vercel runs this alongside the game tests after Next prerenders this PR.
// Inspect server HTML only, excluding serialized data and hydration scripts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function html(route) {
  const output = readFileSync(".next/server/app/" + route + ".html", "utf8");
  const markup = output.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  assert.doesNotMatch(markup, /NEXT_HTTP_ERROR_FALLBACK|This page could not be found/);
  return markup;
}

test("the wedding homepage links to the trivia preview", () => {
  const page = html("index");
  assert.match(page, /href="\/trivia"/);
  assert.match(page, /Play wedding trivia/);
});

test("the guest entry form renders and links to the MC desk", () => {
  const page = html("trivia");
  assert.match(page, /Your name or nickname/);
  assert.match(page, /public leaderboard/);
  assert.match(page, /two bonus points/);
  assert.match(page, /<input[^>]*id="player"/);
  assert.match(page, /href="\/trivia\/host"/);
});

test("the MC desk shows submitted scores, offers sample players and opens the projector", () => {
  const page = html("trivia/host");
  assert.match(page, /Guest scores appear automatically after submission/);
  assert.match(page, /Try a reveal with three sample players/);
  assert.match(page, /Jump to a question/);
  assert.match(page, /href="\/trivia\/screen"/);
  assert.match(page, /href="\/trivia"/);
});

test("the projector starts in the lobby and links back to the desk", () => {
  const page = html("trivia/screen");
  assert.match(page, /How well do you/);
  assert.match(page, /another tab of this browser to start/);
  assert.match(page, /href="\/trivia\/host"/);
});

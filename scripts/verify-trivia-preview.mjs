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

test("guest page contains no MC link", () => {
  const page = html("trivia");
  assert.match(page, /Your name or nickname/);
  assert.match(page, /public leaderboard/);
  assert.doesNotMatch(page, /href="\/trivia\/host"/);
});

test("the host HTML exposes no answer key", () => {
  assert.doesNotMatch(html("trivia/host"), /Answer key|Bardelli|Harry Potter/);
});

test("the independent projector connects to the MC", () => {
  assert.match(html("trivia/screen"), /Connecting to the MC/);
});

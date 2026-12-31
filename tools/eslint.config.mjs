/* JavaScript の点検の決まり（npm run lint --prefix tools。homepage のフォルダを基準に動く） */
import js from "@eslint/js";
import globals from "globals";

/* ほかのファイルの window.○○ として使える名前 */
const SHARED = [
  ...["SITE", "NEWS", "NEWS_TAG", "HELP", "CHARACTERS", "CharaParts"],
  ...["snsHTML", "storeHTML", "newsItemHTML", "watchReveal", "petals", "owTrack"],
  ...["owBgm", "owVol", "owSfx", "owSnap", "owHeroPlay", "owCurtainSet", "owCurtainClose"],
  ...["owFaqMount", "owRankMount", "owCharaPoke", "owCharaMount", "owNewsMount", "owSubnavMount"],
];

export default [
  js.configs.recommended,
  { rules: { "no-irregular-whitespace": ["error", { skipStrings: true, skipTemplates: true }] } },
  {
    files: ["assets/js/*.js"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "script",
      globals: {
        ...globals.browser,
        gtag: "readonly",
        ...Object.fromEntries(SHARED.map((name) => [name, "readonly"])),
      },
    },
  },
  {
    files: ["tools/**/*.js"],
    languageOptions: { ecmaVersion: 2024, sourceType: "commonjs", globals: { ...globals.node, ...globals.browser, SITE: "readonly", NEWS: "readonly", NEWS_TAG: "readonly", HELP: "readonly", CHARACTERS: "readonly", CharaParts: "readonly", snsHTML: "readonly", storeHTML: "readonly" } },
  },
];

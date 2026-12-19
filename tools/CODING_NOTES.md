# Coding notes (Master Thread, Dec 18 2026)

Owner: "scour the internet in ways of improving yourself for coding wise like any adding to help streamline things".

## Done
- `tools/audit.py` now fails when a script uses a `config.js` constant it never imported (comments and strings stripped first).
  That bug only shows up as a ReferenceError in the real game. It is how [Mob]'s hush check failed on Dec 18, when the import line shifted.
  Tested by deleting `LURE_R` from main.js line 8 in a scratch copy: the audit caught it.
  It joins the existing checks for duplicate top-level names, import clashes and imports of names that aren't exported.

## Worth adding (needs Node.js; the owner installs it with `sudo apt install -y nodejs npm`, about 100 MB)
1. **`node --check VillagerCold_BP/scripts/*.js`**: a real JavaScript parser. It finds every syntax error in a second, without booting a server.
2. **Type-check against Mojang's own typings**: run `npm i -D typescript @minecraft/server@2.9.0 @minecraft/server-ui@2.0.0`, add a `jsconfig.json` with `"checkJs": true`, then run `npx tsc -p .`.
   It flags misspelled or missing API methods and wrong argument types (`applyKnockback`'s two forms, `getEffect`, `fillBlocks` options), which we can only find today by running the game.
   The community ScriptAPI repo type-checks its samples the same way ([JaylyDev/ScriptAPI](https://github.com/JaylyDev/ScriptAPI)).
   Keep `node_modules` out of git and out of the packs.
3. **Mojang's ESLint rules**: [eslint-plugin-minecraft-linting](https://www.npmjs.com/package/eslint-plugin-minecraft-linting) (from Mojang's [minecraft-scripting-libraries](https://github.com/legopitstop/minecraft-scripting-libraries) repository) has best-practice and anti-pattern rules for Script API code.
- References: the [Script API docs](https://learn.microsoft.com/minecraft/creator/scriptapi), [per-version API docs](https://jaylydev.github.io/scriptapi-docs/) generated from the official typings, and the [Bedrock Wiki on scripting](https://wiki.bedrock.dev/scripting/starting-scripts) and [on schemas](https://wiki.bedrock.dev/meta/using-schemas).
- The vanilla JSON is in `~/bedrock-samples-ref`: grep it before guessing a component's shape.

## Habits we keep (learned the hard way)
- Run one server at a time. Tell the other threads before starting one, and wait for "free". `tools/servertest.sh` takes down any running `./bedrock_server`.
- `/tmp` is RAM, and disk is about 600 MB: delete builds and logs after use.
- When a test reads blocks, keep a ticking area over them while it reads. Remember that `getTopmostBlock` skips liquids.

# Sprite audit — 2026-12-21

Source: recursive GitHub tree of main at 52abf22913827b793cd11d60ee3c3d4f08a4849d (567 bundled image files), plus static review of actual Sprite consumers, dynamic paths, CSS and combat event mapping. Catalogue-only visibility is not gameplay usage. This is a static inventory, not browser runtime screenshot QA. Verified all 150 expected enemy files and all 50 canonical hero skill icon filenames against the actual repository tree: 200/200 present. The in-app Asset Catalogue now includes separate creature-view coverage counters.

| Group | Files | Integration status |
|---|---:|---|
| Aspect diagrams | 2 | Previously unused; wired into Archive reference as thumbnail and full-size linked image |
| Aspects | 5 | Hero/HUD, towers, skills, archive |
| Attributes | 3 | Hero cards, skills and overview |
| Avatar borders | 5 | Profile cosmetics |
| Background | 6 | Town and five hero preview Aspect backgrounds |
| Banners | 1 | Summoning banner |
| Battlefields | 5 | Combat; campaign wave preview now shares selected chapter field |
| Branding | 4 | App icon and favicon integrated; game-logo and title-banner reserved |
| Breakthrough stars | 3 | Roster and hero progression |
| Buildings | 11 | Town, modal and archive, including Quest Board |
| Combat effects | 22 | Shared attack, hit, area, buff, debuff, shield and heal families; runtime frequency varies |
| Companions | 20 | Five circle and five full illustrations used; portrait and side views reserved |
| Enemies | 150 | 25 × six views: circle, portrait, full, side, attack, recoil. Circle newly used by Archive; portrait in Lab; full in Archive; side/attack/recoil combat |
| Hero fragments | 10 | Five backgrounds and borders composed dynamically with hero art |
| Heroes | 150 | 25 × six views used in roster, profile, summon, archive, overview and combat |
| Interface rewards | 10 | Available in HUD, mail, quest/reward and lock states |
| Plants | 16 | Four crop growth cycles; no additional crop art required |
| Ranks | 4 | Hero cards, badges and summon reveal |
| Resources | 50 | All canonical image families available; activity/reward visibility depends on acquisition and implemented systems |
| Skills | 50 | Canonical hero skill artwork, 2 per hero |
| Slots | 6 | Four gear slots; generic hero and pet slots reserved |
| Stats | 7 | Hero overview / stats |
| Status icons | 27 | Six base and 21 reaction icons; distinct animated reaction effects are separate and still missing |

## Existing artwork not currently needed in active gameplay
- companions/{verdant,tidal,machine,hollow,radiant}_portrait.webp (5): alternate art; circle sprites preferred.
- companions/{verdant,tidal,machine,hollow,radiant}_side.webp (5): planned companion combat, not currently implemented.
- branding/game-logo.webp, branding/title-banner.webp: reserved for future title/loading presentation.
- slots/slot-hero.webp and slots/slot-pet.webp: generic slot graphics, not required by the current illustrated team layout.
- Conditional content such as higher-rank resources, skill manuals, the special summoning scroll, five Bosses, later battle regions and reaction/status art may never appear during a normal early campaign session despite mappings or Lab/catalogue access. Reuse when gameplay becomes available rather than regenerate.
- Generic hero-shard resource still lacks a distinct sprite by design: use the existing layered hero-specific fragment artwork once inventory supports per-hero shard stacks.

## Generation checklist — updated 2026-12-22
- GENERATED AND EXPORTED: 18 environment backgrounds (eight activity/world locations, ten building interiors) as 1024×512 opaque PNGs. Imported as 1024×512 WebP in background/environments and mapped to existing screens. Browser visual QA remains pending.
- RETIRED: nine old prototype gear concepts. The canonical 54 item illustrations are all generated and imported.
- GENERATED: All 50 paired hero and enemy Ultimate + Defeat source sheets (90 required poses, 10 optional Regular Ultimate poses); cropped and imported as 100 independent transparent WebP files. Existing attack/recoil poses remain valid fallbacks; visual QA remains pending.
- PRESENT IN REPOSITORY: 21 named reaction effect sprites, as verified in the later prompting.txt audit.
- Optional only after mechanics/art requirements are approved: unique event/banner images, location thumbnails, and new material or equipment designs. Do not generate any hatching imagery, generic UI, duplicate hero fragments, crop or enemy sheets.

See prompting.txt for detailed prompts. Counts refer to files/output assets, not generator calls. Verify composition and facing in a browser before marking visual QA complete.


## Combat pose geometry follow-up

Measured the actual alpha bounds of all 150 combat poses (25 heroes and 25 creatures, three poses each). The old fixed-slot contain scaling independently fitted each image canvas, including transparent padding: in the front row, 50 of the 100 non-idle poses changed visible height by over 10%, and 29 changed by over 25%. Abyssfang recoil reached 2.21 times idle height; Rook hurt 1.59 times. Maelis idle occupies only 241 of its 635 canvas pixels horizontally, while its attack occupies 623; different aspect ratios and padding led to visibly inconsistent sizes. The old unit-level depth stacking context also placed HUDs behind later foreground artwork.

The renderer now sizes each pose against the idle visible height, preserves image aspect ratio, aligns the bottom visible extent and uses a lower-silhouette weighted support point (mirrored for enemies). Moving art/effects and fixed HUD/numbers have independent depth layers. The support point is an automated heuristic, not a hand-authored anatomical foot anchor; live visual QA and any manual overrides remain open. No source artwork was modified. Run `python scripts/audit-combat-sprites.py src/assets > src/playground/combat/spriteMetrics.js` with Pillow when replacing or adding poses. Geometry tests cover all 50 units and both rows/facings. Unmeasured future poses retain the existing fallback rendering until the metadata is regenerated.


## Equipment and current prototype art (2026-12-22)

| Group | Count | State |
|---|---:|---|
| Named gear | 36 | Imported, 256×256 transparent WebP |
| Starter gear | 18 | Imported, 256×256 transparent WebP |
| Aspect damage swords and shields | 10 | Generated and imported, 256×256 |
| Equipment rarity gemstones | 5 | Generated and imported, 256×256 |
| Rarity upgrade chevrons | 1 | Generated and imported, 256×256 |
| Crafting materials (Equipment Alloy, Enchanted Fibre) | 2 | Generated and imported, 256×256 WebP |
| Life Leech | 1 | Generated and imported, 256×256 WebP |
| Training, Promotion, Basic Skill, Ultimate Skill, Breakthrough, Dismantle | 6 | Generated, cropped and wired into existing action/skill presentations |
| Environment backgrounds | 18 | Imported and mapped |
| Hero Ultimate + Defeat, Elite/Boss Ultimate + Defeat, Regular Defeat | 90 | Imported, measured and mapped |
| Regular enemy optional Ultimate | 10 | Imported but unused, no gameplay gauge |

All 79 equipment, stat and utility sprites checked for 256×256 dimensions and transparent alpha. 21 reaction-effect files already exist in the repository. Companion combat, unique item effect artwork, hero victory poses and future event imagery remain deferred rather than initial requirements. Current prompt identifiers 182–206 document the generated and imported icons.


Recovered sheets use silhouette-aware crops rather than a fixed centre cut, including Moss, Sable, Rook and narrow-gap enemies. Original transparent sheet proportions are preserved across Ultimate and Defeat. All 100 exports have alpha; all 18 background exports are exactly 1024×512. The sprite geometry catalogue now has 250 poses and defeat height is relative to its paired Ultimate. Visual contact-sheet audit complete; in-browser pose transitions remain to be tested.

## Current actionable art backlog — 2026-12-22

Verified the complete recursive main tree at commit
3aba41e37babc4baa484c423788feb84c9296e46: 802 bundled image files,
including 200 hero views, 200 enemy views, 50 hero skill icons, 21 reaction
effects, 54 equipment icons and 18 new environments. This section supersedes
older generation/import notes above. Static verification only, not a live
browser audit.

| Priority | Asset | Final count | Prompt / action |
|---|---|---:|---|
| P1 | Enemy Basic ability icons | 25 | 224–268, enemy ability master |
| P1 | Elite and Boss Ultimate icons | 15 | Same five per-Aspect 3x3 atlases |
| P1 | Boss passive icons | 5 | Same atlases; individual effects, no Regular Ultimates |
| P1 | Introduction/Permanent banner replacement | 1 | 269, summon banner master; both screens share it |
| P2 | First Special banner | 1 | 270, master ready; cast/theme pending questionnaire |
| P2 optional | Three missing displayed status icons and generalized passive icon | 4 | 271–274, small utility master; reuse stat/action aliases meanwhile |

46 concrete outputs (five 3x3 atlases + one banner), one conditional banner,
four optional utility icons (one 2x2 atlas) = 51 outputs in eight source
images if all approved. All generation deferred by request.

### Integration / QA, no new artwork required
- Enemy skills: after generation, share the existing SkillArtwork/card resolver
  across Bestiary, campaign enemy details, Boss challenge details and Combat
  Testing Lab. The Archive currently summarizes skill names as text; Lab
  previews them via text. Present Basic/Ultimate/Passive only when defined.
  Add catalogue coverage for the 45 canonical name/path pairs and fallbacks
  by ability slot; reuse existing rich descriptions. Don't alter combat rules.
- Summoning: current first-banner.webp (1774×887, opaque) is shared by
  Introduction/Permanent through a hard-coded SCSS background. Replace
  with one simpler composition; reuse shared banner structure, allow
  per-banner artwork via data, verify responsive hero crop/overlay contrast.
  Permanent view currently renders the introductory milestone cards too;
  render those only during induction and show real permanent pity instead.
  Special Summoning Scrolls already exist; wire special banner mechanics and
  currency only once approved. Existing Starseals icon is catalogued; surface
  in HUD and premium exchange when spending/acquisition are defined.
- Combat: all 250 idle/attack/recoil/Ultimate/Defeat poses, including the 10
  optional Regular Ultimate poses, are imported. Verify actual silhouettes,
  health/gauge alignment, partial defeat opacity, damage timing, all five
  battlefields, larger Boss placement and reaction/projectile VFX in browser.
  Keep optional Regular Ultimate poses dormant; no gameplay gauge added.
- Combat statuses: Twin Tempo, Disorienting Cut and Damage Reduction use
  text fallback in the current combat HUD; alias the existing critical-rate,
  effect-accuracy and defence icons or draw the optional 271–273 later.
  Keep turn counts and accessibly named tooltips. Other named weapon procs
  can reuse weapon artwork, relevant status, heal/shield or gauge icons.
- Hero-specific fragment art: continue using existing 10 layers and portraits
  in inventory/duplicates/Shrine; generic hero-shard does not require a separate
  unique sprite if layered composition is used.
- All 18 environments: registered and mapped, but check responsive overlays,
  content legibility and transitions. The five tower scenes and Descent
  should be reused when the actual modes are activated.
- Building / economy art: 10 job icons, Building Supplies, crops, feed,
  manuals, dust, equipment materials, scrolls, energy and Sigils already
  exist. Connect to real workforce production, rewards, selection controls
  and hover tooltips. No new materials required for the proposed economy.
- Companions: 5 full and 5 circle views already used; 5 portrait and 5 side
  views remain reserved. Integrate side views when companion combat is
  designed. Existing branding/game-logo and title-banner are reserved for
  title/loading; generic hero/pet slots are available if empty slots need
  them. No companion hatching artwork.
- Record filename resolution, actual use (not merely catalogue listing),
  dimensions/alpha and screenshot QA separately in Asset Catalogue.

### Deferred, only if gameplay introduces a concrete need
- Optional separate victory poses, companion attack / hurt / ability artwork,
  new hero and enemy families, additional boss-specific arenas, event
  illustrations, distinct expedition thumbnails, additional crops,
  per-weapon unique proc icons and future material families. None are required
  for the current prototype; prefer reuse before generating more.

### Enemy ability artwork and combat interface update (2026-12-22)

The five Aspect enemy ability atlases (224–268) have been generated as
1254×1254 RGBA source images. Adaptive alpha-safe cell boundaries, largest
connected silhouette and transparent padding produce 45 distinct 256×256 WebP
runtime icons under skills/enemies/{aspect}/. Each Aspect also has a
768×768 WebP atlas and row-major manifest in docs/artwork/enemy-ability-atlases.
All 25 Basic, 15 Ultimate and 5 Boss passive icons are now used by the shared
ability artwork resolver in Bestiary, campaign wave cards, Boss details,
Combat Lab and the new combat roster rails. Existing hero artwork is unchanged.
The new cut-in reuses dedicated Ultimate side poses, so no additional character
art was required. Regular enemies stay Basic-only. Companion slots are
presentation-only; no fabricated companion Health or Ultimate stats.
Remaining art: shared banner replacement (269), conditional special banner
(270), and optional four utility icons (271–274). Browser QA remains open.

## Pose calibration follow-up
Pip Ultimate and paired defeat use a provisional 0.75 runtime scale correction based on playtest screenshots. Audit script supports --contact-sheets and --corrections JSON; all other anatomical calibrations and browser verification remain pending. No source artwork changed.

- Visual audit of 125 uploaded hero combat poses: 50 new explicit calibration entries across 19 heroes; existing six ultimate corrections retained. Estimates based on contact sheets, not automated landmark detection. Enemy artwork audit and browser verification pending.

- Enemy pose calibration deferred at user's request: no visible scaling defects reported. Existing enemy geometry retained.

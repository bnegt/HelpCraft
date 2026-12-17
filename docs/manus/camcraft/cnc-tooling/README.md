# Video 2 · Choosing CNC tools for routers, molds and composites

**Färdig videolängd:** 9:45. Skärminspelning med engelska textskyltar, verktygsbanor och enkla diagram. Kapitlen kan spelas in med digitala underlag som finns i HelpCraft. Texten i kolumnen **Textskylt** är avsedd för korta skyltar i den ordning tabellen visar.

**Målgrupp:** nybörjare och operatörer med viss CNC-vana. Tittaren ska kunna motivera ett verktygsval utifrån material, geometri, operation, maskin och ytkrav och veta vilka uppgifter som måste kontrolleras före körning.

**Program och modeller:** visa SolidCraft 0.66.0 och Sample Plate kort för de plana ytorna och hålen. Huvuddemon använder HelpCrafts [mould-insert.obj](../../../../tests/fixtures/mould-insert.obj) i CamCraft 0.32.0. Modellen är en 100 × 70 × 25 mm formdetalj med ett plant parti runt en oval skål och en kupol. Märk modellbytet på skärmen. [SolidCraft 0.66.0](https://github.com/tangency-labs/solidcraft/releases/tag/v0.66.0) · [CamCraft 0.32.0](https://github.com/NeoTech/Camcraft/releases/tag/v0.32.0) · [Forminsatsens befintliga manus](../3d-surface/README.md)

## 0:00–0:40 · Från detalj till verktygsval

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Visa Sample Plate i SolidCraft. Peka ut en plan yta och ett hål. Byt till forminsatsen i CamCraft och peka ut skålen och kupolen. | Filnamnet syns när demonstrationen byter modell. | Start with the material, shape, operation, machine and required finish. |
| Visa Tool Library och highlighta ett plant skär och en kulfräs. | Koppla verktygets form till ytan i vyn. | A flat floor and a curved surface need different tool geometry. |

## 0:40–2:00 · Verktygsfamiljer och geometri

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Visa planfräs, kulfräs och torusfräs i Tool Library eller som märkta sektionsskisser. | Plan botten, rundad spets respektive plan mitt med hörnradie. | Flat end mill for flat floors. Ball nose for curved surfaces. Bull nose for a corner radius. |
| Visa grovfräs, kompositfräs, fasfräs och borr som enkla sektionsskisser där katalogen saknar ett passande exempel. | Varje skiss har en funktion eller geometri. Visa ett borrhål och en spiralinterpolation som två olika ingångar. | Roughing removes bulk. Composite tooling targets the laminate edge. Chamfer cutters shape an edge. Check whether a mill can plunge. |
| Lägg måttpilar på en profilskiss av fräs och hållare. | Diameter, skaft, skärlängd, totallängd, utstick, skärantal, spiralvinkel och spånutrymme. | Diameter sets access. Flute length sets cutting reach. Stick-out affects clearance and stiffness. |

## 2:00–3:20 · Material och kantkvalitet

Visa en materialmatris med schematiska spånpilar och kantprofiler. Använd färdiga provbitar som tillägg om de finns tillgängliga och kan identifieras.

| Material | Bild och textskylt |
|---|---|
| MDF och trä | Visa uppåt- och nedåtskärande spiraler samt kompression. *Chip direction affects which face stays clean.* |
| Formskiva | Visa raden för den valda kvaliteten i tillverkarens guide. *Use the exact board grade when looking up starting data.* |
| Glasfiber och kolfiber | Markera fiberresning och delaminering i en schematisk kantvy. *Compare carbide, diamond-coated tools and PCD for the actual laminate.* |
| Aluminium | Rita spånrummet och en möjlig materialpåbyggnad. *Check chip evacuation and the specified lubrication.* |
| Plast | Visa en enskärig O-fräs och en principskiss av en smält kant. *Look for a clean edge and chips that leave the cut.* |

[Sikas bearbetningsguide för SikaBlock](https://industry.sika.com/dam/dms/global-industry/s/general-guidelinemillingparametersforsikablock.pdf)

## 3:20–5:45 · Huvuddemo i CamCraft

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Importera **mould-insert**, passa in stocken med noll marginal och visa profilen. | Placera en sektionsvy eller kameravinkel som visar den plana kanten och den välvda skålen samtidigt. | This mould insert has a flat rim and a curved cavity. |
| Visa **3D Pocket › Offset rings** med Ø8-planfräs och jämför med en separat Ø6-planfräs på samma utgångsstock. | I provjobben användes Bottom Z 14, Stepdown 2 mm och 0,5 mm bearbetningsmån, med katalogverktygen **EM-0800-4FL** och **EM-0600-4FL**. Båda banorna genererades i 0.32.0. Båda lämnade nivåerna Z 15 och 14 eftersom ytorna där var för trånga med den valda marginalen. Visa den anteckningen och jämför banorna där de faktiskt skiljer sig. | Compare the tools on the same stock. Both leave material at the narrowest levels in this example. |
| Visa **3D Finish › Parallel** med Ø6 kulfräs **BN-0600**. | Visa den provkörda banan med Bottom Z 14 och Waterlines av. Peka ut branta partier som enligt anteckningen lämnas till vidare bearbetning. Använd bara cykeltid om provjobben jämför samma arbetsområde och ytkrav. Märk beräknad tid som uppskattning. | The ball nose follows the curved cavity. Check the notes and the remaining stock. |
| Visa en kort principskiss över fast verktygsaxel och vridbar verktygsriktning. | Koppla verktygsvalet till åtkomst vid 3- och 5-axlig bearbetning. | Tool orientation affects access. The holder and fixtures need clearance along the path. |

## 5:45–7:00 · Skärdata från ett datablad

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Visa formskivans tillverkarguide och markera hur kvalitetens rad hittas. Peka sedan på motsvarande skärdatafält i CamCraft. | Använd värden från den aktuella kombinationen verktyg och material när den valts för en verklig körning. | Start from the cutter and material data. Check spindle, holder and machine limits. |
| Lägg formeln ovanpå vyn. Rita skärdjup, sidosteg och rotations- och matningspilar. | Visa enheter och effektivt antal skär. Peka ut skillnaden mellan med- och motfräsning. | Feed rate = RPM × effective teeth × feed per tooth. Stepdown is depth per level. Stepover is sideways spacing. |

[Sandvik Coromants fräsformler](https://www.sandvik.coromant.com/en-gb/knowledge/machining-formulas-definitions/milling-formulas-definitions)

## 7:00–8:15 · Hållare, mätning och säker körning

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Visa en måttsatt skiss av hållare, hylsa och verktyg, sedan en sektion genom stock och uppspänning. | Visa grepparea, utstick, installerad verktygslängd, skärlängd och avståndet till uppspänningen. Bilden är en manuell frigångskontroll. | Match the collet to the shank. Follow the holder maker’s clamping procedure and check tool length, runout and clearance. |
| Visa en kort checklista före körning. | Uppspänning, skydd, utsug, rätt verktyg och offset samt maskinens och hållarens varvtalsgränser. | Check guarding, extraction and workholding. Stop by the machine procedure if the setup shifts, the tool breaks or extraction fails. |

För fysisk maskinkörning gäller maskinens instruktioner, riskbedömningen och det aktuella materialets säkerhetsdatablad. [Arbetsmiljöverket om arbetsutrustning](https://www.av.se/produktion-industri-och-logistik/anvandning-av-arbetsutrustning/) · [AFS 2023:11](https://www.av.se/arbetsmiljoarbete-och-inspektioner/publikationer/foreskrifter/afs-202311/)

## 8:15–9:15 · Läs resultatet och felsök

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Visa återstående stock i CamCraft och jämför sedan rena och ojämna kanter som schematiska exempel. | Märk simulering och schematiska exempel på bild. Visa grader, delaminering, brännmärken och märken från vibration. | Check remaining stock in CAM. On the part, look for burrs, lifted fibres, heat marks and chatter. |
| Visa en förstorad skiss av ett nytt och ett skadat skär. | Koppla respektive symtom till en kontroll, som uppspänning, spånevakuering, kast, ingrepp eller verktygsslitage. | Inspect the edge after stopping the machine. Remove chipped tools from service. Clean and store tools as the maker specifies. |

## 9:15–9:45 · Sammanfatta verktygsvalet

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Visa forminsatsen igen och peka på plan yta, välvd yta och det område där provbanorna lämnar material. | Avsluta med ordinarie outro. | Choose for the material and surface. Check reach and cutting data. Verify the path and the result. |

[Video 1 · 3D roughing and finishing](../3d-rough-finish/README.md)

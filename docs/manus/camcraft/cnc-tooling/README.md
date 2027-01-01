# Video 2 · Choosing CNC tools for routers, molds and composites

**Förslag:** 11:30, med ett rimligt spann på **10:30–12:30** efter provläsning och klippning. Tidsplanen rymmer ungefär åtta minuters speakerröst och tre till fyra minuter för närbilder, simulering och resultatjämförelser. Speakerrösten är på engelska, i linje med CamCraft Tutorials.

**Målgrupp:** nybörjare och operatörer med viss CNC-vana. Efter videon ska tittaren kunna motivera ett verktygsval utifrån material, geometri, operation, maskin och ytkrav och veta vilka uppgifter som måste kontrolleras före körning.

**Program vid planeringen den 17 december 2026:** SolidCraft **0.66.0** och CamCraft **0.32.0**, båda senaste stabila releaser vid kontrollen. Kontrollera releaserna igen om inspelningen sker senare. Lägg versionsnumren i första skärmbilden och i videobeskrivningen. [SolidCraft 0.66.0](https://github.com/tangency-labs/solidcraft/releases/tag/v0.66.0) · [CamCraft 0.32.0](https://github.com/NeoTech/Camcraft/releases/tag/v0.32.0)

Utgå från en formdetalj med en fri plan yta, en rundad formyta och en trång radie. Visa samma modell i SolidCraft och CamCraft. Huvuddemon är grovfräsning och finbearbetning i formskiva. Visa laminattrimning och MDF som provbitar, och använd korta närbilder för aluminium, plast och verktygsslitage. Kontrollerna nedan är inspelningsunderlag. De föreslagna demonstrationerna behöver provköras före inspelning.

## Manus och bildplan

### 0:00–0:40 · Från detalj till verktygsval

**Bild:** Lägg ett plant, ett kulformat och ett hörnradiefräsverktyg bredvid den färdiga formdetaljen. Klipp till SolidCraft och markera bottenytan, formytan och den trånga radien. Lägg frågorna *Material? Geometry? Operation? Machine? Finish?* på skärmen.

**Speakerröst**

> Before choosing a cutter, look at the part. This face needs to be flat, this surface curves, and this corner limits the cutter diameter. Then ask what the material is, what the machine and holder can handle, and what finish the next process needs. Those answers tell you which tool to start with. We’ll use one mold shape to show how the choice changes between roughing, semi-finishing and finishing.

### 0:40–2:10 · Verktygsfamiljer och geometri

**Bild:** Visa verktygen i närbild bredvid en enkel sektionsbild. Märk ut diameter, skaft, skärlängd, totallängd och utstick på ett verkligt verktyg och hållare. Visa spånrummet och spiralvinkeln från sidan. Lägg verktygsfamiljerna i korta klipp i ordningen nedan. Låt tittaren se den aktuella geometrin när den nämns.

| Verktyg | Närbild och resultat |
|---|---|
| Flat end mill | Plan botten, ficka och spår. Visa varför diameter begränsar hörnradien. |
| Ball nose | Rund spets och svep över en välvd formyta. Visa spåren mellan intilliggande banor. |
| Bull nose | Plan mitt med hörnradie. Visa skillnaden i övergången mellan botten och vägg. |
| Roughing cutter | Visa den aktuella grovfräsens skärgeometri och materialet som sparas till finbearbetningen. |
| Composite cutter | Visa en kompositfräs och två färdiga laminatkanter med olika kvalitet. |
| Chamfer cutter / V-bit | Visa skärvinkeln bredvid en fas och en graverad linje. |
| Drill | Visa ett borrat hål och en animerad spiralinterpolation med lämplig pinnfräs. |

**Speakerröst**

> A flat end mill gives us a flat floor. A ball nose follows a curved mold surface, and a bull nose keeps a flat centre with a radius at the corner. A dedicated roughing cutter is designed to remove material efficiently before a finish pass. A composite cutter is chosen for the laminate and its edge quality. A chamfer cutter or V-bit makes the edge or mark that matches its angle. Use a drill for drilling, or a suitable milling cutter for a programmed helical hole. Check how the tool can enter the material. Some end mills cannot plunge.
>
> Diameter controls access. Cutting length tells you how far the cutting edges reach. Stick-out tells you how far the tool projects from the holder. A longer tool may reach farther, while extra stick-out can increase deflection. Flute count and helix affect the room for chips and how cutting forces act on the work. Look at those features and the coating before treating two tools of the same diameter as interchangeable.

### 2:10–3:30 · Material och kantkvalitet

**Bild:** Lägg materialproverna på bordet bredvid tillhörande verktyg. Använd färdiga prover för MDF och laminat. Visa båda sidor av MDF-provet och en förstorad laminatkant.

| Material | Vad bilden ska visa |
|---|---|
| MDF och trä | Jämför uppåt- och nedåtskärande spiral samt kompressionsfräs. Visa ovansida, undersida, damm och eventuell urflisning. |
| Formskiva, exempelvis SikaBlock | Visa namnet på den valda kvaliteten och matcha det mot tillverkarens bearbetningsblad. |
| Glasfiber och kolfiber | Visa slät kant, fiberresning och delaminering. Visa hårdmetall, diamantbelagt verktyg eller PCD som exempel beroende på laminat och serie. |
| Aluminium | Visa ett skär avsett för aluminium, spånutrymmet och ett stillbildsexempel på materialpåbyggnad. |
| Plast | Visa en lämplig enskärig O-fräs och jämför en ren kant med en kant där material smält. |

**Speakerröst**

> In wood and MDF, chip direction affects which face stays clean. An upcut pulls chips upward, a downcut pushes them down, and a compression tool combines the two directions when both cutting zones engage as designed. For tooling board, start with the actual board grade. For glass fibre or carbon fibre, inspect the laminate edge for lifted fibres, chips and separation between layers. Carbide, diamond-coated tools and PCD are options to compare against the laminate and expected tool life. In aluminium, choose geometry that gives the chips room to leave and check the specified lubrication. In plastic, look for clean chips and a clean edge. A suitable single-flute tool can help in some materials. Use the specific supplier’s guidance for each sample.

**Underlag för materialval.** [Sikas bearbetningsguide för SikaBlock](https://industry.sika.com/dam/dms/global-industry/s/general-guidelinemillingparametersforsikablock.pdf)

### 3:30–6:05 · Huvuddemo i SolidCraft och CamCraft

**Bild:** Markera detaljens ytor i SolidCraft. I CamCraft visar du stock, spännytor och en verktygsuppsättning med fräs och hållare. Visa grovbanan, kvarvarande material efter grovfräsning, eventuell halvfinbearbetning och separata finbanor för den plana och välvda ytan. Dela skärmen för att jämföra större och mindre verktyg med samma ytkrav och samma avgränsning där det går. Visa uppmätt yta eller faktisk jämförbar simuleringsdata när sådan finns. Märk simulerad bearbetningstid som uppskattning.

**Speakerröst**

> Start with the largest suitable cutter that reaches the open area and clears the holder. The roughing pass removes the bulk of the stock and leaves a controlled allowance. In this corner, the first tool cannot reach all the remaining material. That’s a reason to use a smaller tool locally, or to add a semi-finishing pass when the remaining stock varies enough to make finishing uneven.
>
> Now split the finish by surface. Choose a flat-end tool and a verified strategy for the flat area. For this curved patch, show the ball-nose path and inspect the marks between passes. A smaller cutter can reach more detail. It may also need more passes, so compare the surface you get with the machining time and only use it where the detail calls for it.
>
> Use the same reasoning for a pocket, a full-width slot, a profile trim, a drilled hole and a chamfer. Each operation changes how much of the edge is engaged or how the tool enters. On a three-axis router, the tool axis is fixed during the cut. Where a suitable five-axis setup is available, a different tool orientation can improve access. The holder and fixtures still need clearance throughout the move.

**Kontroll före inspelning:** Modellens plana och välvda yta ska gå att välja och särskilja. Prova verktyg och strategi i CamCraft 0.32.0 och använd den kombination som faktiskt genererar rätt bana. Filma kvarvarande stock, ingång och hållarfrigång när de går att visa. Hämta tiderna från samma verifierade jämförelse. Video 1 går djupare i de specifika CamCraft-strategierna.

### 6:05–7:35 · Skärdata från ett datablad

**Bild:** Ta en verklig tillverkartabell för den valda fräsen och formskivan, märk aktuell rad och visa hur den omsätts till fälten i CamCraft. Lägg matning = varvtal × effektivt antal skär × matning per tand på skärmen. Rita skärdjup (*stepdown*) och sidosteg (*stepover*) i samma enkla sektionsbild. Visa med- och motfräsning med pilar.

**Speakerröst**

> Start with the cutter maker’s data for the exact tool and material. Cutting speed is the speed of the cutting edge. Spindle speed is revolutions per minute. Multiply spindle speed by the effective number of cutting edges and feed per tooth to get the programmed feed. Stepdown controls depth per level and stepover controls sideways spacing. Climb and conventional milling change how the cutter enters and leaves the material. Check which direction suits the machine and setup.
>
> Confirm that the starting values fit the spindle, holder, tool, workholding and the machine’s feed range. If there is a machine limit, return to the maker’s guidance and check the combination again. A test cut on the actual material gives you evidence about finish, chip evacuation and stability before you use the values on the part.

**Underlag för skärdata.** [Sandvik Coromants fräsformler](https://www.sandvik.coromant.com/en-gb/knowledge/machining-formulas-definitions/milling-formulas-definitions)

### 7:35–9:05 · Hållare, mätning och säker körning

**Bild:** Med spindeln säkrad enligt maskinens rutin, visa ren hylsa och verktygsskaft, rätt greppområde, uppmätt utstick och kontroll av kast. Klipp till längd- och diametervärden i CamCraft samt en simulerad hållarkollision. Visa arbetsstyckets uppspänning, skydd och utsug före varje klipp med körning.

**Speakerröst**

> Before running, confirm that the holder and collet match the spindle and the tool shank. Clean and inspect the parts, then follow the maker’s clamping procedure and torque. Measure the installed tool length and diameter for the setup, and check runout according to shop procedure. Use enough stick-out to reach the cut and confirm the holder clears the part and fixtures through the whole path.
>
> Verify workholding, guarding, the correct tool and offsets, and the applicable speed limits before starting. Use the machine’s tool-change procedure. For dusty materials, plan suitable extraction or enclosure and the protective equipment identified by the risk assessment and the material information. If the stock shifts, the tool breaks, extraction fails, or you see smoke or severe vibration, stop according to the machine’s procedure before inspecting.

**Underlag för inspelning och skydd.** Följ maskinens och hållarens instruktioner samt aktuell riskbedömning och säkerhetsdatablad för det material som faktiskt filmas. Använd färdiga provbitar för dammande moment tills lämpliga skydd och utsug är bekräftade. [Arbetsmiljöverket om arbetsutrustning](https://www.av.se/produktion-industri-och-logistik/anvandning-av-arbetsutrustning/) · [AFS 2023:11](https://www.av.se/arbetsmiljoarbete-och-inspektioner/publikationer/foreskrifter/afs-202311/)

### 9:05–10:55 · Läs resultatet och felsök

**Bild:** Lägg färdiga provbitar i ordningen ren kant, urflisning, delaminering, grader, brännmärken och märken från vibration. Visa ett nytt och ett utsorterat skär med samma förstoring. Lägg ordet *Possible cause* vid varje symtom. Visa vilken punkt som ska kontrolleras, exempelvis kast, uppspänning, fastsittande spån eller skäregg.

**Speakerröst**

> The surface tells you where to look. A chattered finish may point to stick-out, workholding or engagement. Burn marks and melted edges are reasons to check heat, chip evacuation, tool condition and the speed-and-feed combination. A burr or material stuck to the edge deserves a closer look at tool condition and cutting conditions. On a laminate, check for lifted layers and unsupported edges as well as a worn cutter.
>
> Here are two finished samples and a worn tool taken out of service. Compare the edges under the same light. Replace tools with chipped cutting edges or ones that have reached the shop’s wear or quality limit. Clean and store serviceable tools according to the maker’s instructions, with the cutting edges protected.

### 10:55–11:30 · Sammanfatta verktygsvalet

**Bild:** Återgå till formdetaljen och visa grovverktyget, finverktyget och det mindre verktyget vid varsin yta. Avsluta med färdig yta bredvid den simulerade.

**Speakerröst**

> Start with the material and the surface. Choose a cutter that fits the feature and reaches it with a suitable holder. Give roughing and finishing their own jobs. Set the cutting data from the maker’s guidance, then verify the setup and the result on a test piece. Once you can explain each of those choices, you can carry the same method to the next part.

## Inspelningsbeslut före klippning

- Använd samma layout som de senaste CamCraft-videorna. Låt produktbilder, verktyg och provbitar fylla bilden i de praktiska kapitlen. Låt CamCraft bära den längre jämförelsen av grov- och finbanor.
- Bekräfta faktisk formskiva, laminat, verktygsmodeller, uppspänning och tillverkardata. Filma en verifierad körning där förutsättningarna finns. Märk simulering, arkivbilder och provbitar så att tittaren vet vilket resultat som visas.
- Tidssätt efter en provläsning med verkliga närbilder och simuleringsklipp. Om varje material ska få en egen körning och en dokumenterad resultatjämförelse blir förslaget cirka **15–18 minuter**.

[Video 1 · 3D roughing and finishing](../3d-rough-finish/README.md)

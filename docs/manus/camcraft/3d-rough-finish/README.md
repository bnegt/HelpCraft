# Video 1 · 3D roughing and finishing on the Sample Plate

**Föreslagen titel:** CamCraft 3D Roughing and Finishing with Flat and Ball-Nose End Mills

**Färdig videolängd:** 5:30. Tiderna nedan avser klippt film med engelskt tal, verktygsbanor och korta överblicksbilder. Vid Generate, klipp direkt till den färdiga banan och ge tittaren tid att läsa statusraden.

**Utgångspunkt:** öppna Sample Plate från Samples i SolidCraft och spara en aktuell kopia. Importera den i CamCraft desktop. Markera platån runt den upphöjda bossen, de lodräta väggarna och hålen. Provmodellen har plan topp och plana avsatser, vilket gör den lämplig för att visa var planfräsen används. [SolidCraft 0.66.0](https://github.com/tangency-labs/solidcraft/releases/tag/v0.66.0) · [CamCraft 0.32.0](https://github.com/NeoTech/Camcraft/releases/tag/v0.32.0)

## 0:00–0:25 · Introduktion

**Bild:** Ordinarie animerad CamCraft-intro. Visa sedan Sample Plate i SolidCraft, följd av samma modell i CamCraft. Peka ut bossen, väggen och golvet runt den. Visa versionsnumren diskret.

**Speakerröst**

> This is the Sample Plate from SolidCraft. We’ll use CamCraft to remove stock around the raised boss, finish the walls and the flat floor with a flat end mill, and then show a ball-nose Parallel pass. Watch how the surface changes which tool and strategy we choose.

## 0:25–2:25 · 3D Adaptive på flera nivåer

| Gör | Kontrollera eller visa |
|---|---|
| Visa stocken och den förberedda uppsättningen. Välj **3D Pocket**. | Stocken omsluter detaljen. Det finns material att ta bort ner till platåns höjd. Om det finns en planfräsning före grovfräsningen, visa dess resultat kort. |
| Välj **Sample Plate** under **Source** och **Adaptive** som strategi. Visa den valda metoden. | Markera modellen i Properties och stocken i vyn så att deras funktioner framgår. Gå direkt till rätt val i gränssnittet. |
| Visa **Bottom Z** vid platån, **Stepdown** och **Stock to leave**. | För den föreslagna uppsättningen i CamCraft är platån Z 8, med 2 mm stepdown och 0,3 mm bearbetningsmån i provjobbet. Kontrollera värdena mot den aktuella modellen och uppsättningen före inspelning. |
| Generera och visa en mellanliggande nivå och den nedersta nivån. Öppna operationsanteckningarna. | Bekräfta vilka nivåer som faktiskt genererades med adaptiv bearbetning. Visa den kvarvarande bearbetningsmånen i den verifierade banan. Använd produktionsalternativet nedan om CamCraft väljer offsetringar. |

**Speakerröst**

> In 3D Pocket, set Source to Sample Plate. That tells CamCraft which model defines the part we want to keep. The stock describes what we start with. Choose Adaptive and look at the depth range. Bottom Z stops the cut at the top of the plate, around the boss. Stepdown controls how the depth is divided into levels, and stock to leave reserves material for the finish passes. Check the cutter’s reach down to that lowest level.
>
> Here is the generated path. From the side you can see the depth levels, and from above you can follow the cuts around the boss. Read the operation notes to see which strategy CamCraft used on those levels.

**Produktionsalternativ vid reservstrategi.** Visa först den faktiska Sample Plate-banan och läs den relevanta anteckningen. Om provet bara ger offsetringar behöver den adaptiva tekniken visas i ett separat, verifierat närklipp på en geometri som verkligen genererar den. Behåll kapitlets tidsram. Tidsätt klippet efter vad som kan demonstreras i provkörningen.

**Speakerröst när reservstrategin syns**

> On this level CamCraft switched to offset rings. Here is the path it actually generated. In this separate pocket, the notes confirm the adaptive path. Compare the cutting moves and the transitions at one level.

## 2:25–3:55 · Planfräs för väggar och plant golv

| Gör | Kontrollera eller visa |
|---|---|
| Lägg till **3D Finish** med plan pinnfräs och mönstret **Waterline**. Ange **Stepdown**. | I provkedjan användes en Ø8 planfräs och 0,5 mm stepdown. Visa konturerna runt bossens vägg i flera höjder. |
| Visa golvpasset runt bossen som en egen operation. | I provkedjan gjordes golvet med **3D Pocket**, **Offset rings**, restbearbetning och noll bearbetningsmån på den nivå som ska bli färdig. Visa passet vid Z 8 och kontrollera att ytan runt bossen får avsedd täckning. |

**Speakerröst**

> Keep the flat end mill and create a 3D Finish operation for the boss wall. Choose Waterline and enter a stepdown. Each line in this view follows a contour at its own height. Here the stepdown controls the spacing down the wall.
>
> The flat floor around the boss gets its own pass. This offset-ring pocket pass clears the remaining material on the floor. Look at the wall path from the side and the floor path from above. Each operation has a surface it is there to finish.

## 3:55–4:55 · Kulfräs och Parallel

| Gör | Kontrollera eller visa |
|---|---|
| Visa en **3D Finish** med kulfräs och **Parallel** på en avgränsad yta. | Bekräfta att den valda ytan och fräsens räckvidd ger en fungerande bana. Visa två intilliggande drag och markera sidosteget. |
| Visa samma rörelse på en kort, verifierad välvd yta om det går att filma inom kapitlet. | Märk den välvda ytan som ett separat exempel. Det ska gå att se hur banan följer ytans höjd. |

**Speakerröst**

> For Parallel in this CamCraft version, select a ball nose. In top view the passes run side by side. On a curved surface the tool also moves up and down to follow the shape. Stepover controls the sideways spacing of the passes. That spacing and the tool radius affect the marks left between passes. Here is how that looks on the selected surface.

## 4:55–5:30 · Jämförelse och avslut

**Bild:** Växla mellan den verifierade grovbanan, planfräsens vägg- och golvpass och kulfräsens Parallel-bana. Avsluta med ordinarie outro.

**Speakerröst**

> For roughing, set the part model as Source and check which strategy ran at each level. For the vertical wall, use Waterline with the flat end mill and its own stepdown. Give the flat floor a separate pass. Use the ball nose for Parallel and check the spacing on the surface you’re finishing. Before cutting, review the generated paths, the remaining stock and the clearance in the actual setup.

## Kontroll före inspelning

- Öppna och spara Sample Plate i SolidCraft 0.66.0. Kontrollera modellnamn, översta nivå och golvhöjd i CamCraft 0.32.0.
- Handoffens provjobb använde stock 86 × 56 × 23 mm och en Ø8 planfräs med 20 mm skärlängd för grovfräsning och väggfinbearbetning. Kontrollera i den slutliga uppsättningen att verktyg och hållare når de valda nivåerna med frigång.
- Provkedjan för planfräsens vägg- och golvpass genererade i handoffens test. Verifiera den filmade grovbanans faktiska strategi per nivå och att det valda Parallel-klippet genererar och visar rätt yta. Spara operationsanteckningarna för de banor som tas med.
- Kontrollera tidslinjen mot 5:30 efter provläsning. Versionsrubriken och alla referenser till alternativ ska matcha de klipp som ingår.

[Video 2 · CNC tooling](../cnc-tooling/README.md)

# Video 1 · 3D roughing and finishing on the Sample Plate

**Föreslagen titel:** CamCraft 3D Roughing and Finishing with Flat and Ball-Nose End Mills

**Färdig videolängd:** 5:30. Spela in apparna med engelska textskyltar, klickmarkeringar och korta överblicksbilder. Vid Generate, klipp direkt till den färdiga banan och ge tittaren tid att läsa statusraden.

**Utgångspunkt:** öppna Sample Plate från Samples i SolidCraft. Spara filen som `sample-plate.sc` och öppna den i CamCraft desktop. I SolidCraft heter exemplet **Sample Plate**. I CamCrafts Source-lista heter den importerade modellen **sample-plate**. Använd CamCraft 0.32.0 och SolidCraft 0.66.0 för provjobbet. [SolidCraft 0.66.0](https://github.com/tangency-labs/solidcraft/releases/tag/v0.66.0) · [CamCraft 0.32.0](https://github.com/NeoTech/Camcraft/releases/tag/v0.32.0) · [Frågan om Sample Plate](https://github.com/bnegt/HelpCraft/issues/21)

## 0:00–0:25 · Introduktion

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Använd ordinarie animerade CamCraft-introt. Visa Sample Plate i SolidCraft och sedan filen i CamCraft. | Peka ut bossen, de lodräta väggarna och platån runt bossen. Visa versionsnumren kort. | Rough around the boss, finish the walls and floor, then see where a ball nose helps. |

## 0:25–2:25 · 3D Adaptive på flera nivåer

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Visa stocken och den förberedda uppsättningen. | Huvudexemplet använder stock 80 × 50 × 22 mm. Stocktoppen ligger vid modelltoppen, Z 22. | Stock top and model top are both at Z 22 in this setup. |
| Visa Face-inställningen för alternativet med stock över detaljen som en kort jämförelse. | Med en stocktopp på Z 23 ska **Face › Cut Z** sättas till **Top of model**, offset 0, alltså Z 22. Standardreferensen **Top of stock** ger Z 23 och tar inget material. | Blank above the model? Face to Top of model, offset zero, before roughing. |
| Lägg till **3D Pocket** och välj modellen **sample-plate** under **Source** direkt. | Visa feltexten från issue #21 som en kort textskylt över vyn där rätt Source väljs. Kör Generate först när rätt modell är vald. | “The model fills the pocket at every level” can occur with Source set to Stock. Set Source to sample-plate. |
| Välj **Adaptive**, **Spiral** och Ø12-planfräsen **EM-1200-2FL**. | Visa provjobbets 30% Optimal load, 4 mm Stepdown, 0,3 mm Stock to leave och **Bottom of model + 8 mm** som Bottom Z. Ø12-fräsen går inte in i hålet när bearbetningsmånen räknas in. | Adaptive · Spiral · 4 mm stepdown · 0.3 mm stock to leave. |
| Visa skärlängd mot faktisk nivåskillnad. | Ø12-planfräsen har 25 mm skärlängd. I det separata djupare provet stoppade frigångskontrollen en Ø6-planfräs med 15 mm skärlängd när djupet under stocktoppen översteg 15 mm. Ø8-fräsen för nästa kapitel har 20 mm skärlängd. | Check flute reach at the deepest level. CamCraft can reject a cut that would bring the shank into the stock. |
| Generera och visa banan från sidan och ovanifrån. Öppna operationsanteckningarna. | Referensprovet gav nivåer vid Z 18, 14, 10 och 8,3, med adaptiv bearbetning på varje nivå och reservstrategin Offset rings i ett område. Kontrollera anteckningen i det filmade provet. | Adaptive runs on each level here. CamCraft used offset rings in one area. Check the notes. |

Om den inspelade banan får en annan fördelning av adaptiva pass och offsetringar ska textskylten följa resultatet. Visa var reservstrategin används och överför inte exempelvärdet 30% till andra material eller verktyg.

## 2:25–3:55 · Planfräs för väggar och plant golv

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Lägg till **3D Finish**. Välj **Waterline**, avmarkera Auto för **Stepdown**, ange 0,5 mm och klicka **Apply** före verktygsbytet. Välj Ø8-planfräsen **EM-0800-4FL** och **sample-plate** som Source. | Rätt verktyg och ett angivet stepdown står kvar efter bytet. Sätt Bottom Z till **Bottom of model + 8 mm**. Visa väggbanan när den genererat. | In 0.32.0, a flat or bull-nose end mill uses Waterline only in 3D Finish. Set an explicit stepdown. |
| Visa Waterline-banan i sidovy. | Ringarna följer bossväggens höjd. I provet följer banan även det befintliga hålet. Det är en egen kontrollpunkt före körning. | Waterline follows the walls at successive heights. Check the path in the bore as well. |
| Lägg till **3D Pocket** med Ø8-fräsen och samma Source. Välj **Offset rings**, **Rest roughing**, noll bearbetningsmån, 14 mm stepdown och samma Bottom Z. | Den tidigare grovbanan lämnar material till golvpasset. Visa den genererade banan vid Z 8 och den återstående stocken. | Finish the flat floor with a separate rest-machining pass at Z 8. |

## 3:55–4:55 · Kulfräs och Parallel

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Byt till repots [mould-insert.obj](../../../../tests/fixtures/mould-insert.obj). Visa den välvda ytan och sedan **3D Finish › Parallel** med **BN-0600**, Ø6 kulfräs. | Sample Plate har plana ytor och lodräta väggar. Forminsatsens skål och kupol visar hur Parallel följer en yta i höjd. I det verifierade provet används Bottom Z 14 och Waterlines av för att isolera Parallel. CamCraft rapporterar att branta partier lämnas kvar. Se [3D-ytans manus](../3d-surface/README.md) för hela formexemplet. | Parallel uses a ball nose. This curved mould insert shows why. |
| Visa två intilliggande drag i sned vy och markera sidosteget. | Tittaren ser hur höjden skiftar längs draget. Visa eventuella Waterline-pass i brantare partier som sådana. | The cutter follows the curve. Stepover controls the spacing between rows. |

## 4:55–5:30 · Jämförelse och avslut

| Gör | Kontrollera eller visa | Textskylt |
|---|---|---|
| Växla mellan grovbanan, planfräsens vägg- och golvpass och kulfräsens Parallel-bana. Avsluta med ordinarie outro. | Bildtexterna namnger Sample Plate och formdetaljen när klippen växlar. | Adaptive for roughing. Waterline for walls. A separate floor pass. Ball-nose Parallel for the curved example. |

## Kontroll före inspelning

- Kontrollera modellnamn, översta nivå och golvhöjd. Använd ett provjobb för Sample Plate och ett separat för forminsatsen.
- Kontrollera vad som faktiskt genereras per nivå, eventuell reservstrategi, var restmaterial finns kvar och om den valda verktygslängden ger frigång. Visa de godkända banorna från provjobben.
- Kontrollera att löpande text går att läsa under avsatt tid. Tidslinjen på 5:30 avser färdig film.

[Video 2 · CNC tooling](../cnc-tooling/README.md)

# City Explorer

## Purpose

The City Explorer lets visitors explore historical scenes, the contemporary city, and labelled future concepts through a guided 3D tour and a dated map.

## Requirements

### Requirement: İzmir through time
The İzmir explorer SHALL offer a chronological 3D tour in English and Turkish, a dated Plan view, and a Today view of the contemporary city.

#### Scenario: Follow the chronology
- **WHEN** a visitor takes the İzmir tour in either supported language
- **THEN** the chapter titles and descriptions appear in that language and progress through Yeşilova Mound (6500 BCE), Old Smyrna (3000 BCE), the Sanctuary of Athena (700 BCE), the Persian conquest (545 BCE), Pagos and Kadifekale (300 BCE), Roman rule (133 BCE), the Smyrna Agora (178 CE), Byzantine İzmir (395), Çaka Bey and the contested port (1081), Ottoman İzmir (1426), Kızlarağası Han (1745), the Konak Clock Tower (1901), September 1922, Kültürpark (1936), the Folkart Towers (2014), and the speculative Meles concept (2046).

#### Scenario: Reach the future chapter in Plan
- **WHEN** a visitor selects the 2046 chapter or moves the Plan year slider to its endpoint
- **THEN** Plan shows the 2046 Meles concept at the selected year and labels it as speculative.

#### Scenario: Return to Today from the future concept
- **WHEN** a visitor switches from the 2046 concept to Today
- **THEN** Today shows the contemporary city and hides the speculative Meles model, pin and chapter.

#### Scenario: Interpret the historical terrain
- **WHEN** a visitor explores a historical chapter or reads the Plan notes
- **THEN** historical scenes use modern elevation with an approximate shoreline, and the Plan notes identify the dates as chapter anchors and the models and locations as illustrative.

#### Scenario: Interpret the 2046 concept
- **WHEN** a visitor reads the Meles chapter in English or Turkish
- **THEN** the description identifies green spaces along the Meles in Yeşildere as municipal work and identifies the 2046 solar canopies and footbridges as imagined additions.

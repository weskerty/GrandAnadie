# Travel in the source edition

The bike-share network is fictional. The map, ferries, buses and trains use a mix of public records and simulated routes, arrivals and stops. They run locally. Do not use this simulation for directions, fares, parking rules or bike availability.

From the game folder, start the included server with Node.js 24.

```sh
node server.cjs 8876
```

Try [a curbside bike](http://127.0.0.1:8876/#bike-bryant) or [the Central Park loop](http://127.0.0.1:8876/#bike-central-loop). Press **U** for Activities. The panel also lists bridge rides and the ferries. No transit account or API key is needed for play.

## Build or change the network

- **Bike share.** Edit `docks` in `data/city.json` or supply your own fictional rows. Each row holds integer center X and Z in centimeters, yaw in ten-thousandths of a radian, slot count, occupied slots, electric-bike weight from 0 to 15, and a 0 or 1 kiosk flag. Positive local Z faces the sidewalk. Keep the 0.806 m spacing and clear the surrounding traffic, crossings and walkway. Adjust the on-foot bookmarks in `city/docks.js` to face occupied racks. Scenic rides borrow a bike and return it on exit.
- **Transit.** The server streams `data/world.pak` using its matching index. Street fixtures, lanes and sidewalks share these tiles. The bus route and stop packs also reference the same streets. Keep these files from one build. A raw GTFS ZIP cannot replace them. Replacing a ferry path in `city/ferries.js` also requires matching call indices, docks and arrival poses.
- **Signs.** Curb signs have their own pack. Storefront labels in `signs.bin` have indexed doorway records in `portals.bin` and `doorbank.bin`. Regenerate them together when changing labels.

The original snapshot builders and intermediate surveys are separate from the playable source edition. There is no one-command download that reproduces them. A fresh survey can have different street geometry, stops and addresses.

## Matching the graphics

The game loads one of two precomputed sets of shader programs during startup. `data/scene-programs.bin` supports the full scene. `data/direct-programs.bin` supports the lighter renderer. Both match the source edition’s bus and bicycle names, bike paint and taxi materials. The full scene also includes the revised ferry labels. Each file also prepares the procedural driver and retains the matching programs for the optional fitted costume. The two files are already included. Keep them with the matching scripts so the graphics driver can prepare the materials before the player reaches them.

Restoring the optional sounds or the character does not require a different program file. To reproduce the original private game, use the [matched reference procedure](../MISSING_ASSETS.md#reproduce-the-exact-full-game). It replaces both files along with the scripts and artwork. If you author different materials, allow the runtime to compile unmatched shaders. A new program may pause briefly on its first appearance. Never edit a compressed entry without updating its source lengths and line masks.

## Data and credits

The MIT licence covers Manhattan’s original code. External datasets, names, signs and emblems retain their own terms. Keep [the game credits](../credits.html) with the files, identify your source versions and describe changes.

- The fictional stations replace an earlier build's [operator data](https://citibikenyc.com/system-data). Its [data policy](https://citibikenyc.com/data-sharing-policy) distinguishes use inside a product from distributing a standalone dataset and separately addresses names and logos.
- [MTA routes](https://data.ny.gov/d/h2wf-afav), [stops](https://data.ny.gov/d/ai5j-txmn) and [subway entrances](https://data.ny.gov/d/i9wp-a4ja) inform the street model. The [MTA’s Open Data Plan](https://www.mta.info/document/109696) describes how the agency makes data available. The [2026 update](https://www.mta.info/document/197466) covers the state portal. This edition uses adapted station and route facts with simplified graphics. See [Open NY terms](https://data.ny.gov/dataset/OPEN-NY-Terms-Of-Use/77gx-ii52), [MTA data access](https://www.mta.info/developers) and [MTA licensing](https://www.mta.info/doing-business-with-us/licensing-program). The [J line](https://www.mta.info/maps/subway-line-maps/j-line) and [Roosevelt Island tram](https://www.rioc.ny.gov/community/transportation/tram) are interpreted in the game.
- Harbor routes in this edition are fictional. The boats call at Wall Street, Stuyvesant Cove, East 34th Street and East 90th Street. The harbor crossing turns around in the bay. Liberty and Ellis islands follow the stop order suggested by the [National Park Service](https://www.nps.gov/elis/learn/education/classrooms/sample-schedules.htm).
- NYC Open Data includes [bike lanes](https://data.cityofnewyork.us/d/mzxg-pwib), [bike parking](https://data.cityofnewyork.us/d/592z-n7dk), [bus lanes](https://data.cityofnewyork.us/d/ycrg-ses3), [shelters](https://data.cityofnewyork.us/d/t4f2-8md7), [accessible signals](https://data.cityofnewyork.us/d/de3m-c5p4), [street sign records](https://data.cityofnewyork.us/d/qt6m-xctn), [meters](https://data.cityofnewyork.us/d/693u-uax6) and [WalkNYC locations](https://data.cityofnewyork.us/d/ns8x-qshd). The game draws local maps from its street and park geometry. The city describes [open data use](https://legistar.council.nyc.gov/LegislationDetail.aspx?ID=3136796&GUID=0144E84F-0BEC-4DB9-ABC6-B564DE4F717C) separately from [marks and site content](https://www.nyc.gov/main/terms-of-use).
- Additional references include [pedestrian ramps](https://data.cityofnewyork.us/d/ufzp-rrqu), [historic districts](https://data.cityofnewyork.us/d/skyk-mpzq), [rail lines](https://data.cityofnewyork.us/d/anc7-97cy) and [taxi identification](https://www.nyc.gov/site/tlc/passengers/your-ride.page).
- The storefront survey used [restaurant inspections](https://data.cityofnewyork.us/d/43nn-pn8j), [city licences](https://data.cityofnewyork.us/d/w7w3-xahh), [liquor premises](https://data.ny.gov/d/9s3h-dpkz), [bank locations](https://catalog.data.gov/dataset/fdic-bank-locations), [lottery retailers](https://data.ny.gov/d/2vvn-pdyi) and [storefront records](https://data.cityofnewyork.us/d/92iy-9c3n). Keep the sign and both door files together.
- [FDIC Bank Locations](https://catalog.data.gov/dataset/fdic-bank-locations) identifies the exact [API](https://api.fdic.gov/banks/locations) used by the storefront importer. The federal catalogue entry checked on 25 December 2026 gives the API distribution a public-domain label and unrestricted status. The 8 September 2026 date is for the distribution. It does not establish when the local copy was retrieved. The credit covers the branch facts. Bank branding needs separate review.

NYC DOT originally compiled some information for public administration. This project adapts it. Neither DOT nor the City guarantees the accuracy, usefulness or suitability of these results or accepts liability for missing or incorrect information. Follow posted signs in the real city. The [official DOT disclaimer](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml) is near the end of the page. No transit operator or public agency is represented as endorsing this project.

## State data and shop names

On December 25, 2026 we checked the [Open NY agreement of March 8, 2013](https://data.ny.gov/download/77gx-ii52/application/pdf) against the [state record](https://data.ny.gov/dataset/OPEN-NY-Terms-Of-Use/77gx-ii52). Its introduction describes broad reuse. Pages 2 and 4 make that use conditional and revocable. Individual items can carry extra terms. Keep existing proprietary notices. The agreement does not clear rights in logos, software or protected artwork.

The [subway entrance](https://data.ny.gov/api/views/i9wp-a4ja/files/0ec286d8-636f-43a0-89b1-ffa0b1695047?download=true), [bus route](https://data.ny.gov/api/views/h2wf-afav/files/8f6c41bf-4ad9-4b54-82dc-08f495650579?download=true) and [bus stop](https://data.ny.gov/api/views/ai5j-txmn/files/ef8fc41f-a529-4a7c-9968-760b487aea4f?download=true) summaries list no additional data-use limits. The [liquor authority](https://data.ny.gov/api/views/9s3h-dpkz/files/e11aaea2-96cb-4674-9768-70ea83b057bd?download=true) and [lottery](https://data.ny.gov/api/views/2vvn-pdyi/files/4aa507e7-12cb-4ade-8906-de71b2356314?download=true) overviews describe factual records. Recheck agency notices and the revision at acquisition. Locations and eligibility can change. This game is not a source for licensing, sales or directions.

The original survey also consulted [WIC vendors](https://health.data.ny.gov/d/4az8-5hx6), the [food-store listing](https://data.ny.gov/d/9a8c-vfzj) and the [salon register](https://data.ny.gov/d/y3u4-jbgh). See the [health policy](https://www.health.ny.gov/about/data_use.htm), [retail access purpose](https://data.ny.gov/api/views/9a8c-vfzj/files/997df6cf-5721-4d33-9ff1-0c0201f3c97e?download=true) and [salon limitations](https://data.ny.gov/api/views/y3u4-jbgh/files/d1781506-467e-4229-98ff-077f11c9ebf0?download=true). We chose a conservative source version without relying on these three feeds for tenant names. This is a packaging choice. It does not imply all uses of the records are prohibited.

* **8,428 signs** matched a fresh survey using the other feeds, including name, position and type. Another sign belongs to the same independently matched business on the same building.
* **10 individual storefronts** also have the location checks below. Only the name and address inform the check. This does not grant rights to brand artwork or suggest endorsement.
* **1,531 signs** have fictional storefront names. Their street numbers and display positions are independently reproducible using public address points and building edges. The artwork keeps the existing shop themes. Individual businesses and details in the surrounding scenery may be fictional.
* All **9,970 positions**, **2,945 possible doorways** and **45 active entrances** keep their original indices. Replacing a store name requires updating the visible signs, the door references and matching district labels together. The complete private version has the original names.

### Separately checked places

- [New Kam Man](https://www.kamman.com/chinatown) · 200 Canal Street
- [Ben Meat Market](https://welcometochinatown.com/news/business-spotlight-ben-meat-market) · 288 Grand Street
- [SoHo NYC Barbers](https://sohonycbarbers.com/contacts/) · 396 Broome Street
- [Eats on 48 Marketplace](https://eatson48marketplace.com/) · 697 Ninth Avenue
- [Bari Bodega](https://sla.ny.gov/january-2026-retailers#page=377) · 873 Broadway
- [Eataly Flatiron](https://www.eataly.com/stores/nyc-flatiron.html) · 200 Fifth Avenue
- [Zabar’s](https://www.zabars.com/our-store-on-broadway.html) · 2245 Broadway
- [Target at Lincoln Square](https://www.target.com/sl/location/3334) · 1863 Broadway
- [Target at Hell’s Kitchen](https://www.target.com/sl/location/3268) · 615 Tenth Avenue
- [Duane Reade](https://jobs.walgreens.com/en/job/new-york/duane-reade-cashier/1242/104979537344) · 158 West 45th Street

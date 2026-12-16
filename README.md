# Cycle go here?

Want to ride but don't know where? Pick how far you want to cycle, and it picks a place to ride to from where you are, with a route that keeps to cycling paths and park connectors as much as it can.

**Use it:** https://chewwklearn.github.io/cyclegohere/

A sister of [Lunch go here?](https://chewwklearn.github.io/lunchgohere/).

## How it works

1. **Starting point:** enter your current location (a postal code, address or place, e.g. `238801` or `Bishan Park`) and press **Enter**, or press **Use my location**.
2. **How far do you want to ride?** 3, 5, 8, 10, 15, 20 or 30 km, as a **🔁 round trip** or **➡️ one way**. For a round trip it also looks for a different way back through another park; it suggests one only if it rides as well as the way there (as much on cycling paths, no more main roads) and keeps the ride about the distance you chose. Otherwise you ride back the same way.
3. **Ride to:** any mix of
   - 🌳 **Parks & gardens** (parks at least 300 m across, from OpenStreetMap)
   - 🌿 **Nature parks & reserves**
   - 🌊 **Seaside & waterfront** (East Coast, Pasir Ris, Changi Beach, reservoirs, Gardens by the Bay and more)
   - 🍜 **Ride & makan**: NEA hawker centres (ones closed for cleaning today are left out)
4. **Pick for me** (or **Space**) spins and lands on a place about the right distance away. The cycling route is then checked: if it's much nearer or further by bike than you asked for, it rolls again.

Once a place is picked, the same button says **Nah, another one** (skips it for today and picks again). **Let's ride 🚴** (or **Enter**) saves it, and places you've ridden to in the last 7 days are skipped. **🚫 Never suggest** (or **H**) hides a place for good.

## The route

Routes come from [BRouter](https://brouter.de/) with its **safety** profile, which strongly prefers cycle paths, park connectors and other car-free paths, and avoids busy roads. The map colours the route:

- 🟩 **Cycling paths & park connectors** (cycleways, and footpaths and park paths that allow bikes)
- 🟨 **Quiet roads** (estate roads, service roads)
- 🟥 **Main roads**

with the share of each, the distance and an estimated time at an easy 15 km/h. **Download GPX** gets the whole ride (including the way back for a round trip) for Strava, Komoot, Garmin and other apps, and **Google Maps** opens cycling directions.

**📡 Track my ride** shows where you are on the map as you cycle (a blue dot, with the trail you've ridden). It tells you whether you're **✅ on the route** and how far is left, or **⚠️ off the route** and by how much, and when you reach the place and finish the ride. It keeps the screen on while tracking, where the browser allows it. Keep the page open: browsers stop sharing your location when the page is in the background. Your position stays in your browser.

Your starting point and the place are sent to BRouter to plan the route, and a typed address is sent to [Nominatim](https://nominatim.org/) to find it. Your location, filters, history and theme are saved in your own browser only. **🌙 / ☀️** switches dark mode; until you press it, the page follows your device.

## Keeping the list fresh

The **Refresh data** workflow ([`.github/workflows/refresh-data.yml`](.github/workflows/refresh-data.yml)) runs every Monday. It downloads parks, nature areas and beaches from OpenStreetMap, rebuilds [`data/rides.json`](data/rides.json) with [`tools/build-rides.mjs`](tools/build-rides.mjs), commits it if anything changed, and republishes the site. To run it now: **Actions → Refresh data → Run workflow**.

Hawker centres are read from Lunch go here's NEA list, which refreshes itself weekly with closure dates.

Places on islands you can't ride to from the mainland (Sentosa, Pulau Ubin and the southern islands), private parks, golf courses, park connectors themselves and small pocket parks are left out. To change what counts, edit `SKIP`, `SEASIDE` and `MIN_SPAN_M` in `tools/build-rides.mjs`.

## Opening it from your computer

Browsers don't let a page opened straight from your disk read the files beside it, so open the GitHub Pages link instead.

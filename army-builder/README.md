# Ascended Mass Combat Army Builder

A static roster builder for formed units and commanders in AMCS 1.0. The pricing and composition rules follow the current AMCS Troop Workbook Template.

Serve this directory over HTTP to run the tool locally.

```sh
python3 -m http.server 3000
```

Open [the local builder](http://localhost:3000/). The same directory can be served from the root of a static site or from a subdirectory. Keep the original paths to the JavaScript modules, stylesheet, and banner.

Use **Load sample army** to try the 193 Army Point roster. Edits save to the current browser. Export roster JSON to make a portable copy, or use **Print** for a table-ready roster.

# Username Multi-Platform Lookup

A static lookup tool that lets you enter a username and opens links for the same handle across several platforms. Each card reports a status badge (green dot = active, red dot = inactive/404, gray = unknown) based on a quick proxy-based check.

## Usage
1. Run a static server in this directory, for example:
   ```bash
   npx http-server
   ```
2. Open the printed `http://localhost:8080` (or similar) URL in your browser.
3. Enter the username you want to inspect and either press **Search** or wait for the live input listener to render the result cards.
4. Each platform card shows the detected status and offers an **Open <Platform>** link that navigates to that handle; use it to see the actual profile.

## Tips
- The status check uses `https://r.jina.ai/` as a proxy to fetch the remote page. If the proxy request can’t reach the platform or the platform blocks the request, the badge stays gray (`Status: Unknown`).
- For more reliable detection, replace the `PROXY_BASE` constant in `script.js` with a backend endpoint you control (Node/Express, Netlify Function, etc.) and have it return CORS-friendly responses.
- If you need to add or remove platforms, adjust the `platforms` array in `script.js`.

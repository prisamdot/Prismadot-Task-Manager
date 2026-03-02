<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1432sdK9O6PDvqmLCyYyo05zzy8s9cjxw

## Run Locally

**Prerequisites:**  Node.js, running Prisma Task API backend (see [`../prisma-task-api/README.md`](../prisma-task-api/README.md))


1. Install dependencies:
   `npm install`
2. Create a `.env.local` file and configure the backend URL (defaults to the local API port):

   ```bash
   echo "VITE_API_URL=http://localhost:4000" > .env.local
   ```

   (Add any other frontend secrets here, e.g. `GEMINI_API_KEY` when the AI features are enabled.)
3. Make sure the backend is running:

   ```bash
   cd ../prisma-task-api
   npm run dev
   ```

4. Run the app:
   `npm run dev`

## Deploy to Cloudflare Pages

1. Push the repository to GitHub and create a new Cloudflare Pages project.
2. Set the build command to `npm run build` and the output directory to `dist`.
3. Under **Environment Variables**, add `VITE_API_URL` pointing to the deployed API on Railway (for example, `https://YOUR-API.up.railway.app`).
4. Trigger a deploy; Cloudflare will build the Vite project and serve the static assets worldwide.

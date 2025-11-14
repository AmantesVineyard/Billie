# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/f425957d-f37c-49e8-a272-59f9b634b9ac

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/f425957d-f37c-49e8-a272-59f9b634b9ac) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- ElevenLabs TTS (Text-to-Speech)
- Web Speech API

## N8N Workflow Integration

Billie integrates with n8n workflows via webhooks for backend processing. The frontend sends voice transcripts to a configured n8n webhook URL, which can process requests, interact with databases (like Supabase), and return responses.

### N8N Documentation

See the [n8n-workflows](./n8n-workflows/) directory for:

- **[Paired Item Error Fix](./n8n-workflows/PAIRED_ITEM_ERROR_FIX.md)** - Solutions for the "Paired item data unavailable" error
- **[Example Workflow](./n8n-workflows/example-fixed-workflow.json)** - Sample workflow with correct configuration
- **[Workflow README](./n8n-workflows/README.md)** - Integration guide and best practices

### Quick Setup

1. Configure your n8n webhook URL in Billie's settings
2. Ensure your n8n workflow returns responses in the expected format (see [n8n-workflows/README.md](./n8n-workflows/README.md))
3. Test the connection to verify data flows correctly

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/f425957d-f37c-49e8-a272-59f9b634b9ac) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

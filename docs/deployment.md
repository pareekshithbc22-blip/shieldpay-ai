# Putting ShieldPay AI Online

One free **Render** service runs everything: the website, the API and the AI agents. Render builds it from the `Dockerfile`.

```mermaid
flowchart LR
  U[Visitor] --> R[Render: website, API and AI agents]
  R --> G[Gemini]
```

## Steps

1. Push the project to GitHub.
2. In Render, choose **New**, then **Blueprint**, and connect the repository. Render reads `render.yaml`.
3. Enter the Gemini key when it asks, then deploy.
4. Open the address that ends in `.onrender.com`. Adding `/api/health` should show `"ai_enabled":true`.

Every later `git push` updates the website by itself.

## What is different online

| On your own computer | Online |
| --- | --- |
| The key is in `backend/.env` | The key is a secret setting in Render |
| All checks are in one list | Each browser sees only its own checks and reports |
| No limits | 10 checks and 10 chat messages a minute for each visitor, and 40 a minute for everyone together |
| Checks are kept | The free server forgets checks when it sleeps or restarts |
| Always ready | The free server sleeps after 15 minutes without visitors and needs about a minute to wake up |

## Limits to know

- All visitors share one free Gemini limit. When it runs out, the built-in rules still answer.
- The visitor number is random and is kept in the browser. It separates lists. It is not a login.
- Before real public use, add a privacy notice and a review against India's data protection law.

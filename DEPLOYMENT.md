# GitHub Pages — Branch deployment

This repository publishes a public static site from the root of the `main` branch. A custom GitHub Actions workflow is not required.

## Required Pages settings
Open **Settings → Pages** and set:
- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/(root)**
- Click **Save**

## Public URL
https://irmosaka.github.io/xiaomisalestalk/

## Files required in the publishing root
- `index.html`
- `app.js`
- `styles.css`
- `products.json`
- `families.json`
- `playbooks.json`
- `.nojekyll`

All required files are currently in the repository root.

## Updates
Every new commit pushed to `main` is published by GitHub Pages. After saving the publishing source, check the repository's **Actions** tab for the `pages build and deployment` run. The site URL is shown under Settings → Pages after the first successful deployment.

## Public content
The website is public and does not have login or access control. Only commit information approved for public release. The current `products.json` excludes purchase price, market price, and inventory.

## Current content scope
The current release contains 185 product families and 11 documented Xiaomi playbooks. Families without a verified playbook remain marked as pending rather than displaying guessed specifications.

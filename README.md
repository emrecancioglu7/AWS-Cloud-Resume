<p align="center">
<a href="https://emrecancioglu.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/readme/hero-light.svg" />
    <img src="docs/readme/hero-dark.svg" alt="AWS Cloud Resume: serverless resume site and admin panel on AWS, built for the Cloud Resume Challenge" width="100%" />
  </picture>
</a>
</p>

<p align="center">
  <a href="https://emrecancioglu.com"><img alt="Live site" src="docs/readme/badges/live.svg"/></a>
  <a href="https://github.com/emrecancioglu7/AWS-Cloud-Resume/actions/workflows/deploy-web.yml"><img alt="Deploy web" src="https://github.com/emrecancioglu7/AWS-Cloud-Resume/actions/workflows/deploy-web.yml/badge.svg?branch=main"/></a>
  <a href="https://github.com/emrecancioglu7/AWS-Cloud-Resume/actions/workflows/ci-api.yml"><img alt="API CI" src="https://github.com/emrecancioglu7/AWS-Cloud-Resume/actions/workflows/ci-api.yml/badge.svg?branch=main"/></a>
  <a href="https://cloudresumechallenge.dev/"><img alt="Cloud Resume Challenge" src="docs/readme/badges/challenge.svg"/></a>
</p>

<p align="center">
  <img alt="AWS" src="docs/readme/badges/aws.svg"/>
  <img alt="Terraform" src="docs/readme/badges/terraform.svg"/>
  <img alt="React" src="docs/readme/badges/react.svg"/>
  <img alt="TypeScript" src="docs/readme/badges/typescript.svg"/>
  <img alt="Vite" src="docs/readme/badges/vite.svg"/>
  <img alt="Tailwind CSS" src="docs/readme/badges/tailwind.svg"/>
  <img alt="Node.js" src="docs/readme/badges/node.svg"/>
  <img alt="GitHub Actions" src="docs/readme/badges/github-actions.svg"/>
  <img alt="Vitest" src="docs/readme/badges/vitest.svg"/>
</p>

My personal site, **[emrecancioglu.com](https://emrecancioglu.com)**. It started as my entry for **[#TheCloudResumeChallenge](https://cloudresumechallenge.dev/)**: a static resume on S3 with a serverless visitor counter. It has since grown into a full serverless app: a bilingual, prerendered resume site with service, project and publication pages and technical articles, plus a private admin panel with cookie-free visitor statistics. All of it runs on AWS and is deployed from this repo.

## ✨ What's inside

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/features-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/readme/features-light.svg" />
    <img src="docs/readme/features-dark.svg" alt="Public resume site, private admin panel, visitor statistics, infrastructure as code" width="100%" />
  </picture>
</p>

## 🏗 Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/architecture-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/readme/architecture-light.svg" />
    <img src="docs/readme/architecture-dark.svg" alt="Architecture: Browser → Route 53 → CloudFront → S3 for the public site; Browser → Cognito → API Gateway → Lambda → DynamoDB for the admin API" width="100%" />
  </picture>
</p>

| Flow | How it works |
|---|---|
| 🌐 **Public site** | Route 53 + ACM certificate → CloudFront → S3. Pages are prerendered (English `/` and Turkish `/tr`), so crawlers and link previews get the full resume without running JavaScript. |
| 📝 **Technical articles** | [English](https://emrecancioglu.com/articles) and [Turkish](https://emrecancioglu.com/tr/yazilar), with interactive scenes. Each article is one data entry plus its text in both languages; the lists, sitemap, `llms.txt`, hreflang and structured data follow from it. |
| 🔐 **Admin API** | Cognito login (SRP + TOTP MFA) → API Gateway HTTP API with a JWT authorizer → one Node 22 Lambda → a single DynamoDB table. |
| 📊 **Visitor statistics** | The pages report views, clicks and the sections that were read to a throttled public route. A Lambda adds them to daily counters in DynamoDB: no cookies, IP addresses or identifiers. |
| 🤖 **Site assistant** | Answers visitors' questions in both languages from the site's own content, with links to the pages. The same Lambda calls OpenAI with daily and per-visitor limits; questions are not stored by the site. |

## 🚀 Deploy pipeline

Every push to `main` runs [`deploy-web.yml`](.github/workflows/deploy-web.yml):

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/pipeline-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/readme/pipeline-light.svg" />
    <img src="docs/readme/pipeline-dark.svg" alt="git push → npm build → prerender → check → S3 sync → CloudFront invalidate → IndexNow ping" width="100%" />
  </picture>
</p>

The build fails if a prerendered page is broken: a wrong title, canonical or hreflang, invalid JSON-LD, or missing resume text. A broken page for crawlers therefore never ships. The backend (`apps/api` + `infra`) is deployed with `terraform apply`. [`ci-api.yml`](.github/workflows/ci-api.yml) typechecks, tests and builds it on every change.

## 📁 Repository layout

```
apps/web/   Vite + React 19 + TypeScript + Tailwind v4: public site and admin panel
apps/api/   Lambda backend (Node 22, TypeScript, esbuild): API for the panel and the statistics
infra/      Terraform: Cognito, DynamoDB, Lambda, API Gateway, budget alarm
docs/readme/  Animated SVGs used in this README (generated)
.claude/skills/  Claude Code commands that draft an article and put it on the site
```

## 🛠 Run it locally

```bash
cd apps/web && npm install && npm run dev      # site at http://localhost:5173
npm run test && npm run build                  # Vitest + production build with prerender checks
```

```bash
cd apps/api && npm install && npm run test && npm run build
```

<details>
<summary><b>🧗 How I built it: the Cloud Resume Challenge steps</b></summary>

<br/>

1. **Frontend:** wrote the resume in HTML/CSS/JS (now React), hosted it on **S3**, and put **CloudFront**, **Route 53** and an **ACM** certificate in front of it.
2. **Backend:** added a **Lambda** + **DynamoDB** visitor counter.
3. **API:** exposed it with **API Gateway**, so the database is never reachable directly from the internet.
4. **CI/CD:** set up **GitHub Actions** to sync the build to S3 and invalidate the CloudFront cache on every push.
5. **Infrastructure as Code:** moved the backend into **Terraform**, using a least-privilege IAM user.
6. **Beyond the challenge:** added Cognito auth with MFA, an admin panel with visitor statistics, SSR prerendering with SEO checks, and an AWS Budgets cost alarm. The AWS side is designed to stay within the free tier; the assistant's OpenAI use is prepaid.

> 💡 If you're starting out in the cloud, I highly recommend the [Cloud Resume Challenge](https://cloudresumechallenge.dev/). You learn far more by building it than by reading about it.

</details>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/footer-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/readme/footer-light.svg" />
    <img src="docs/readme/footer-dark.svg" alt="Built on AWS, deployed from this repo" width="100%" />
  </picture>
</p>

<sub>README artwork is generated by <a href="scripts/build_readme_assets.py"><code>scripts/build_readme_assets.py</code></a>. To change the text, edit it there and run <code>python3 scripts/build_readme_assets.py</code>.</sub>

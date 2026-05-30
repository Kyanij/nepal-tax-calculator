# Salary Tax Calculator 2083/84 (FY 2026/27)

नेपाल आयकर क्यालकुलेटर — A free, accurate, and interactive tax calculator for Nepal's new FY 2083/84 (2026/27) tax regime. No data is stored or sent to any server — all calculations happen in your browser.

## What It Does

Calculates your monthly and annual income tax based on Nepal's new progressive tax slabs introduced in Budget 2083/84. It accounts for SSF (Social Security Fund) and CIT (Citizen Investment Trust) deductions, and shows you exactly how much you save compared to the old regime.

### Calculation Flow

1. **Gross Annual Income** = (Monthly Basic + Company SSF 20%) × 12 + Bonus + Allowances
2. **Deductions** = Employee SSF (11%) + CIT (capped at Rs.3,00,000; combined SSF+CIT max Rs.5,00,000)
3. **Taxable Income** = Gross Income − Deductions
4. **Tax** = Progressive calculation across 5 slabs
5. **Take Home** = Basic Salary + Bonus + Allowances − Tax − Employee SSF − CIT

## Features

- **Exact Tax Calculation** — Follows Nepal's new 2083/84 tax slabs precisely
- **SSF & CIT Support** — Automatic calculation of employer (20%) and employee (11%) SSF, plus CIT deductions with correct caps
- **Old vs New Comparison** — Shows exactly how much you save under the new regime
- **Savings Card** — Prominent display of annual and monthly savings
- **Interactive Charts** — Pie chart (income distribution), bar chart (slab breakdown), area chart (old vs new comparison)
- **Dark Mode** — Full dark mode support
- **Responsive Design** — Works on mobile, tablet, and desktop
- **Real-time Calculation** — Instant results as you type
- **Step-by-step Breakdown** — Expandable detailed calculation walkthrough
- **Bilingual Labels** — English and Nepali labels throughout
- **Tax Slab Reference** — Side-by-side comparison of new and old slabs

## Tax Slabs 2083/84 (New)

| Income Range (Rs.) | Tax Rate |
|---------------------|----------|
| Up to 10,00,000     | 1%       |
| 10,00,001 – 15,00,000 | 10%   |
| 15,00,001 – 25,00,000 | 20%   |
| 25,00,001 – 40,00,000 | 27%   |
| Above 40,00,000     | 29%      |

## Tax Slabs 2082/83 (Old)

| Income Range (Rs.) | Tax Rate |
|---------------------|----------|
| Up to 5,00,000      | 0%       |
| 5,00,001 – 7,00,000 | 10%      |
| 7,00,001 – 10,00,000 | 20%    |
| 10,00,001 – 20,00,000 | 30%   |
| 20,00,001 – 50,00,000 | 36%   |
| Above 50,00,000     | 39%      |

## Key Changes from 2082/83

- Income tax exemption doubled: Rs.5 Lakh → Rs.10 Lakh
- Maximum tax rate reduced: 39% → 29%
- Married & unmarried: Same rates (previously different)
- Slabs simplified: 6 → 5

## How to Run

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Serve production build
npm run start
```

The build outputs a static site to the `dist/` folder.

## Deployment

### Vercel

```bash
npm install && npm run build
```

Deploy the `dist/` folder, or connect your GitHub repo for auto-deploys.

### Netlify

Drag and drop the `dist/` folder to Netlify's deploy dropzone.

### Any Static Host

The `dist/` folder is a fully static site. Upload it to any web server or CDN.

## Tech Stack

- **Next.js 14** (App Router, static export)
- **React 18** + TypeScript
- **Tailwind CSS 3.4** — utility-first styling
- **Framer Motion** — animations and transitions
- **Recharts** — interactive charts (Pie, Bar, Area)
- **Lucide React** — icon library

## Project Structure

```
├── app/
│   ├── globals.css        # Global styles + Tailwind
│   ├── layout.tsx         # Root layout + metadata + favicon
│   └── page.tsx           # Entire application (single-file)
├── public/
│   └── icon.svg           # Favicon
├── dist/                  # Production build output
├── next.config.js         # Static export config
├── tailwind.config.ts     # Tailwind configuration
├── postcss.config.js      # PostCSS config
├── tsconfig.json          # TypeScript config
└── package.json           # Dependencies
```

## Privacy

All calculations are performed in the browser. No data is stored, logged, or sent to any server.

## License

MIT — Free for personal and commercial use.

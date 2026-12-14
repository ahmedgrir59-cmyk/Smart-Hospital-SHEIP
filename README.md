# SHEIP · Smart Hospital Emergency Intelligence Platform

**“Has the ambulance left yet? Where is it now? What can I do while we wait?”**

A family has called for help after a crash. Every passing minute leaves them wondering whether to keep waiting or take the patient themselves. When the crew arrives, the patient cannot speak. How can the team find out about a drug allergy? And if the nearest hospital is crowded, which hospital has the staff and capacity the patient needs?

SHEIP is a bilingual Arabic and English prototype that explores how families, ambulance crews and hospital teams could share information from the first call through hospital handover.

[Watch the 20-second demo](SHEIP.mp4) · [Explore the emergency workflow](#from-the-first-call-to-hospital-handover)

> **Demo scope** — The prototype uses sample patient records, a fixed location and simulated fleet and hospital data. It cannot confirm a real ambulance dispatch. Do not use it for emergency response or medical decisions.

![SHEIP landing page](images/overview.png)

## From the first call to hospital handover

### 1. Has help been sent?

For a family, submitting a request and knowing that a crew is on the way are two different things. The goal is to show which ambulance has been assigned, its live position, its estimated arrival time and any delays. The prototype demonstrates the request flow. Live tracking and verified crew updates are planned integrations.

### 2. What can we do while we wait?

The emergency screen puts first-aid topics, including burns, within reach of the caller. The aim is to offer short, plain-language guidance alongside the request status. Clinical review is required before any public use.

![Emergency scenario with location, assistant and hospital recommendation](images/system.png)

### 3. What if the patient cannot answer?

A responder can look up a sample patient by ID and see allergies, chronic conditions, blood type, risk flags and the latest diagnosis. The sample records also contain medications, previous visits and test reports.

**The longer-term goal is a unified health record.** After verifying the patient's identity, authorized responders could see a concise emergency summary drawn from clinics, pharmacies, laboratories and public and private hospitals. A receiving team could review relevant results and prior treatment during handover. Connecting those systems would require identity matching, access controls and an audit trail. The demo uses local records only.

### 4. Which hospital can take this patient?

The closest hospital may lack the required specialty or available beds. SHEIP puts a proposed destination alongside travel time, traffic, specialty coverage and ICU availability.

In the **cardiac emergency** scenario, the destination is eight minutes away and shows seven available ICU beds out of ten. Switch to the trauma scenario to see a different destination. Each scenario uses a preset recommendation.

The AI Console illustrates how a reviewer could examine risk factors and similar cases. The displayed scores are examples and do not establish clinical accuracy.

![AI Console showing sample risk factors and prior cases](images/ai-console.png)

### 5. What can the team review afterwards?

The operations dashboard shows ambulance availability and hospital capacity across the sample network. Reviewers can then filter case reports and replay the sequence of events to examine what happened and when.

![Operations dashboard showing hospital capacity and fleet status](images/admin.png)

![Case reports and event replay](images/reports.png)

## Engineering notes

- **React and TypeScript** power five views. **Zustand** keeps the selected scenario and patient context available across the interface.
- **Recharts** displays sample forecasts. **i18next** supplies Arabic and English labels.

## Run the frontend locally

Use Node.js 22.12+ or 24 and npm.

```sh
git clone https://github.com/ahmedgrir59-cmyk/Smart-Hospital-SHEIP.git
cd Smart-Hospital-SHEIP
npm ci
npm run dev
```

Open the local URL printed by Vite. Go to **/system** and try **DEMO-001** or switch scenarios. Use fictional inputs only. The screenshots show an earlier demo with different sample labels.

The public build uses local sample responses for chat and dispatch. No backend, credentials or patient records are required. Dispatch status changes are simulated. The separate backend and messaging integrations are excluded.

Run `npx tsc --noEmit` for type checks and `npm run build` for a production build.


<!-- SHEIP-BACKEND-SOURCE -->
## Local research backend

The original FastAPI research engine is available in [backend/](backend/README.md). The public React demo remains offline; live integration requires response adapters and a permitted local dataset. No real dispatch or clinical operation is enabled.

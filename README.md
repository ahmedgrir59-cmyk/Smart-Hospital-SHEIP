# SHEIP · Smart Hospital Emergency Intelligence Platform

How can a dispatcher compare travel time, hospital capacity and specialty coverage in one view? SHEIP explores that question through a bilingual emergency response prototype.

![SHEIP overview](images/overview.png)

[Watch the 20-second demo](SHEIP.mp4)

## A walkthrough with simulated data

**1 · Compare destinations.** Select a scenario and review the proposed destination alongside estimated arrival time and capacity. The displayed GPS position is fixed.

![Scenario screen](images/system.png)

**2 · Inspect the reasoning.** The console illustrates how a risk score, feature contributions and prior cases could support a routing decision. The charts use demonstration values. They do not measure clinical accuracy.

![Decision console](images/ai-console.png)

**3 · Check resource availability.** The operations view groups hospital and fleet indicators so a reviewer can see the context for a recommendation.

![Operations](images/admin.png)

**4 · Review a case.** Filter the sample records and inspect the sequence of decisions.

![Reports](images/reports.png)

## Engineering notes

React and TypeScript render five routes. Zustand holds the selected scenario and interaction state. Recharts visualizes sample forecasts. i18next handles English and Arabic labels.

The frontend can request chat and dispatch from a separate API. The screenshots use an isolated demo. A simulated acknowledgement does not establish delivery. A live integration would need a verified backend receipt and separate notification status for each channel.

This public showcase includes screenshots and a video. The source code is kept separate. All metrics are illustrative. Do not use for emergency response or medical decisions.

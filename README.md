# SHEIP · Smart Hospital Emergency Intelligence Platform

**SHEIP is an Arabic and English prototype for emergency dispatchers and hospital operations teams.** It brings a simulated emergency call, a suggested hospital, ambulance availability and a case review into one workflow.

[Watch the 20-second demo](SHEIP.mp4)

## The problem

A dispatcher sees that a hospital is eight minutes away. Does it have the relevant specialty? How much ICU capacity is available? Is an ambulance available? When those details sit on separate screens, the dispatcher has to piece together the situation before reviewing a destination.

SHEIP explores how to make those checks easier to follow and how to explain the proposed destination to the team reviewing the case.

![SHEIP overview](images/overview.png)

## What the prototype does

| Task | What the user can see or do |
| --- | --- |
| Assess a scenario | Switch between sample emergencies such as cardiac emergencies, trauma and severe bleeding. Review the case severity and location. |
| Review a destination | Check the suggested hospital, specialty, estimated travel time, traffic and ICU availability together. |
| Coordinate resources | Inspect sample fleet and hospital status and walk through a simulated ambulance dispatch. |
| Find first-aid information | Open a topic such as burns from the emergency screen. |
| Examine a recommendation | Explore illustrative risk factors, similar cases and their recorded outcomes in the AI Console. |
| Review past decisions | Filter sample reports and replay the events of a case. |

## Example · A cardiac emergency in Dokki

The cardiac scenario suggests **Nile University Hospital**. The demo shows an **8-minute** journey, cardiology coverage and **7 of 10 ICU beds available**. A reviewer can then open the AI Console to see how the example weights factors such as heart rate and blood pressure.

Each scenario has a preset destination. Location, travel times and fleet status are simulated. The demo does not track real ambulances or confirm that a crew has been sent.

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

# HSE Trainer Portal

HSE Trainer Portal is a React + TypeScript application built as a Microsoft Power Apps Code App for HSE National Office trainers delivering Connecting for Life training. It provides a trainer workspace for managing sessions, participant bookings, training materials, feedback, and CPD attendance.

## Overview

The current release is a complete responsive portal prototype with typed in-app records and seed data. The data shapes are ready to map to Dataverse tables once the environment-specific logical table names are confirmed.

## Features

- Trainer overview dashboard with delivery, participant, feedback, stock, and CPD summaries
- Training session schedule with upcoming and completed sessions
- Post-session trainer feedback capture
- Connecting for Life participant booking flow
- Booking fields for programme, date, county, and participant registration
- Demographic data collection scope for sex, age, ethnic background, referral source, attendance basis, and profession
- Stock request workflow for workbooks, cards, bereavement packs, and trainer materials
- CPD attendance recording with annual progress tracking
- Responsive desktop and mobile layout

## Tech stack

- React 19
- TypeScript
- Vite
- Power Apps Code Apps
- ESLint

## Prerequisites

- Node.js 22+ and npm
- Local Power Apps CLI (`pa`, installed as a project dependency)
- Access to the target Power Platform environment
- Permission to push or update the app in the target environment or solution

## Getting started

Install dependencies:

```powershell
npm install
```

## Run locally

Start the Vite development server:

```powershell
npm run dev
```

The app is typically served at:

- `http://localhost:5173` for Vite

To run through the Power Apps local host configuration, use:

```powershell
pa app run
```

The project is configured with `power.config.json` to use:

- local app URL: `http://localhost:3000`
- build path: `./dist`
- app type: `CodeApp`

## Validate the project

Before publishing, run the project checks:

```powershell
npm run build
npm run lint
```

The production build output is written to the `dist/` folder and is used by the Power Apps configuration.

## Publish to Power Apps

Authenticate and publish from the project root:

```powershell
pa auth login
npm run build
pa app push
```

Current app metadata from `power.config.json`:

- App display name: `HSETrainingPortal`
- App ID: `3281edd4-8b0c-4bf9-a699-0b40964be727`
- Environment ID: `41cc1032-a2de-edf8-9b05-a4a0a351084b`
- Live app: [Open HSE Trainer Portal](https://apps.powerapps.com/play/e/41cc1032-a2de-edf8-9b05-a4a0a351084b/app/3281edd4-8b0c-4bf9-a699-0b40964be727?tenantId=b22002a0-8eb6-4730-b327-815ec9c83fbb&hint=e5f6cf34-80f0-4dd2-b875-be293ce83c72&sourcetime=1789832266924)

## Publish to a solution

To update the app in the `TrainingPortalUsingCodeApp` solution, pass the solution ID explicitly:

```powershell
npm run build
pa app push --solution-id 4dbce784-72b3-f111-aaae-002248a420f7
```

After a successful push, refresh the solution in Power Apps and confirm the app appears as `HSETrainingPortal`.

To find the solution ID again:

```powershell
pa solution list --search TrainingPortalUsingCodeApp
```
## High-Level Architecture
```mermaid
flowchart TB
    A["React / TypeScript UI"] --> B["data.ts"]
    B --> C["Generated Dataverse Services"]
    C --> D["Microsoft Dataverse"]

    D --> E["Training Sessions"]
    D --> F["Participants"]
    D --> G["Bookings"]
    D --> H["Session Feedback"]
    D --> I["Stock Requests"]
    D --> J["CPD Records"]
```

## Project structure

```text
HSETrainingPortal/
├── src/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   ├── main.tsx
│   └── assets/
├── memory-bank.md
├── dist/
├── index.html
├── package.json
├── power.config.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── eslint.config.js
├── README.md
└── .gitignore
```

## Available npm scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Type-check and build the production app |
| `npm run lint` | Run ESLint checks |
| `npm run preview` | Preview the production build locally |

## Dataverse schema and integration

The app is connected to the existing Dataverse schema from the `TrainingPortalUsingCodeApp` solution. All 8 existing tables were added to the code app using the Power Apps Dataverse connector:

| Table | Portal responsibility |
| --- | --- |
| `hse_attendance` | Session attendance and certificate records |
| `hse_booking` | Participant booking and programme details |
| `hse_cpdrecord` | Trainer CPD dates, hours, and status |
| `hse_participant` | Participant demographics and profile details |
| `hse_sessionfeedback` | Post-session trainer feedback |
| `hse_stockrequest` | Trainer material requests |
| `hse_trainingprogramme` | Connecting for Life programme catalogue |
| `hse_trainingsession` | Session schedule, location, capacity, and status |

Generated models and services are in `src/generated/models/` and `src/generated/services/`. Runtime reads and writes use those generated Dataverse services; no direct `fetch` or `axios` calls are used. Choice fields use the schema’s numeric values, and lookup relationships use generated `@odata.bind` fields.

The portal now loads sessions, bookings, stock requests, feedback, and CPD records from Dataverse. New feedback, stock requests, participants, and bookings are persisted through the connector. The existing schema stores participant demographic fields directly on `hse_participant` and stores booking details directly on `hse_booking`.

## Dataverse code generation

Dataverse data sources are added and managed with the Power Apps CLI. To add a Dataverse table to this Code App, run the following command from the project root:

```powershell
pa app add data-source --connector dataverse --table <logical-table-name>
```

For example:

```powershell
pa app add data-source --connector dataverse --table hse_booking
```

When a table is added, the CLI reads its Dataverse metadata and generates the local schema, typed model, and service wrapper. In this project, generated files are located in:

```text
.power\schemas\dataverse\
.power\schemas\appschemas\dataSourcesInfo.ts
src\generated\models\
src\generated\services\
```

For example, the booking table produces:

```text
.power\schemas\dataverse\bookings_1.Schema.json
src\generated\models\Hse_bookingsModel.ts
src\generated\services\Hse_bookingsService.ts
```

The generated service exposes standard Dataverse operations such as:

```ts
Hse_bookingsService.create(...)
Hse_bookingsService.update(...)
Hse_bookingsService.delete(...)
Hse_bookingsService.get(...)
Hse_bookingsService.getAll(...)
```

These methods use the Power Apps data SDK internally:

```ts
client.createRecordAsync(...)
client.updateRecordAsync(...)
client.deleteRecordAsync(...)
client.retrieveRecordAsync(...)
client.retrieveMultipleRecordsAsync(...)
```

The application-specific data operations are implemented in `src\data.ts`. That file calls the generated services and handles portal-specific behavior such as payload construction, error handling, and refreshing the UI after a successful operation.

### Do not edit generated files directly

Files under `src\generated\` and `.power\schemas\` are generated from the Dataverse schema. They contain warnings such as:

```text
This file is autogenerated. Do not edit this file directly.
```

Do not add business logic or manually change types, table names, or generated service methods in these files. Changes can be overwritten when a data source is refreshed or regenerated.

Use this separation instead:

| Responsibility | Location |
| --- | --- |
| Dataverse metadata and generated types | `.power\schemas\` and `src\generated\` |
| Portal-specific create, update, and validation logic | `src\data.ts` |
| Forms, edit actions, and user interaction | `src\App.tsx` |
| Portal display types and UI mapping | `src\portal-types.ts` and `src\data.ts` |

The generated services provide methods, but they do not create the business workflow automatically. For example, the generated booking service includes `update()`, but an edit form and an application call to that method must still be implemented in the application-owned files.

### Refreshing generated code

After changing a Dataverse table column, relationship, choice, or other metadata, refresh the local data source definitions:

```powershell
# Refresh one data source
pa app refresh data-source --name bookings_1

# Refresh all configured data sources
pa app refresh data-source
```

To add another table, use `pa app add data-source` again. If the app is being added to a solution, provide the solution ID with `-s` or `--solution-id`, for example:

```powershell
pa app add data-source `
  --connector dataverse `
  --table hse_booking `
  --solution-id 4dbce784-72b3-f111-aaae-002248a420f7
```

After adding or refreshing data sources, run the normal validation commands:

```powershell
npm run build
npm run lint
```

## `.power\schemas` folder

The `.power\schemas` folder contains the generated metadata contract between Dataverse and the Power Apps Code App. It tells the Power Apps SDK and CLI which Dataverse data sources are connected and describes their tables, columns, types, identifiers, relationships, and supported metadata.

This folder does not contain the actual Dataverse records and is not a database. The records remain in the Dataverse environment.

```text
.power\
└── schemas\
    ├── appschemas\
    │   └── dataSourcesInfo.ts
    └── dataverse\
        ├── attendance.Schema.json
        ├── bookings_1.Schema.json
        ├── cpdrecords.Schema.json
        ├── participants_1.Schema.json
        ├── sessionfeedback.Schema.json
        ├── stockrequests_1.Schema.json
        ├── trainingprogrammes_1.Schema.json
        └── trainingsessions_1.Schema.json
```

### `appschemas\dataSourcesInfo.ts`

`dataSourcesInfo.ts` is the generated registry of the Dataverse data sources available to the app. Generated services use it when creating the Power Apps data client:

```ts
import { dataSourcesInfo } from '../../../.power/schemas/appschemas/dataSourcesInfo'
import { getClient } from '@microsoft/power-apps/data'

const client = getClient(dataSourcesInfo)
```

The registry identifies each data source as Dataverse and records its primary key. The generated services then use the client for operations such as:

```ts
client.retrieveMultipleRecordsAsync(...)
client.createRecordAsync(...)
client.updateRecordAsync(...)
client.deleteRecordAsync(...)
```

### `dataverse\*.Schema.json`

Each JSON file describes one Dataverse table. The schema metadata includes:

- Dataverse logical table name
- Entity set name used by the Web API
- Primary ID and primary display-name columns
- Column names and Dataverse data types
- Required and optional fields
- Maximum text lengths
- Read-only fields
- Boolean and choice values
- Date/time fields
- Lookup, relationship, and ownership metadata

For example, `bookings_1.Schema.json` describes the booking table, including fields such as `hse_bookingid`, `hse_name`, `hse_programme`, `hse_sessiondate`, and `hse_status`.

The local schema filename is an alias and may not be the same as the Dataverse logical name. The relationship between the generated schema aliases and the Dataverse names used by this project is:

| Schema file | Dataverse logical name | Entity set |
| --- | --- | --- |
| `bookings_1.Schema.json` | `hse_booking` | `hse_bookings` |
| `participants_1.Schema.json` | `hse_participant` | `hse_participants` |
| `trainingsessions_1.Schema.json` | `hse_trainingsession` | `hse_trainingsessions` |

The `_1` suffix is a local data-source alias. It can be assigned when the CLI needs a unique local name; it does not change the Dataverse table or entity-set name.

### How the schema is used

The generation and runtime flow is:

```text
Dataverse table
      ↓
Power Apps CLI reads Dataverse metadata
      ↓
.power\schemas\dataverse\*.Schema.json
      ↓
Generated TypeScript models and services
      ↓
Application code in src\data.ts
      ↓
Power Apps data SDK
      ↓
Dataverse
```

For example:

```text
hse_booking
  ↓
bookings_1.Schema.json
  ↓
Hse_bookingsModel.ts
Hse_bookingsService.ts
  ↓
Hse_bookingsService.getAll()
Hse_bookingsService.create()
Hse_bookingsService.update()
  ↓
Dataverse
```

### Editing and refreshing schema files

The files under `.power\schemas` are generated files. Do not add business logic or manually change table names, entity sets, primary keys, column types, or choice values in them. Those changes can be overwritten when a data source is refreshed or regenerated.

To change the Dataverse schema:

1. Make the table or column change in Dataverse.
2. Refresh the local data-source metadata.
3. Run the build and lint checks.
4. Update application-owned logic in `src\data.ts` or `src\App.tsx` if the new schema requires a workflow or UI change.

Refresh commands:

```powershell
# Refresh one data source
pa app refresh data-source --name bookings_1

# Refresh all configured data sources
pa app refresh data-source
```

Keep generated metadata and application logic separate:

| Responsibility | Location |
| --- | --- |
| Dataverse metadata and generated types | `.power\schemas\` and `src\generated\` |
| Payloads, validation, and data-operation workflows | `src\data.ts` |
| Forms, buttons, and user interaction | `src\App.tsx` |
| Portal display types and UI mapping | `src\portal-types.ts` and `src\data.ts` |

## Latest validation

- `npm run build` — passed
- `npm run lint` — passed
- `pa app push` — deployed successfully

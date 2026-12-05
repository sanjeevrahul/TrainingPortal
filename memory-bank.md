# HSE Trainer Portal — Memory Bank

## Project
- Path: `C:\AI\Playground\HSETrainingPortal`
- App name: HSETrainingPortal
- Environment ID: `41cc1032-a2de-edf8-9b05-a4a0a351084b`
- App ID: `3281edd4-8b0c-4bf9-a699-0b40964be727`

## Completed
- [x] Existing Power Apps Code App scaffold verified
- [x] Trainer workspace dashboard implemented
- [x] Session feedback flow implemented
- [x] Participant booking flow with Connecting for Life demographic coverage implemented
- [x] Stock request workflow implemented
- [x] CPD attendance tracking screen implemented
- [x] Responsive visual system and HSE-inspired styling implemented
- [x] Existing Dataverse schema discovered from `TrainingPortalUsingCodeApp`
- [x] All 8 existing Dataverse tables added as app data sources
- [x] Generated Dataverse models and services wired into the portal
- [x] Feedback, stock request, and participant booking creates use Dataverse services

## Dataverse schema
The app uses the existing tables from the `TrainingPortalUsingCodeApp` solution (solution ID `4dbce784-72b3-f111-aaae-002248a420f7`):
- `hse_attendance`
- `hse_booking`
- `hse_cpdrecord`
- `hse_participant`
- `hse_sessionfeedback`
- `hse_stockrequest`
- `hse_trainingprogramme`
- `hse_trainingsession`

Generated services are under `src/generated/services/` and generated models are under `src/generated/models/`. Choice fields use the generated numeric values and lookup relationships use `@odata.bind`.

## Validation
- [x] `npm run build`
- [x] `npm run lint`
- [x] `pa app push` — deployed successfully on 2026-09-19

## Deployment
- Last deployed: 2026-09-19
- App URL: https://apps.powerapps.com/play/e/41cc1032-a2de-edf8-9b05-a4a0a351084b/app/3281edd4-8b0c-4bf9-a699-0b40964be727?tenantId=b22002a0-8eb6-4730-b327-815ec9c83fbb&hint=e5f6cf34-80f0-4dd2-b875-be293ce83c72&sourcetime=1789842091183

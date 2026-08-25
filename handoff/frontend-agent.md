# Frontend Agent Handoff

## Current State

- Remote target: `https://github.com/Z22zzw/culture_frontend.git`
- Stack: UniApp + Vue3 + TypeScript + Pinia.
- Reference-only materials moved outside repository to `../_reference_materials/frontend`.
- Implemented routes in `src/pages.json` for P0/P1 shell: home, building list/detail, mall display/detail, forum list/detail/create, mine, profile edit, favorites, feedback, messages, info pages, panorama.
- API wrapper follows `backend/agent/contracts/api-v1.md`; mock fallback is in `src/data/mock.ts`.
- 生产发布事故（2026-08-25）：见 [2026-08-25-production-deployment-incident.md](2026-08-25-production-deployment-incident.md)。后续接手者在执行构建、发布、迁移或服务重启前必须先阅读该记录。

## Contract Decisions

- `/home`, `/agreement/current`, `/config/features`, BMS, FS and SS read APIs are represented in `src/api/culture.ts`.
- Mall has only `physical` and `service` tabs. No digital goods tab.
- Product purchase button is disabled while `purchasable=false`.
- Archive notice states BIM/CAD and downloads are preview-only / unavailable in phase one.

## Next Work

- Replace mock data with real backend calls after backend test environment is stable.
- Add real wx.login flow for `US-01` and upload flow for `CM-01/CM-02`.
- Add UI asset slicing only if provided as approved runtime assets, not PSD/reference files.
- Add automated miniprogram smoke tests after WeChat devtools CLI is available.

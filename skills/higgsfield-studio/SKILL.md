---
name: higgsfield-studio
description: >-
  Complete Higgsfield AI Production Studio combining the official @higgsfield/cli
  (40+ models: Seedance 2.5/2.0, Kling v3.0 Motion Control, Veo 3.1, Sora 2, Nano
  Banana Pro, FLUX.2, GPT Image 2, Soul V2 character consistency, Cinema Studio 3.5,
  Marketing Studio, Virality Predictor, and Higgsfield Website/App Builder), Higgsfield
  MCP workflow, and Cinematic Director Prompt Engineering (2-second hook law, real
  camera/lens specs, Soul ID lock, and cost-guardrail checks). Activate whenever the
  user mentions Higgsfield, AI cinematic B-roll, Seedance, Kling, Soul character lock,
  or hybrid AI-video + 3D/web production.
---

# Higgsfield AI Complete Studio (`higgsfield-studio`)

Unifies **3 official Higgsfield capabilities** in one skill:
1. **Official Higgsfield CLI (`@higgsfield/cli`)** — Direct terminal generation across 40+ image, video, audio, 3D, virality-analysis, and full-stack website/app models.
2. **Higgsfield MCP (`https://mcp.higgsfield.ai/mcp`)** — Seamless OAuth multi-model tool routing when connected in MCP-enabled clients.
3. **Cinema Studio 3.5 & Seedance 2.5 Prompt Engineering** — Studio-grade camera, lens, blocking, FACS facial acting, and 2-second hook architecture (works even when generating prompts manually for the Higgsfield web app!).

---

## 1. Environment & Auth Check (Remote VM vs. Local Desktop)

1. **Ensure `@higgsfield/cli` is installed**:
   ```bash
   which higgsfield >/dev/null 2>&1 || npm install -g --allow-scripts=@higgsfield/cli @higgsfield/cli
   ```
2. **Authentication & Security Rules**:
   - Check auth status with `higgsfield auth token` (do not print raw secrets in chat).
   - Note: `higgsfield auth login` uses browser loopback OAuth PKCE; in headless remote VMs without interactive browser login, either:
     - Request the user's Higgsfield API/access token securely via `<credential-card kind="raw_secret" label="Higgsfield Access Token" env-var="HIGGSFIELD_API_KEY" reason="Authenticate Higgsfield CLI / API requests in remote workspace"></credential-card>` (never ask the user to paste tokens in plain chat!), **OR**
     - Generate **copy-paste ready Cinema Studio 3.5 / Seedance 2.5 / Kling 3.0 production prompt packages + exact CLI commands** for the user to run in one click on their authenticated Higgsfield web studio or local terminal.

---

## 2. Model Routing Matrix (Pick the Exact Right Model Every Time)

| Task | Best Higgsfield Model Slug / Studio | Key Guardrail |
| :--- | :--- | :--- |
| **Photoreal Hero Still / Storyboard Anchor** | `nano_banana_2` (Nano Banana Pro) or `flux_2` or `gpt_image_2` | Always generate the **anchor image FIRST** (`--aspect_ratio 9:16 --resolution 2k`), inspect it, then animate (`ref-to-video`)—never jump blind to text-to-video! |
| **Consistent Character Across Shots** | **Soul V2 (`soul_v2` / Soul ID)** | Lock face/wardrobe anchor before generating multi-shot sequences. |
| **Cinematic Motion & Complex Physics Video** | **Seedance 2.5 / 2.0** or **Veo 3.1** | **CRITICAL COST GUARDRAIL**: Always pass `--duration 4` or `--duration 5` explicitly! Omitting duration on Seedance defaults to `12s` (3x credit burn). |
| **Precise Camera Move & Character Blocking** | **Kling v3.0 Motion Control** / **Cinema Studio 3.5** | Specify real camera body + focal length + single physical camera verb (`35mm anamorphic, low-angle dolly push-in, shallow DOF`). |
| **Product Promos, Websites & Viral Hooks** | **Marketing Studio** / `higgsfield website create` / **Virality Predictor** | Pair with `autonomous-viral-3d-studio` for `-14 LUFS` 4-bus foley & crisp code-rendered captions (never let diffusion models render small Taglish/technical text!). |

---

## 3. The DISCIPLINE Cinematic Prompt Formula (Cinema Studio & Seedance)

Structure every Higgsfield generation prompt in 5 concrete layers (zero vague buzzwords like *"masterpiece, 8k, hyperrealistic"*):
1. **Framing & Lens**: Shot size + focal length + camera angle (e.g., `Medium close-up, 50mm prime at f/2.0, eye-level 9:16 vertical`).
2. **Subject & Soul Anchor**: Concrete physical traits, wardrobe texture, and micro-expression (FACS action units: *furrowed brow, slight jaw clench, eyes tracking left-to-right*).
3. **Single Physical Action**: One clear motion trajectory over 4–5 seconds (never pack 4 separate actions into one 5s clip).
4. **Camera Movement**: One deliberate move (`slow handheld push-in`, `15-degree arc orbit right`, `locked tripod whip-pan`).
5. **Lighting & Atmosphere**: Motivated light source + color contrast (`warm tungsten streetlamp key from camera-left against cool rain-wet asphalt reflections`).

## 4. Core `@higgsfield/cli` Command Reference

```bash
# 1. Generate 9:16 2K Anchor Frame
higgsfield generate create nano_banana_2 \
  --prompt "<DISCIPLINE anchor image prompt>" \
  --aspect_ratio 9:16 --resolution 2k --wait

# 2. Animate Anchor Frame into Video (Explicit Duration!)
higgsfield generate create seedance_2_5 \
  --image_url "<anchor_result_url>" \
  --prompt "<single clear motion + camera move>" \
  --duration 5 --aspect_ratio 9:16 --wait
```

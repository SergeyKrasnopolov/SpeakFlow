# Third-party notices and licensing scope

The root [LICENSE](LICENSE) applies only to original SpeakSkill material in which its copyright holder has rights. It does not replace third-party licenses. This preliminary inventory is not a complete legal or dependency audit.

## External software, services and models

- [Kokoro JS 1.2.1](https://www.npmjs.com/package/kokoro-js/v/1.2.1) and [Kokoro model](https://huggingface.co/hexgrad/Kokoro-82M).
- [Transformers.js 3.7.2](https://github.com/huggingface/transformers.js), and optional Whisper models; verify the exact downloaded revision and model card.
- [Vosk browser](https://github.com/ccoreilly/vosk-browser) and [Vosk models](https://alphacephei.com/vosk/models), including small English models; verify the exact artifact and upstream terms.
- [Supabase JS](https://github.com/supabase/supabase-js) and [Supabase service terms](https://supabase.com/terms).
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API): processing may depend on the browser/platform provider.
- [Google Fonts](https://fonts.google.com/): Fraunces and Sora; retain applicable font licenses if redistributing the font files.

Links are references, not substitutes for required license texts, copyright notices, source offers or other obligations. Before external distribution, confirm precise runtime/model versions, transitive dependencies, data and output terms, and applicable service/privacy requirements.

## Learning content

General grammar concepts and teaching methods are distinct from protected lesson texts, exercises, tables, graphics, recordings and branding. Verify the origin and distribution rights of all bundled material; no third-party content or branding is licensed by the root license. Users retain their rights in their own content.

## Optional Russian speech synthesis

- Supertonic 3, pinned model revision [`feb60dc`](https://huggingface.co/Supertone/supertonic-3/tree/feb60dc71302ce7b6144d8e4d514790a6fbf17ca), approximately 398 MB ONNX weights, fetched from the upstream publisher when the user explicitly generates Russian audio. [Model license: Open RAIL-M](https://huggingface.co/Supertone/supertonic-3/blob/feb60dc71302ce7b6144d8e4d514790a6fbf17ca/LICENSE); usage restrictions apply. Model files are not included in the repository or portable audio packs.
- Browser inference helper adapted from [Supertonic, commit 1e9799e](https://github.com/supertone-oss-archive/supertonic/blob/1e9799e964ea4c0dad7cde993b65c3c813a7b373/web/helper.js), MIT, Copyright (c) 2025 Supertone Inc. Full license: [vendor/supertonic.LICENSE](vendor/supertonic.LICENSE). Changes: pinned CDN imports, single-thread WASM and local model asset caching.
- [ONNX Runtime Web 1.22.0](https://github.com/microsoft/onnxruntime/tree/v1.22.0), MIT, downloaded at runtime. [License](https://github.com/microsoft/onnxruntime/blob/v1.22.0/LICENSE).

## Optional personal Silero audio packs

Silero Team, [Silero TTS v5_6_ru](https://github.com/snakers4/silero-models), voices aidar and baya. The [main license](https://github.com/snakers4/silero-models/blob/master/LICENSE) is [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The MIT exception for base CIS models is not used. The optional Python generator fetches the unmodified model from [Silero](https://models.silero.ai/models/tts/ru/v5_6_ru.pt) on the user's computer. No weights or recordings are distributed in this repository. The generator is intended for personal, noncommercial practice. Do not include the model or use this workflow to generate commercial packs without clearing rights with Silero. General pack export omits these recordings.

## Speech recognition and English speech models

- [Kokoro ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), [Whisper Tiny EN](https://huggingface.co/onnx-community/whisper-tiny.en), [Whisper Base EN](https://huggingface.co/onnx-community/whisper-base.en).
- [Vosk browser](https://github.com/ccoreilly/vosk-browser) and [vosk-model-small-en-us-0.15](https://alphacephei.com/vosk/models), upstream Apache-2.0. The archive is fetched via a third-party mirror. Verify the archive and preserve applicable [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0) notices before bundling.

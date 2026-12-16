# GPU QLoRA worker

`gpu_training_worker.py` accepts `base_model` dynamically in `POST /v1/train`.
Model names are matched case insensitively, in this order:

| Model name contains | Unsloth chat template |
| --- | --- |
| `typhoon`, `llama-3`, or `llama3` | `llama-3.1` |
| `gemma-3` | `gemma-3` |
| `gemma-2` or `gemma` | `gemma` |
| `qwen` | `qwen-2.5` |

The accepted request IDs are the five models published by NestJS at
`GET /api/v1/models/supported`; the default is
`scb10x/llama3.1-typhoon2-8b-instruct`. Legacy Qwen 7B and Llama 3.1 names map
to their registered Unsloth 4-bit identifiers. Other request IDs return HTTP 422.
Family detection
selects formatting; the model must also be supported by the installed Unsloth
version and fit the GPU. Existing pre-quantized mirrors remain in use for known
models. Registered names, including `scb10x/llama3.1-typhoon2-8b-instruct` and direct
`*-bnb-4bit` names, pass through to Unsloth with `load_in_4bit=True`, `dtype=None`.
Unsloth chooses the loading dtype; trainer precision uses native BF16 support
(FP16 on T4, BF16 on supported L4/A100 devices).

Example request (include the configured `X-Internal-Service-Key` header):

```json
{
  "job_id": "typhoon-qlora-run",
  "base_model": "scb10x/llama3.1-typhoon2-8b-instruct",
  "dataset_records": [{
    "messages": [
      {"role": "system", "content": "You are an interview assistant."},
      {"role": "user", "content": "Ask a question about Python."},
      {"role": "assistant", "content": "How do Python generators work?"}
    ]
  }]
}
```

Both `dataset_records` and `dataset_jsonl` support `messages` or `conversations`.
Messages may use ChatML `role`/`content` or ShareGPT `from`/`value` fields;
`human` and `gpt` map to `user` and `assistant`. Invalid records fail validation
instead of being silently omitted. Gemma's leading system instructions are
joined into the first user message with blank lines; later system turns are
rejected. All families use normalized `role`/`content` mapping and render text
before passing it to TRL. Modern TRL uses `SFTConfig(max_length=...)` and
`SFTTrainer(processing_class=tokenizer)`; existing legacy API detection is retained.

The worker saves the adapter and configured tokenizer under
`GPU_WORKER_OUTPUT_DIR/<job_id>/lora-adapter/`. Its `metadata.json` records
`base_model` (the request), `chat_template`, and `hf_model_loaded` (the resolved
repository). `GPU_WORKER_EXPORT_GGUF=true` retains optional `q4_k_m` GGUF export.
Keep the notebook/exported script and worker at the same revision because their
loader checks the worker SHA-256.

`/v1/generate` uses the same five-model allowlist and dynamic chat templates for
base/adapter Benchmark and Compare. Adapter configs must match the requested
model; Gemma system instructions use the same normalization as training.

Run CPU regression tests from the repository root:

```powershell
services/ai-service/.venv/Scripts/python -m pytest infra/colab -q -p no:cacheprovider
```

Training dependencies are mocked in these tests. Actual model loading, GPU
training, and GGUF conversion require a separate GPU smoke test.

The install cell saves complete `pip check` output to
`/content/interviewx-worker-check.log`. Its known-benign filter permits lines
mentioning both `ipython`/`jedi` or both `gcsfs`/`fsspec`; a nonzero check with
other nonempty output lines raises `RuntimeError` before saving the lock.

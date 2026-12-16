# Multilingual Review Workflow

Run `python -m scripts.create_multilingual_review_queue` after changing verified English records. The queue is a review task list, not published knowledge.

For every task, a fluent human reviewer must supply the translation, confirm it preserves the official source meaning and safety limitations, and record reviewer/date. Only then may an approved record be added to `knowledge_seed.json` with a source URL and `review_status: verified`.

Do not use model-generated translations as authoritative legal or safety guidance.

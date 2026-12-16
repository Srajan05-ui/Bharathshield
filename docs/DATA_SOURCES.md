# Data Sources and Provenance

Planned authoritative sources: RBI, CERT-In, NPCI, SEBI, National Cybercrime Reporting Portal, India Code, National Consumer Helpline, NALSA and Sanchar Saathi. Each record must retain source URL/title, license/access notes, retrieval date, review status and last verification date. The reviewed seed records in `datasets/processed/knowledge_seed.json` link to RBI, CERT-In, I4C/National Cybercrime Reporting Portal and National Consumer Helpline. The user-provided CC-BY and Apache-2.0 message datasets are isolated as `evaluation_only`: they include mixed-origin and synthetic content, are never used for training, and are never presented as verified incidents.

Multilingual content follows `datasets/processed/MULTILINGUAL_REVIEW.md`: translations stay in a pending review queue until a fluent human reviewer confirms source fidelity and safety wording.

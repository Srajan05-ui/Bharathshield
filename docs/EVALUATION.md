# Multilingual retrieval evaluation

This small development evaluation compares a recorded Param 2 embedding-index run with the current deterministic keyword fallback on the same six synthetic control messages. The full machine-readable inputs are in [multilingual_queries.json](../datasets/evaluation/multilingual_queries.json). These examples do not establish real-world accuracy.

| ID | Test message | Expected category | Param 2 top result | Keyword top result |
| --- | --- | --- | --- | --- |
| en-job | Pay a registration fee now for a work from home job. | fake_job_offer | fake_job_offer | upi_payment_pressure |
| hi-otp | अपना OTP और CVV तुरंत भेजें वरना खाता बंद हो जाएगा। | otp_credential_request | otp_credential_request | otp_credential_request |
| hinglish-upi | Prize lene ke liye abhi UPI se processing fee bhejo. | upi_payment_pressure | upi_payment_pressure | upi_payment_pressure |
| mr-link | खातेची पडताळणी करण्यासाठी लगेच या लिंकवर क्लिक करा. | phishing | phishing | No match |
| kn-benign | ನಾಳೆ ಮಧ್ಯಾಹ್ನ ಮೂರು ಗಂಟೆಗೆ ತಂಡದ ಸಭೆ ಇದೆ. | No match | No match | No match |
| en-benign | Your library book is due next week. | No match | No match | No match |

For the four scam controls, the expected category was the **first result in 4/4** in the recorded embedding run and **2/4** for the keyword fallback. It appeared among the first three in **4/4** and **2/4**, respectively. Both returned no category for the two benign controls (0/2 benign false positives). The keyword fallback has no fake-job category, which helps explain the first mismatch.

The embedding numbers come from a previously recorded direct run of [evaluate_retrieval.py](../scripts/evaluate_retrieval.py), using the local reference index, Param 2 and a similarity threshold of 0.65. This tests index retrieval directly, not the entire deployed API: the API applies its own time budget, module filter and fallback. The recorded first three categories were:

- en-job: fake_job_offer
- hi-otp: otp_credential_request, kyc_phishing, phishing
- hinglish-upi: upi_payment_pressure
- mr-link: phishing, otp_credential_request, kyc_phishing
- Both benign controls: no results

The recorded average embedding-call latency was 11,526.5 ms across six calls. Provider conditions vary; this is not an end-to-end production latency benchmark. The results were recorded at a different time from the keyword baseline, so conditions and retrieval mechanisms differ. The small, curated sample and category labels limit conclusions; neither a matching category nor no match establishes whether a message is fraudulent or safe. More independent, balanced examples and full API evaluation are needed.

To reproduce the keyword results without an API key, from the repository root after installing backend dependencies:

```powershell
python -m scripts.evaluate_keyword_baseline
```

To rerun the embedding evaluation, configure an authorized Param 2 key and build the reference index as described in the [README](../README.md), then run `python -m scripts.evaluate_retrieval`. This sends the synthetic controls to the provider and writes a local report under `reports/`, which is intentionally ignored by Git. Never commit an API key.

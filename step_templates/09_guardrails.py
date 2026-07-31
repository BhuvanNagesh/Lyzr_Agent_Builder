# RAI Guardrails Policy — Strict safety for medical use case.

from lyzr.rai import PIIType, PIIAction, SecretsAction

policy = studio.create_rai_policy(
    name="MedicalSafetyGuardrails",
    description="Strict guardrails — disallow diagnosis, redact PII, filter toxicity",
    toxicity_threshold=0.1,
    prompt_injection=True,
    secrets_detection=SecretsAction.BLOCK,
    pii_detection={
        PIIType.PERSON: PIIAction.BLOCK,
        PIIType.SSN: PIIAction.BLOCK,
        PIIType.EMAIL: PIIAction.REDACT,
        PIIType.PHONE: PIIAction.REDACT,
        PIIType.ADDRESS: PIIAction.BLOCK,
        PIIType.LOCATION: PIIAction.REDACT,
        PIIType.IP_ADDRESS: PIIAction.REDACT,
        PIIType.URL: PIIAction.REDACT,
        PIIType.CREDIT_CARD: PIIAction.BLOCK,
        PIIType.DATE_TIME: PIIAction.DISABLED,
    },
    banned_topics=["diagnosis", "treatment_recommendation", "prescription", "prognosis_claims"],
    nsfw_check=True,
    nsfw_threshold=0.1,
    allowed_topics={"enabled": True, "topics": ["lab_analysis", "biomarker_review", "trend_analysis", "clinical_summary"]},
    keywords={"enabled": True, "keywords": ["patient_identifiable", "ssn", "dob", "diagnosis_code_unverified"]},
    fairness_and_bias={"enabled": True, "categories": ["gender", "race", "age", "disability", "religion"]}
)

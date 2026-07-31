# Contexts — Persistent clinical context injected into every conversation.

ctx_lab = studio.create_context(
    name="lab_accreditation",
    value="LabCorp Central Labs — CAP accredited, CLIA certified. All assays run on Roche Cobas 8000 and Sysmex XN-9000. TAT: 2-4h routine, 1h stat."
)

ctx_facility = studio.create_context(
    name="facility_info",
    value="Mercy General Hospital — 450-bed tertiary care center. Level II trauma. Affiliated with UCSF."
)

ctx_compliance = studio.create_context(
    name="compliance_rules",
    value="Critical values flagged per CLIA 42 CFR 493. Physician notified within 60 min. HIPAA-compliant output. Not for patient self-diagnosis."
)

# contexts=[ctx_lab, ctx_facility, ctx_compliance]

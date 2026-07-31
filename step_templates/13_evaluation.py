# Evaluation Features
#
# Enable for maximum medical accuracy. Uncomment to activate.

# agent = studio.create_agent(
#     name="MedicalReportAnalyzer",
#     provider="gpt-4o",
#     role="Board-certified lab analyst",
#     goal="Deliver accurate structured clinical summaries",
#     instructions="Verify against reference ranges. Flag all anomalies. Never diagnose.",
# )

# agent = agent.enable_reflection().enable_bias_check().enable_llm_judge()
# agent = agent.add_groundedness_facts([
#     "Reference ranges vary by age sex and lab equipment",
#     "Critical values require physician notification within 60 minutes",
#     "This tool is for physician use only never for patient self-diagnosis",
#     "Final diagnosis rests solely with the treating physician",
#     "eGFR above 60 is generally considered normal",
#     "LDL below 70 is optimal for patients with ASCVD risk"
# ])

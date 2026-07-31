# File & Image Output
#
# Generate PDF reports with structured findings.

from lyzr.image_models import DallE, Gemini

# File output only:
# agent = studio.create_agent(..., file_output=True)

# Image generation only:
# agent = studio.create_agent(..., image_model=DallE.DALL_E_3)

# Combined:
# agent = studio.create_agent(..., file_output=True, image_model=Gemini.PRO)

# Result handling:
# response = agent.run("Create a report")
# if response.has_files():
#     for artifact in response.files:
#         print(f"Generated: {artifact.name} ({artifact.format_type})")
#         artifact.download(f"./output/{artifact.name}")

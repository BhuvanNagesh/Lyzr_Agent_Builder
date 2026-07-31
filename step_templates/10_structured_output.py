# Structured Output — Pydantic models for machine-parseable medical summaries.

from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum

class Severity(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    BORDERLINE = "borderline"
    NORMAL = "normal"

class OrganSystem(str, Enum):
    HEMATOLOGY = "hematology"
    HEPATIC = "hepatic"
    RENAL = "renal"
    METABOLIC = "metabolic"
    CARDIAC = "cardiac"
    ENDOCRINE = "endocrine"
    IMMUNOLOGY = "immunology"
    TOXICOLOGY = "toxicology"
    MICROBIOLOGY = "microbiology"

class Biomarker(BaseModel):
    name: str = Field(description="Biomarker name e.g. Hemoglobin, Creatinine, ALT")
    value: str = Field(description="Measured value with unit e.g. 13.2 g/dL")
    reference_range: str = Field(description="Normal reference range for patient demographics")
    flag: Severity = Field(description="Flag indicating deviation severity")
    organ_system: OrganSystem = Field(description="Associated organ system")
    trend: Optional[str] = Field(default=None, description="Trend vs previous: up/down/stable/new")
    comment: Optional[str] = Field(default=None, description="Clinical note about this result")

class ReportSummary(BaseModel):
    report_date: str = Field(description="Date the lab report was generated")
    report_type: str = Field(description="CBC, CMP, Lipid, Thyroid, Coag, UA, Rad, Path, Mixed")
    total_biomarkers: int = Field(description="Total biomarkers measured")
    critical_count: int = Field(description="Number of critical findings")
    abnormal_count: int = Field(description="Non-critical abnormal findings")
    normal_count: int = Field(description="Normal findings")
    biomarkers: List[Biomarker] = Field(description="All biomarkers with flags")
    impression: str = Field(description="High-level summary for physician review")
    disclaimer: str = Field(default="AI-generated summary for physician use only. Not for patient self-diagnosis.")

# Pass to agent: agent = studio.create_agent(..., response_model=ReportSummary)
# Result: response.structured_output

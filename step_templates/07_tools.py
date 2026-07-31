# Local Tools — Medical Calculators

def calculate_eGFR(creatinine: float, age: int, sex: str, is_black: bool = False) -> dict:
    """Calculate eGFR using CKD-EPI 2021 equation.
    
    Args:
        creatinine: Serum creatinine in mg/dL
        age: Patient age in years
        sex: "male" or "female"
        is_black: Race coefficient (removed in 2021 eqn)
    
    Returns:
        dict with eGFR, CKD stage, interpretation
    """
    import math
    k = 0.7 if sex == "female" else 0.9
    alpha = -0.241 if sex == "female" else -0.302
    egfr = 142 * ((creatinine / k) ** alpha) * (0.9938 ** age)
    egfr = round(egfr * 1.012 if sex == "female" else egfr, 1)
    stage = "G1" if egfr >= 90 else "G2" if egfr >= 60 else "G3a" if egfr >= 45 else "G3b" if egfr >= 30 else "G4" if egfr >= 15 else "G5"
    interp = { "G1": "Normal", "G2": "Mild dec", "G3a": "Mild-mod dec", "G3b": "Mod-sev dec", "G4": "Sev dec", "G5": "Failure" }
    return {"eGFR": egfr, "stage": stage, "interpretation": interp[stage]}

def calculate_anion_gap(na: float, cl: float, hco3: float) -> dict:
    """Calculate serum anion gap. Normal 8-12 mEq/L."""
    gap = round(na - cl - hco3, 1)
    interp = "Normal" if 8 <= gap <= 12 else "Elevated" if gap > 12 else "Low"
    return {"anion_gap": gap, "normal_range": "8-12", "interpretation": interp}

def calculate_ldl(total_chol: float, hdl: float, triglycerides: float) -> dict:
    """Calculate LDL via Friedewald. Invalid if TG >400."""
    if triglycerides > 400:
        return {"error": "TG >400 — use direct LDL"}
    ldl = round(total_chol - hdl - (triglycerides / 5), 1)
    interp = "Optimal high-risk" if ldl < 70 else "Optimal" if ldl < 100 else "Near optimal" if ldl < 130 else "Borderline high" if ldl < 160 else "High" if ldl < 190 else "Very high"
    return {"LDL": ldl, "interpretation": interp}

def calculate_meld(bilirubin: float, inr: float, creatinine: float, dialysis: bool = False) -> dict:
    """Calculate MELD score for liver disease severity."""
    import math
    cr = max(creatinine, 1.0) if not dialysis else 4.0
    meld = round(3.8 * math.log(bilirubin) + 11.2 * math.log(inr) + 9.6 * math.log(cr) + 6.4, 1)
    mortality = "71-100%" if meld >= 40 else "52-74%" if meld >= 30 else "20-50%" if meld >= 20 else "7-20%" if meld >= 10 else "<7%"
    return {"MELD": meld, "90_day_mortality": mortality}

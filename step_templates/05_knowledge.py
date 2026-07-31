# Knowledge Base (RAG)
#
# Three knowledge bases for comprehensive medical report analysis.
# Uses add_text() with real reference data — no external files needed.
#
# For ad-hoc PDF analysis, upload files via the chat Paperclip icon.
# The backend extracts text and injects it as runtime context.

kb_lab_ranges = studio.create_knowledge_base(
    name="lab_reference_ranges",
    vector_store="qdrant",
    embedding_model="text-embedding-3-large",
    llm_model="gpt-4o",
    description="Normal reference ranges for 200+ lab biomarkers, stratified by age, sex, and pregnancy status"
)

kb_lab_ranges.add_text("CBC: WBC 4.5-11.0, RBC Male 4.7-6.1 Female 4.2-5.4, Hgb Male 13.5-17.5 Female 12.0-16.0 g/dL, Hct Male 41-53 Female 36-46 %, Plt 150-450, MCV 80-100 fL, MCH 27-34 pg, MCHC 32-36 g/dL, RDW 11.5-14.5%, Neutrophils 40-60%, Lymphocytes 20-40%, Monocytes 2-8%, Eos 1-4%, Basos 0.5-1%", source="cbc")
kb_lab_ranges.add_text("CMP: Glucose 70-99, BUN 7-20, Creat 0.6-1.2 mg/dL, eGFR >60, Na 136-145, K 3.5-5.0, Cl 98-106, CO2 23-29 mEq/L, Ca 8.5-10.2, Protein 6.0-8.3, Albumin 3.4-5.4 g/dL, Bili 0.1-1.2 mg/dL, ALP 44-147, ALT 7-56, AST 10-40, GGT 8-61, LD 140-280 U/L", source="cmp")
kb_lab_ranges.add_text("Lipids: Total Chol <200 des, 200-239 border, >240 high. LDL <100 opt, 100-129 near, 130-159 border, 160-189 high, >190 v.high. HDL Male >40 Female >50. TG <150 norm, 150-199 border, 200-499 high, >500 v.high", source="lipid")
kb_lab_ranges.add_text("Thyroid: TSH 0.4-4.0, Free T4 0.8-1.8 ng/dL, Free T3 2.3-4.2 pg/mL, TPO Ab <35, Tg Ab <20 IU/mL", source="thyroid")
kb_lab_ranges.add_text("Critical Values: Glucose <50 or >400, K <2.5 or >6.5, Na <120 or >160, Ca <7.0 or >13.0, Plt <20, Hgb <6.0, WBC >50, INR >5.0, PTT >100, Trop >0.04 ng/mL, +Blood/CSF Culture, +AFB Smear", source="critical")

kb_drugs = studio.create_knowledge_base(
    name="drug_interactions",
    vector_store="qdrant",
    embedding_model="text-embedding-3-large",
    llm_model="gpt-4o",
    description="Drug-drug interactions and dose adjustment guidelines"
)
kb_drugs.add_text("Warfarin: NSAIDs inc bleeding. Amiodarone inc INR 50-100%, reduce dose 30-50%. Rifampin dec INR, may need 2-3x dose. Fluconazole inc INR sig, reduce 50%. Cipro inc INR. Acetaminophen >2g/day can inc INR.", source="warfarin")
kb_drugs.add_text("Metformin: Hold 48h before contrast if renal impair. Cimetidine inc levels 40%. Alcohol inc lactic acidosis risk. NSAIDs reduce renal clearance.", source="metformin")
kb_drugs.add_text("Statins: Gemfibrozil inc AUC 200-300%, rhabdo risk. Cyclosporine inc 5-10x. Azole antifungals inc sig. No grapefruit w atorva/simva/lova. Amlodipine limits simva to 20mg.", source="statins")

kb_coding = studio.create_knowledge_base(
    name="medical_coding",
    vector_store="qdrant",
    embedding_model="text-embedding-3-small",
    llm_model="gpt-4o-mini",
    description="ICD-10 and CPT codes for lab findings"
)
kb_coding.add_text("Anemia ICD10: D50.9 Iron def, D51.0 B12 def, D52.9 Folate def, D55.0 G6PD, D56.9 Thalass, D57.1 Sickle, D59.0 AIHA, D61.9 Aplastic, D63.0 Neo, D63.1 CKD", source="anemia")
kb_coding.add_text("Diabetes ICD10: E10.9 T1 wo comp, E11.9 T2 wo comp, E11.65 w hyperglyc, E10.10 w DKA, E11.22 w CKD, O24.4 Gest, R73.09 Abn glucose", source="dm")
kb_coding.add_text("Lab CPT: 80048 BMP, 80053 CMP, 80061 Lipid, 85025 CBC w diff, 85384 PT/INR, 85730 PTT, 84443 TSH, 83036 HbA1c, 86140 CRP, 83880 NT-proBNP", source="cpt")

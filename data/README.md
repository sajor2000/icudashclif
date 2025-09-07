# 🏥 ICU Dashboard Data Directory

## ⚠️ CRITICAL PHI PROTECTION NOTICE

**This directory is configured to NEVER commit actual medical data to Git.**

### 📂 Directory Structure

```
data/
├── parquet/          # Place CLIF 2.0 parquet files here
│   ├── .gitkeep      # Keeps directory in Git
│   ├── clif_hospitalization.parquet     # ← Your data goes here
│   ├── clif_labs.parquet                # ← Your data goes here  
│   ├── clif_medication_admin_continuous.parquet  # ← Your data goes here
│   └── clif_respiratory_support.parquet # ← Your data goes here
├── raw/              # Raw data files (also protected)
└── samples/          # Documentation samples only (no real PHI)
```

### 🛡️ PHI Protection

The following files are **automatically ignored by Git**:
- ✅ All `.parquet` files
- ✅ All `.csv` files  
- ✅ All `.json` files
- ✅ All `.xlsx` files
- ✅ Any files containing `patient_data`, `clif_`, `medical_`, `hospitalization_`
- ✅ Database files (`.db`, `.sqlite`, `.duckdb`)
- ✅ Backup files (`.backup`, `.bak`, `.dump`)

### 📋 Required CLIF 2.0 Files

Place your CLIF 2.0 parquet files with these exact names:

1. **clif_hospitalization.parquet** - Hospitalization events
2. **clif_labs.parquet** - Laboratory results  
3. **clif_medication_admin_continuous.parquet** - Medication administration
4. **clif_respiratory_support.parquet** - Respiratory support data

### 🚀 Usage

1. Copy your CLIF parquet files to `data/parquet/`
2. Run the application: `./start_all.sh`
3. The backend will automatically detect and process your data

### 🔒 Security Reminder

- **NEVER** commit actual patient data
- **ALWAYS** verify `.gitignore` is working  
- **USE** synthetic or de-identified data for development
- **FOLLOW** your organization's HIPAA compliance policies

---

*This ICU Dashboard is designed for CLIF 2.0 data visualization with enterprise-grade security.*
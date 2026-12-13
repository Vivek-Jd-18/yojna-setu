# Eligibility Engine Design – YojnaSetu

## 1. Core Philosophy: Deterministic & Explainable

YojnaSetu's eligibility engine is **strictly rule-based and deterministic**. AI must never independently decide authoritative scheme eligibility. Every evaluation produces a transparent, human-readable explanation.

## 2. Rule Structure (`rule_tree` JSONB)

Rules are modeled as recursive boolean expression trees supporting `AND`, `OR`, and `NOT` (for exclusions) groups, plus leaf conditions:

```json
{
  "operator": "AND",
  "rules": [
    { "field": "age", "op": "gte", "value": 18 },
    { "field": "age", "op": "lte", "value": 60 },
    { "field": "annual_income", "op": "lte", "value": 250000 },
    {
      "operator": "OR",
      "rules": [
        { "field": "state", "op": "eq", "value": "Maharashtra" },
        { "field": "state", "op": "eq", "value": "Gujarat" }
      ]
    },
    {
      "operator": "NOT",
      "rules": [
        { "field": "is_government_employee", "op": "eq", "value": true }
      ]
    }
  ]
}
```

### Supported Dimensions
- **Demographics:** Age range, gender, state/district, caste/category.
- **Socio-Economic:** Annual income threshold, occupation, education level.
- **Special Statuses:** Disability (`is_disabled`), widow, student, farmer, senior citizen.
- **Household Conditions:** Family size, dependent children, household income.
- **Document-Dependent Conditions:** Whether required supporting documents are available.

## 3. Evaluation Outcomes

1. **`eligible`**: All required conditions pass and no exclusions match.
2. **`not_eligible`**: One or more mandatory conditions fail, or an exclusion rule matches.
3. **`incomplete_profile`**: No hard failure yet, but one or more required profile fields are missing (`null`).

## 4. Explainability Output

Every evaluation returns:
- `status`: `eligible` | `not_eligible` | `incomplete_profile`
- `matched_criteria`: List of conditions the user satisfied.
- `failed_criteria`: List of conditions that failed (with user value vs. required value).
- `missing_fields`: List of profile fields needed to complete the check.
- `exclusions_triggered`: Any exclusion rules that disqualified the user.

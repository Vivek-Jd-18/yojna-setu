import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { isValidHttpUrl, schemeService } from '../services/schemeService';

export function SchemeFormPage() {
  const { admin } = useAdminAuth();
  const navigate = useNavigate();
  const [schemeCode, setSchemeCode] = useState('');
  const [schemeName, setSchemeName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [schemeLevel, setSchemeLevel] = useState<'central' | 'state'>('central');
  const [stateId, setStateId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [benefitSummary, setBenefitSummary] = useState('');
  const [eligibilitySummary, setEligibilitySummary] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [states, setStates] = useState<Array<{ id: string; name: string }>>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    void schemeService.listStates().then(setStates).catch(() => {});
    void schemeService.listCategories().then(setCategories).catch(() => {});
  }, []);

  const handleSave = async (submitAfterSave: boolean) => {
    setErrorMsg(null);
    if (!admin) return;
    if (!schemeCode.trim() || !schemeName.trim() || !description.trim()) {
      setErrorMsg('Scheme code, name, and detailed description are required.');
      return;
    }
    if (schemeLevel === 'state' && !stateId) {
      setErrorMsg('Please select an applicable state for a State scheme.');
      return;
    }
    if (officialUrl.trim() && !isValidHttpUrl(officialUrl)) {
      setErrorMsg('Official URL must be a valid http:// or https:// URL.');
      return;
    }

    setLoading(true);
    try {
      const slug = schemeName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const created = await schemeService.createDraftScheme({
        scheme_code: schemeCode.trim(),
        scheme_name: schemeName.trim(),
        slug,
        short_description: shortDescription.trim(),
        description: description.trim(),
        scheme_level: schemeLevel,
        applicable_state_id: schemeLevel === 'state' ? stateId : null,
        category_id: categoryId || null,
        benefit_summary: benefitSummary.trim() || null,
        eligibility_summary: eligibilitySummary.trim() || null,
        official_information_url: officialUrl.trim() || null,
        created_by: admin.id,
      });

      if (submitAfterSave) {
        await schemeService.submitForReview(created.id, created.version);
      }
      navigate(`/schemes/${created.id}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save scheme');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 24 }}>Add New Government Scheme</h1>

      {errorMsg && (
        <div style={{ padding: 12, borderRadius: 8, background: '#fee2e2', color: '#b91c1c', fontSize: 14 }}>
          {errorMsg}
        </div>
      )}

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
          Scheme Code *
          <input value={schemeCode} onChange={(e) => setSchemeCode(e.target.value)} placeholder="e.g., IN-CENTRAL-001" style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
          Scheme Name *
          <input value={schemeName} onChange={(e) => setSchemeName(e.target.value)} placeholder="Official scheme name" style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
          Short Description
          <input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="One-line summary" style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
          Detailed Description *
          <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Full verified description" style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
        </label>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <label style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
            Government Level *
            <select value={schemeLevel} onChange={(e) => setSchemeLevel(e.target.value as 'central' | 'state')} style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}>
              <option value="central">Central</option>
              <option value="state">State</option>
            </select>
          </label>

          {schemeLevel === 'state' && (
            <label style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
              Applicable State *
              <select value={stateId} onChange={(e) => setStateId(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}>
                <option value="">Select State</option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>
          )}

          <label style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
            Category
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}>
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
          Benefits Summary
          <textarea rows={2} value={benefitSummary} onChange={(e) => setBenefitSummary(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
          Eligibility Summary
          <textarea rows={2} value={eligibilitySummary} onChange={(e) => setEligibilitySummary(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }}>
          Official Information URL
          <input value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} placeholder="https://..." style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
        </label>

        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleSave(false)}
            style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', fontWeight: 600 }}
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleSave(true)}
            style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: '#15803d', color: '#ffffff', fontWeight: 600 }}
          >
            Submit for Review
          </button>
        </div>
      </div>
    </div>
  );
}

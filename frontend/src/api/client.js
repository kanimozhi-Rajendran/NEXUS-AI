const API_BASE = '/api';

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Request failed with status ${response.status}`);
  }
  return data;
}

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return handleResponse(res);
}

export async function fetchIndustries() {
  const res = await fetch(`${API_BASE}/industries`);
  return handleResponse(res);
}

export async function loadSampleDataset(industryId) {
  const res = await fetch(`${API_BASE}/industries/${encodeURIComponent(industryId)}/load-sample`, {
    method: 'POST',
  });
  return handleResponse(res);
}

export async function fetchDatasets(industryId = '') {
  const query = industryId ? `?industry_id=${encodeURIComponent(industryId)}` : '';
  const res = await fetch(`${API_BASE}/datasets${query}`);
  return handleResponse(res);
}

export async function uploadDataset(file, industryId, displayName = '') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('industry_id', industryId);
  if (displayName.trim()) {
    formData.append('display_name', displayName.trim());
  }

  const res = await fetch(`${API_BASE}/datasets/upload`, {
    method: 'POST',
    body: formData,
  });
  return handleResponse(res);
}

export async function fetchDatasetProfile(datasetId, limit = 20) {
  const res = await fetch(`${API_BASE}/datasets/${encodeURIComponent(datasetId)}/profile?limit=${limit}`);
  return handleResponse(res);
}

export async function deleteDataset(datasetId) {
  const res = await fetch(`${API_BASE}/datasets/${encodeURIComponent(datasetId)}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

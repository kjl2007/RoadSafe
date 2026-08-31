import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStatus = async () => {
  const response = await api.get('/status');
  return response.data;
};

export const uploadCSV = async (file, targetColumn = 'Severity', maxRows = '50000', onProgress = null) => {
  const formData = new FormData();
  formData.append('file', file);
  if (targetColumn) {
    formData.append('target_column', targetColumn);
  }
  if (maxRows) {
    formData.append('max_rows', maxRows);
  }
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 300000, // 5 min timeout for big uploads
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    },
  });
  return response.data;
};

export const loadSampleDataset = async (nRows = 12000) => {
  const response = await api.post(`/sample?n_rows=${nRows}`);
  return response.data;
};

export const setTargetColumn = async (targetColumn) => {
  const response = await api.post('/set-target', { target_column: targetColumn });
  return response.data;
};

export const getAccidentAnalysis = async () => {
  const response = await api.get('/analysis');
  return response.data;
};

export const getDescriptiveStats = async () => {
  const response = await api.get('/statistics');
  return response.data;
};

export const getMissingValues = async () => {
  const response = await api.get('/missing-values');
  return response.data;
};

export const getEDAData = async () => {
  const response = await api.get('/eda');
  return response.data;
};

export const runPreprocessing = async (testSize = 0.2, randomState = 42) => {
  const response = await api.post('/preprocess', {
    test_size: parseFloat(testSize),
    random_state: parseInt(randomState),
  });
  return response.data;
};

export const getPreprocessingStatus = async () => {
  const response = await api.get('/preprocess/status');
  return response.data;
};

export const getAvailableModels = async () => {
  const response = await api.get('/models');
  return response.data;
};

export const trainModels = async (modelIds, sampleSize = null, useClassWeights = true) => {
  const response = await api.post('/train', {
    model_ids: modelIds,
    sample_size: sampleSize ? parseInt(sampleSize) : null,
    use_class_weights: useClassWeights,
  });
  return response.data;
};

export const getTrainingStatus = async () => {
  const response = await api.get('/train/status');
  return response.data;
};

export const getEvaluation = async () => {
  const response = await api.get('/evaluation');
  return response.data;
};

export const getModelDetails = async (modelId) => {
  const response = await api.get(`/evaluation/${modelId}`);
  return response.data;
};

export const predictSeverity = async (features, modelId = null) => {
  const response = await api.post('/predict', {
    model_id: modelId,
    features: features,
  });
  return response.data;
};

export default api;

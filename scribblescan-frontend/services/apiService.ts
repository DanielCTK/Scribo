import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const predictHandwriting = async (file: File, charType: string) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('charType', charType); // Gửi kèm context để AI xử lý tốt hơn

  try {
    const response = await axios.post(`${API_BASE_URL}/predict`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data; 
    // Trả về: { text: "...", confidence: 85, predictionId: "..." }
  } catch (error) {
    throw new Error("Backend server is unreachable.");
  }
};

export const sendFeedback = async (feedbackData: any) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/correct`, feedbackData);
    return response.data;
  } catch (error) {
    console.error("Failed to send feedback", error);
  }
};
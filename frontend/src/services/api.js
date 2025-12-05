import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

export const orchestrate = async (sessionId, userMessage, history = []) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/orchestrate`, {
            sessionId,
            userMessage,
            history
        });
        return response.data;
    } catch (error) {
        console.error("Orchestration error:", error);
        throw error;
    }
};

export const generateSanction = async (sessionId) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/generate-sanction`, {
            sessionId
        });
        return response.data;
    } catch (error) {
        console.error("Sanction generation error:", error);
        throw error;
    }
};

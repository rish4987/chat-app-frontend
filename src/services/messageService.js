import api from "../api/axios";

export const fetchMessages = async (chatId) => {
  const response = await api.get(`/messages/${chatId}`);
  return response.data;
};

export const sendMessage = async (data) => {
  const response = await api.post("/messages", data);
  return response.data;
};

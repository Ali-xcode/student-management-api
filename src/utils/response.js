export function successResponse(message, data) {
  const response = { success: true, message };
  if (data !== undefined) {
    response.data = data;
  }
  return response;
}

export function errorResponse(message) {
  return { success: false, message };
}

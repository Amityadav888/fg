class ApiResponse {
  constructor(message, data, status = 200) {
    this.message = message;
    this.data = data;
    this.status = status;
    this.success = status < 400;
  }
}

export default ApiResponse;

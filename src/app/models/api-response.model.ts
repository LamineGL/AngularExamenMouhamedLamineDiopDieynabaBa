export class ApiResponse<T> {
  data!: T;
  message?: string;
  success!: boolean;

  constructor(data?: Partial<ApiResponse<T>>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  isSuccess(): boolean {
    return this.success;
  }

  hasMessage(): boolean {
    return !!this.message;
  }
}

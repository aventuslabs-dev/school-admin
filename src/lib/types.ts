/** Response shapes, exactly as defined in the API spec. */

export interface TeacherDto {
  name: string;
  subject: string;
  email: string;
  contactNumber: string;
}

export interface ClassDto {
  level: string;
  name: string;
  formTeacher: {
    name: string;
  };
}

export interface ListResponse<T> {
  data: T[];
}

export interface ErrorResponse {
  error: string;
}

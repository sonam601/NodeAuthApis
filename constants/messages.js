export const Messages = {
  General: {
    Success: "Request processed successfully.",
    Failure: "Something went wrong. Please try again later.",
    NotFound: "The requested resource was not found.",
    InvalidRequest: "Invalid request parameters.",
    Unauthorized: "Unauthorized access.",
    Forbidden: "You do not have permission to perform this action.",
    MethodNotAllowed: "HTTP method not allowed on this route.",
  },

  Validation: {
    MissingFields: "Required fields are missing.",
    InvalidEmail: "Invalid email format.",
    PasswordTooShort: "Password must be at least 6 characters long.",
    InvalidID: "Invalid ID format.",
    InvalidToken: "Token is missing or invalid.",
  },

  Auth: {
    LoginSuccess: "Login successful.",
    LoginFailed: "Invalid email or password.",
    LogoutSuccess: "Logout successful.",
    RegisterSuccess: "Registration successful.",
    UserExists: "User already exists.",
    UserNotFound: "User not found.",
    TokenExpired: "Session expired. Please log in again.",
  },

  CRUD: {
    CreateSuccess: "Resource created successfully.",
    ReadSuccess: "Resource fetched successfully.",
    UpdateSuccess: "Resource updated successfully.",
    DeleteSuccess: "Resource deleted successfully.",
    CreateFailed: "Failed to create resource.",
    UpdateFailed: "Failed to update resource.",
    DeleteFailed: "Failed to delete resource.",
  },

  Upload: {
    FileMissing: "No file uploaded.",
    FileTooLarge: "Uploaded file is too large.",
    InvalidFileType: "Unsupported file type.",
    UploadSuccess: "File uploaded successfully.",
  },

  Database: {
    ConnectionFailed: "Failed to connect to the database.",
    DuplicateKey: "Duplicate key error. The entry already exists.",
    QueryFailed: "Database query failed.",
  },
};

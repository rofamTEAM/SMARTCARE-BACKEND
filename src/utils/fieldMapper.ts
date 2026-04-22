/**
 * Field Mapper Utility
 * Provides reusable functions to convert between camelCase and snake_case
 * for consistent field mapping across the application
 */

/**
 * Convert camelCase to snake_case
 * @param camelCase - String in camelCase format
 * @returns String in snake_case format
 */
export const camelToSnake = (camelCase: string): string => {
  return camelCase.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
};

/**
 * Convert snake_case to camelCase
 * @param snakeCase - String in snake_case format
 * @returns String in camelCase format
 */
export const snakeToCamel = (snakeCase: string): string => {
  return snakeCase.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
};

/**
 * Map camelCase object keys to snake_case
 * @param obj - Object with camelCase keys
 * @returns Object with snake_case keys
 */
export const mapCamelToSnakeKeys = (obj: Record<string, any>): Record<string, any> => {
  const mapped: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    mapped[camelToSnake(key)] = value;
  }
  return mapped;
};

/**
 * Map snake_case object keys to camelCase
 * @param obj - Object with snake_case keys
 * @returns Object with camelCase keys
 */
export const mapSnakeToCamelKeys = (obj: Record<string, any>): Record<string, any> => {
  const mapped: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    mapped[snakeToCamel(key)] = value;
  }
  return mapped;
};

/**
 * Patient field mapping - camelCase to snake_case
 * Explicit mapping for patient model fields
 */
export const patientCamelToSnakeMap: Record<string, string> = {
  patientUniqueId: 'patient_unique_id',
  patientName: 'patient_name',
  age: 'age',
  month: 'month',
  gender: 'gender',
  email: 'email',
  mobileno: 'mobileno',
  dob: 'dob',
  bloodGroup: 'blood_group',
  address: 'address',
  guardianName: 'guardian_name',
  guardianPhone: 'guardian_phone',
  guardianAddress: 'guardian_address',
  guardianEmail: 'guardian_email',
  maritalStatus: 'marital_status',
  patientType: 'patient_type',
  organisation: 'organisation',
  knownAllergies: 'known_allergies',
  creditLimit: 'credit_limit',
  note: 'note',
  image: 'image',
  discharged: 'discharged',
  oldPatient: 'old_patient',
  isIpd: 'is_ipd',
  appKey: 'app_key',
  disableAt: 'disable_at',
  isActive: 'is_active',
  createdAt: 'created_at',
  admissionDate: 'admission_date'
};

/**
 * Patient field mapping - snake_case to camelCase
 * Reverse mapping for patient model fields
 */
export const patientSnakeToCamelMap: Record<string, string> = Object.entries(
  patientCamelToSnakeMap
).reduce((acc, [camel, snake]) => {
  acc[snake] = camel;
  return acc;
}, {} as Record<string, string>);

/**
 * Map patient data from camelCase to snake_case
 * @param data - Patient data with camelCase keys
 * @returns Patient data with snake_case keys
 */
export const mapPatientCamelToSnake = (data: Record<string, any>): Record<string, any> => {
  const mapped: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    const snakeKey = patientCamelToSnakeMap[key] || key;
    mapped[snakeKey] = value;
  }
  return mapped;
};

/**
 * Map patient data from snake_case to camelCase
 * @param data - Patient data with snake_case keys
 * @returns Patient data with camelCase keys
 */
export const mapPatientSnakeToCamel = (data: Record<string, any>): Record<string, any> => {
  const mapped: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    const camelKey = patientSnakeToCamelMap[key] || key;
    mapped[camelKey] = value;
  }
  return mapped;
};

import { useState, useCallback, useMemo } from 'react';

type ValidationRule<T> = {
  validate: (value: T) => boolean;
  message: string;
};

type FieldValidation<T> = {
  rules: ValidationRule<T>[];
  required?: boolean;
  requiredMessage?: string;
};

export type FormSchema<T extends Record<string, unknown>> = {
  [K in keyof T]: FieldValidation<T[K]>;
};

type FormErrors<T extends Record<string, unknown>> = {
  [K in keyof T]?: string;
};

type TouchedFields<T extends Record<string, unknown>> = {
  [K in keyof T]?: boolean;
};

interface UseFormValidationOptions {
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  showErrorsOnlyAfterTouch?: boolean;
}

/**
 * Custom hook for form validation with real-time feedback
 * Provides accessibility-friendly validation with proper error handling
 */
export const useFormValidation = <T extends Record<string, unknown>>(
  initialValues: T,
  schema: FormSchema<T>,
  options: UseFormValidationOptions = {}
) => {
  const {
    validateOnChange = true,
    validateOnBlur = true,
    showErrorsOnlyAfterTouch = true
  } = options;

  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [touched, setTouched] = useState<TouchedFields<T>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validate a single field
  const validateField = useCallback((fieldName: keyof T, value: unknown): string | undefined => {
    const fieldSchema = schema[fieldName];
    if (!fieldSchema) return undefined;

    // Check required validation
    if (fieldSchema.required && (!value || value === '')) {
      return fieldSchema.requiredMessage || `${String(fieldName)} is required`;
    }

    // Skip other validations if field is empty and not required
    if (!fieldSchema.required && (!value || value === '')) {
      return undefined;
    }

    // Run validation rules
    for (const rule of fieldSchema.rules) {
      if (!rule.validate(value as T[keyof T])) {
        return rule.message;
      }
    }

    return undefined;
  }, [schema]);

  // Validate all fields
  const validateForm = useCallback((): FormErrors<T> => {
    const newErrors: FormErrors<T> = {};
    
    for (const fieldName in schema) {
      const error = validateField(fieldName, values[fieldName]);
      if (error) {
        newErrors[fieldName] = error;
      }
    }
    
    return newErrors;
  }, [schema, values, validateField]);

  // Update field value
  const setValue = useCallback((fieldName: keyof T, value: unknown) => {
    setValues(prev => ({ ...prev, [fieldName]: value }));
    
    if (validateOnChange) {
      const error = validateField(fieldName, value);
      setErrors(prev => ({ ...prev, [fieldName]: error }));
    }
  }, [validateField, validateOnChange]);

  // Handle field blur
  const setFieldTouched = useCallback((fieldName: keyof T) => {
    setTouched(prev => ({ ...prev, [fieldName]: true }));
    
    if (validateOnBlur) {
      const error = validateField(fieldName, values[fieldName]);
      setErrors(prev => ({ ...prev, [fieldName]: error }));
    }
  }, [validateField, validateOnBlur, values]);

  // Get field props for easy integration
  const getFieldProps = useCallback((fieldName: keyof T) => {
    const hasError = Boolean(errors[fieldName]);
    const shouldShowError = showErrorsOnlyAfterTouch ? touched[fieldName] && hasError : hasError;
    
    return {
      value: values[fieldName] || '',
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        setValue(fieldName, e.target.value);
      },
      onBlur: () => {
        setFieldTouched(fieldName);
      },
      error: shouldShowError ? errors[fieldName] : undefined,
      'aria-invalid': shouldShowError,
      'aria-describedby': shouldShowError ? `${String(fieldName)}-error` : undefined
    };
  }, [values, errors, touched, setValue, setFieldTouched, showErrorsOnlyAfterTouch]);

  // Submit handler
  const handleSubmit = useCallback(async (
    onSubmit: (values: T) => Promise<void> | void
  ) => {
    setIsSubmitting(true);
    
    // Validate all fields
    const formErrors = validateForm();
    setErrors(formErrors);
    
    // Mark all fields as touched
    const allTouched = Object.keys(schema).reduce((acc, key) => {
      acc[key as keyof T] = true;
      return acc;
    }, {} as TouchedFields<T>);
    setTouched(allTouched);
    
    // If no errors, submit the form
    if (Object.keys(formErrors).length === 0) {
      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      }
    }
    
    setIsSubmitting(false);
  }, [validateForm, schema, values]);

  // Reset form
  const reset = useCallback((newValues?: Partial<T>) => {
    setValues(newValues ? { ...initialValues, ...newValues } : initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  // Computed properties
  const isValid = useMemo(() => {
    return Object.keys(validateForm()).length === 0;
  }, [validateForm]);

  const isDirty = useMemo(() => {
    return JSON.stringify(values) !== JSON.stringify(initialValues);
  }, [values, initialValues]);

  const hasErrors = useMemo(() => {
    return Object.keys(errors).length > 0;
  }, [errors]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    isDirty,
    hasErrors,
    setValue,
    setTouched: setFieldTouched,
    getFieldProps,
    handleSubmit,
    reset,
    validateField,
    validateForm
  };
};

// Common validation rules
export const validationRules = {
  required: (message = 'This field is required'): ValidationRule<unknown> => ({
    validate: (value) => value !== undefined && value !== null && value !== '',
    message
  }),
  
  minLength: (min: number, message?: string): ValidationRule<string> => ({
    validate: (value) => !value || value.length >= min,
    message: message || `Must be at least ${min} characters`
  }),
  
  maxLength: (max: number, message?: string): ValidationRule<string> => ({
    validate: (value) => !value || value.length <= max,
    message: message || `Must be no more than ${max} characters`
  }),
  
  email: (message = 'Please enter a valid email address'): ValidationRule<string> => ({
    validate: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message
  }),
  
  number: (message = 'Please enter a valid number'): ValidationRule<string> => ({
    validate: (value) => !value || !isNaN(Number(value)),
    message
  }),
  
  positiveNumber: (message = 'Please enter a positive number'): ValidationRule<string> => ({
    validate: (value) => !value || (!isNaN(Number(value)) && Number(value) > 0),
    message
  }),
  
  min: (min: number, message?: string): ValidationRule<string | number> => ({
    validate: (value) => !value || Number(value) >= min,
    message: message || `Must be at least ${min}`
  }),
  
  max: (max: number, message?: string): ValidationRule<string | number> => ({
    validate: (value) => !value || Number(value) <= max,
    message: message || `Must be no more than ${max}`
  }),
  
  pattern: (regex: RegExp, message: string): ValidationRule<string> => ({
    validate: (value) => !value || regex.test(value),
    message
  })
};
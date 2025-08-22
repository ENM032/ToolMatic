import { memo, forwardRef, useId } from 'react';
import { AlertCircle } from 'lucide-react';

interface AccessibleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  className?: string;
  containerClassName?: string;
}

const AccessibleInput = memo(forwardRef<HTMLInputElement, AccessibleInputProps>((
  { 
    label, 
    error, 
    helperText, 
    required = false, 
    className = '', 
    containerClassName = '',
    id,
    ...props 
  }, 
  ref
) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  
  const hasError = Boolean(error);
  const hasHelper = Boolean(helperText);

  return (
    <div className={`space-y-2 ${containerClassName}`}>
      <label 
        htmlFor={inputId}
        className="block text-sm font-medium text-gray-700"
      >
        {label}
        {required && (
          <span className="text-red-500 ml-1" aria-label="required">
            *
          </span>
        )}
      </label>
      
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          className={`
            input w-full
            ${hasError 
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
            }
            ${className}
          `}
          aria-invalid={hasError}
          aria-describedby={`
            ${hasError ? errorId : ''} 
            ${hasHelper ? helperId : ''}
          `.trim()}
          required={required}
          {...props}
        />
        
        {hasError && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <AlertCircle className="h-5 w-5 text-red-500" aria-hidden="true" />
          </div>
        )}
      </div>
      
      {hasError && (
        <p 
          id={errorId}
          className="text-sm text-red-600"
          role="alert"
          aria-live="polite"
        >
          {error}
        </p>
      )}
      
      {hasHelper && !hasError && (
        <p 
          id={helperId}
          className="text-sm text-gray-500"
        >
          {helperText}
        </p>
      )}
    </div>
  );
}));

AccessibleInput.displayName = 'AccessibleInput';

export default AccessibleInput;
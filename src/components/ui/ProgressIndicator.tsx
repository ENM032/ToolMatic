import React, { memo } from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface Step {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  description?: string;
}

interface ProgressIndicatorProps {
  steps: Step[];
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  showLabels?: boolean;
  showDescriptions?: boolean;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = memo(({
  steps,
  className = '',
  orientation = 'horizontal',
  showLabels = true,
  showDescriptions = false
}) => {
  const getStepIcon = (status: Step['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'active':
        return (
          <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
          </div>
        );
      case 'pending':
      default:
        return (
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 bg-white" />
        );
    }
  };

  const getStepClasses = (status: Step['status']) => {
    const baseClasses = 'flex items-center transition-all duration-300';
    
    switch (status) {
      case 'completed':
        return `${baseClasses} text-green-600`;
      case 'error':
        return `${baseClasses} text-red-600`;
      case 'active':
        return `${baseClasses} text-blue-600 font-medium`;
      case 'pending':
      default:
        return `${baseClasses} text-gray-400`;
    }
  };

  const getConnectorClasses = (currentIndex: number) => {
    const currentStep = steps[currentIndex];
    
    let connectorColor = 'bg-gray-300';
    if (currentStep.status === 'completed') {
      connectorColor = 'bg-green-600';
    } else if (currentStep.status === 'error') {
      connectorColor = 'bg-red-600';
    }
    
    const baseClasses = `transition-all duration-300 ${connectorColor}`;
    
    if (orientation === 'horizontal') {
      return `${baseClasses} h-0.5 flex-1 mx-2`;
    } else {
      return `${baseClasses} w-0.5 h-8 ml-2.5 my-1`;
    }
  };

  if (orientation === 'horizontal') {
    return (
      <div className={`flex items-center w-full ${className}`} role="progressbar" aria-label="Progress indicator">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center">
              <div className={getStepClasses(step.status)}>
                {getStepIcon(step.status)}
              </div>
              {showLabels && (
                <div className="mt-2 text-center">
                  <div className={`text-sm ${step.status === 'active' ? 'font-medium' : ''}`}>
                    {step.label}
                  </div>
                  {showDescriptions && step.description && (
                    <div className="text-xs text-gray-500 mt-1 max-w-24">
                      {step.description}
                    </div>
                  )}
                </div>
              )}
            </div>
            {index < steps.length - 1 && (
              <div className={getConnectorClasses(index)} />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${className}`} role="progressbar" aria-label="Progress indicator">
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div className="flex items-start">
            <div className={getStepClasses(step.status)}>
              {getStepIcon(step.status)}
            </div>
            {showLabels && (
              <div className="ml-3">
                <div className={`text-sm ${step.status === 'active' ? 'font-medium' : ''}`}>
                  {step.label}
                </div>
                {showDescriptions && step.description && (
                  <div className="text-xs text-gray-500 mt-1">
                    {step.description}
                  </div>
                )}
              </div>
            )}
          </div>
          {index < steps.length - 1 && (
            <div className={getConnectorClasses(index)} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
});

ProgressIndicator.displayName = 'ProgressIndicator';

export default ProgressIndicator;
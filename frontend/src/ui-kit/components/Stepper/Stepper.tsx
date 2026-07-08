type StepperProps = {
  steps: string[]
  activeStep: number
}

export function Stepper({ steps, activeStep }: StepperProps) {
  return (
    <div className="flex items-center">
      {steps.map((step, i) => (
        <div key={step} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-100">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full font-text text-ui-body-s font-medium ${
                i < activeStep
                  ? 'bg-atlassian-blue text-white'
                  : i === activeStep
                    ? 'border-2 border-atlassian-blue text-atlassian-blue'
                    : 'border-2 border-ash-gray text-ash-gray'
              }`}
            >
              {i < activeStep ? '✓' : i + 1}
            </div>
            <span className="font-text text-ui-body-s text-muted-indigo">{step}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`mx-100 h-px flex-1 ${i < activeStep ? 'bg-atlassian-blue' : 'bg-ash-gray'}`} />
          )}
        </div>
      ))}
    </div>
  )
}
